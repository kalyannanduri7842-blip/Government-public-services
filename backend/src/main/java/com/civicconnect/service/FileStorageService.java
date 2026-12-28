package com.civicconnect.service;

import com.civicconnect.entity.GovEntities.UploadedFileEntity;
import com.civicconnect.repository.GovRepositories.UploadedFileRepository;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Map<String, String> ALLOWED_TYPES = Map.of(
        "application/pdf", ".pdf",
        "image/jpeg", ".jpg",
        "image/jpg", ".jpg",
        "image/png", ".png",
        "image/webp", ".webp"
    );

    private final Path storageRoot;
    private final long maxBytes;
    private final UploadedFileRepository fileRepo;

    public FileStorageService(
        @Value("${civicconnect.storage-root:./storage}") String root,
        @Value("${civicconnect.upload-max-bytes:5242880}") long maxBytes,
        UploadedFileRepository fileRepo
    ) {
        this.storageRoot = Paths.get(root).toAbsolutePath().normalize();
        this.maxBytes = maxBytes;
        this.fileRepo = fileRepo;
    }

    public UploadedFileEntity storeFile(MultipartFile file, Long ownerUserId, String purpose, boolean allowPdf) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Uploaded file cannot be empty.");
        }
        if (file.getSize() > maxBytes) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "File exceeds 5 MB limit.");
        }
        String ct = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        String ext = ALLOWED_TYPES.get(ct);
        if (ext == null || (!allowPdf && ".pdf".equals(ext))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, allowPdf
                ? "Supported formats: PDF, JPG, JPEG, PNG, and WebP."
                : "Supported image formats: JPG, JPEG, PNG, and WebP.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unable to read uploaded file.");
        }
        if (!matchesMagicSignature(bytes, ext)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "File content does not match declared file format.");
        }

        String folder = switch (purpose) {
            case "PROFILE_PHOTO" -> "profiles";
            case "APPLICATION_DOC" -> "applications";
            case "ANNOUNCEMENT_POSTER" -> "announcements";
            default -> "complaints";
        };
        String safeKey = folder + "/" + UUID.randomUUID() + ext;
        Path target = storageRoot.resolve(safeKey).normalize();
        if (!target.startsWith(storageRoot)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid storage key.");
        }
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, bytes);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to persist uploaded file.");
        }

        UploadedFileEntity meta = new UploadedFileEntity();
        meta.setOwnerUserId(ownerUserId);
        meta.setPurpose(purpose);
        meta.setOriginalFilename(sanitizeName(file.getOriginalFilename(), ext));
        meta.setSafeStorageKey(safeKey);
        meta.setContentType("image/jpg".equals(ct) ? "image/jpeg" : ct);
        meta.setSizeBytes((long) bytes.length);
        return fileRepo.save(meta);
    }

    public LoadedFile loadById(Long fileId) {
        UploadedFileEntity meta = fileRepo.findById(fileId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));
        Path target = storageRoot.resolve(meta.getSafeStorageKey()).normalize();
        if (!target.startsWith(storageRoot) || !Files.exists(target)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Stored file missing on server.");
        }
        try {
            return new LoadedFile(meta, new UrlResource(target.toUri()));
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Cannot stream stored file.");
        }
    }

    private boolean matchesMagicSignature(byte[] b, String ext) {
        if (b.length < 4) return false;
        return switch (ext) {
            case ".pdf" -> b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F';
            case ".jpg" -> (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF;
            case ".png" -> (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G';
            case ".webp" -> b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P';
            default -> false;
        };
    }

    private String sanitizeName(String original, String fallbackExt) {
        if (original == null || original.isBlank()) return "document" + fallbackExt;
        String clean = original.replaceAll("[^A-Za-z0-9._-]", "_");
        return clean.length() > 120 ? clean.substring(clean.length() - 120) : clean;
    }

    public record LoadedFile(UploadedFileEntity meta, Resource resource) {}
}
