package com.civicconnect.service;

import com.civicconnect.dto.GovDtos.*;
import com.civicconnect.entity.GovEntities.*;
import com.civicconnect.repository.GovRepositories.*;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class CivicComplaintWorkflowService {

    private static final Map<String, Set<String>> CMP_TRANSITIONS = Map.of(
        "REPORTED", Set.of("ACKNOWLEDGED", "ASSIGNED"),
        "ACKNOWLEDGED", Set.of("ASSIGNED", "IN_PROGRESS", "RESOLVED"),
        "ASSIGNED", Set.of("IN_PROGRESS", "RESOLVED"),
        "IN_PROGRESS", Set.of("RESOLVED", "ASSIGNED"),
        "RESOLVED", Set.of("CLOSED", "REOPENED"),
        "CLOSED", Set.of("REOPENED"),
        "REOPENED", Set.of("ACKNOWLEDGED", "ASSIGNED", "IN_PROGRESS", "RESOLVED")
    );

    private final CivicComplaintRepository cmpRepo;
    private final ComplaintImageRepository imgRepo;
    private final ComplaintAssignmentRepository assignRepo;
    private final ComplaintStatusHistoryRepository histRepo;
    private final DepartmentRepository deptRepo;
    private final UploadedFileRepository fileRepo;
    private final UserRepository userRepo;
    private final FeedbackRepository feedbackRepo;
    private final FileStorageService fileStorage;
    private final NotificationAndAuditService notifAudit;

    public CivicComplaintWorkflowService(
        CivicComplaintRepository cmpRepo,
        ComplaintImageRepository imgRepo,
        ComplaintAssignmentRepository assignRepo,
        ComplaintStatusHistoryRepository histRepo,
        DepartmentRepository deptRepo,
        UploadedFileRepository fileRepo,
        UserRepository userRepo,
        FeedbackRepository feedbackRepo,
        FileStorageService fileStorage,
        NotificationAndAuditService notifAudit
    ) {
        this.cmpRepo = cmpRepo;
        this.imgRepo = imgRepo;
        this.assignRepo = assignRepo;
        this.histRepo = histRepo;
        this.deptRepo = deptRepo;
        this.fileRepo = fileRepo;
        this.userRepo = userRepo;
        this.feedbackRepo = feedbackRepo;
        this.fileStorage = fileStorage;
        this.notifAudit = notifAudit;
    }

    @Transactional
    public ComplaintDto createComplaint(String citizenEmail, ComplaintCreateRequest req) {
        UserEntity citizen = getUser(citizenEmail);
        CivicComplaintEntity c = new CivicComplaintEntity();
        c.setReferenceNumber(generateCmpRef());
        c.setCitizenId(citizen.getId());
        c.setCategory(req.category().trim());
        c.setTitle(req.title().trim());
        c.setDescription(req.description().trim());
        c.setAddress(req.address().trim());
        c.setCity(req.city().trim());
        c.setPinCode(req.pinCode().trim());
        if (req.latitude() != null) c.setLatitude(req.latitude().setScale(7, RoundingMode.HALF_UP));
        if (req.longitude() != null) c.setLongitude(req.longitude().setScale(7, RoundingMode.HALF_UP));
        c.setPriority(req.priority());
        c.setStatus("REPORTED");
        c.setPublicRemarks("Civic complaint registered and queued for acknowledgment.");
        Instant now = Instant.now();
        c.setReportedAt(now);
        c.setDueAt(now.plus(72, ChronoUnit.HOURS));
        c = cmpRepo.save(c);

        if (req.photoFileIds() != null) {
            for (Long fid : req.photoFileIds()) {
                UploadedFileEntity uf = fileRepo.findById(fid)
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Photo not found."));
                if (!citizen.getId().equals(uf.getOwnerUserId())) {
                    throw new ApiException(HttpStatus.FORBIDDEN, "Cannot attach another user's photo.");
                }
                ComplaintImageEntity img = new ComplaintImageEntity();
                img.setComplaintId(c.getId());
                img.setFileId(uf.getId());
                img.setImageType("REPORTED");
                img.setCaption("Citizen uploaded issue photo");
                img.setUploadedByUserId(citizen.getId());
                imgRepo.save(img);
            }
        }

        saveHistory(c.getId(), null, "REPORTED", citizen.getId(),
            "Complaint logged for " + c.getCategory() + " in " + c.getCity(), null);

        notifAudit.notifyUser(
            citizen.getId(),
            "Complaint Received: " + c.getReferenceNumber(),
            "Your civic report \"" + c.getTitle() + "\" has been logged.",
            "COMPLAINT_REPORTED",
            "COMPLAINT",
            c.getId(),
            c.getReferenceNumber()
        );
        notifAudit.notifyAdmins(
            "New Civic Complaint: " + c.getReferenceNumber(),
            c.getCategory() + " (" + c.getPriority() + ") in " + c.getCity() + ": " + c.getTitle(),
            "NEW_COMPLAINT",
            "COMPLAINT",
            c.getId(),
            c.getReferenceNumber()
        );

        return toComplaintDto(c, false);
    }

    public List<ComplaintDto> listCitizenComplaints(String citizenEmail) {
        UserEntity citizen = getUser(citizenEmail);
        return cmpRepo.findByCitizenIdAndDeletedFalseOrderByReportedAtDesc(citizen.getId())
            .stream().map(c -> toComplaintDto(c, false)).toList();
    }

    public ComplaintDto getCitizenComplaint(String citizenEmail, Long id) {
        UserEntity citizen = getUser(citizenEmail);
        CivicComplaintEntity c = getCmp(id);
        if (!c.getCitizenId().equals(citizen.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only view your own complaints.");
        }
        return toComplaintDto(c, false);
    }

    @Transactional
    public ComplaintDto reopenByCitizen(String citizenEmail, Long id, String reason) {
        UserEntity citizen = getUser(citizenEmail);
        CivicComplaintEntity c = getCmp(id);
        if (!c.getCitizenId().equals(citizen.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only reopen your own complaints.");
        }
        if (!"RESOLVED".equals(c.getStatus()) && !"CLOSED".equals(c.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only RESOLVED or CLOSED complaints can be reopened.");
        }
        String prev = c.getStatus();
        c.setStatus("REOPENED");
        c.setResolvedAt(null);
        c.setPublicRemarks("Reopened by citizen: " + reason.trim());
        cmpRepo.save(c);

        saveHistory(c.getId(), prev, "REOPENED", citizen.getId(), reason.trim(), null);
        notifAudit.notifyAdmins(
            "Complaint Reopened: " + c.getReferenceNumber(),
            citizen.getFullName() + " reopened \"" + c.getTitle() + "\": " + reason.trim(),
            "COMPLAINT_REOPENED",
            "COMPLAINT",
            c.getId(),
            c.getReferenceNumber()
        );
        return toComplaintDto(c, false);
    }

    public List<ComplaintDto> searchAdminComplaints(String category, String priority, Long departmentId, String status, String q) {
        Specification<CivicComplaintEntity> spec = (root, query, cb) -> {
            List<Predicate> p = new ArrayList<>();
            p.add(cb.isFalse(root.get("deleted")));
            if (category != null && !category.isBlank()) p.add(cb.equal(root.get("category"), category.trim()));
            if (priority != null && !priority.isBlank()) p.add(cb.equal(root.get("priority"), priority.trim()));
            if (departmentId != null) p.add(cb.equal(root.get("departmentId"), departmentId));
            if (status != null && !status.isBlank()) p.add(cb.equal(root.get("status"), status.trim()));
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                p.add(cb.or(
                    cb.like(cb.lower(root.get("referenceNumber")), pattern),
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("city")), pattern)
                ));
            }
            return cb.and(p.toArray(new Predicate[0]));
        };
        return cmpRepo.findAll(spec, Sort.by(Sort.Direction.DESC, "reportedAt"))
            .stream().map(c -> toComplaintDto(c, true)).toList();
    }

    public ComplaintDto getAdminComplaint(Long id) {
        return toComplaintDto(getCmp(id), true);
    }

    @Transactional
    public ComplaintDto adminAssignComplaint(String adminEmail, Long id, AdminComplaintAssignRequest req) {
        UserEntity admin = getUser(adminEmail);
        CivicComplaintEntity c = getCmp(id);
        DepartmentEntity dept = deptRepo.findById(req.departmentId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
        String prev = c.getStatus();
        c.setDepartmentId(dept.getId());
        c.setAssignedStaffName(req.assignedStaffName().trim());
        if ("REPORTED".equals(prev) || "ACKNOWLEDGED".equals(prev) || "REOPENED".equals(prev)) {
            c.setStatus("ASSIGNED");
        }
        String remark = (req.publicRemarks() != null && !req.publicRemarks().isBlank())
            ? req.publicRemarks().trim()
            : "Assigned to " + dept.getName() + " (Officer: " + c.getAssignedStaffName() + ").";
        c.setPublicRemarks(remark);
        cmpRepo.save(c);

        ComplaintAssignmentEntity ca = new ComplaintAssignmentEntity();
        ca.setComplaintId(c.getId());
        ca.setDepartmentId(dept.getId());
        ca.setAssignedStaffName(c.getAssignedStaffName());
        ca.setAssignedByUserId(admin.getId());
        ca.setNotes(req.internalNotes());
        assignRepo.save(ca);

        saveHistory(c.getId(), prev, c.getStatus(), admin.getId(), remark, req.internalNotes());
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "ASSIGN_COMPLAINT", "COMPLAINT", c.getId(),
            c.getReferenceNumber() + " -> " + dept.getName() + " (" + c.getAssignedStaffName() + ")");

        notifAudit.notifyUser(
            c.getCitizenId(),
            "Complaint Assigned: " + c.getReferenceNumber(),
            remark,
            "COMPLAINT_ASSIGNED",
            "COMPLAINT",
            c.getId(),
            c.getReferenceNumber()
        );

        return toComplaintDto(c, true);
    }

    @Transactional
    public ComplaintDto adminUpdateStatus(String adminEmail, Long id, AdminComplaintStatusRequest req) {
        UserEntity admin = getUser(adminEmail);
        CivicComplaintEntity c = getCmp(id);
        String prev = c.getStatus();
        String next = req.status();
        if (prev.equals(next)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Complaint is already in status " + next);
        }
        if (!CMP_TRANSITIONS.getOrDefault(prev, Set.of()).contains(next)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid transition from " + prev + " to " + next);
        }
        if (req.departmentId() != null) {
            deptRepo.findById(req.departmentId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
            c.setDepartmentId(req.departmentId());
        }
        if (req.assignedStaffName() != null && !req.assignedStaffName().isBlank()) {
            c.setAssignedStaffName(req.assignedStaffName().trim());
        }
        c.setStatus(next);
        if ("RESOLVED".equals(next) || ("CLOSED".equals(next) && c.getResolvedAt() == null)) {
            c.setResolvedAt(Instant.now());
        }
        String remark = (req.publicRemarks() != null && !req.publicRemarks().isBlank())
            ? req.publicRemarks().trim()
            : defaultCmpRemark(next);
        c.setPublicRemarks(remark);
        cmpRepo.save(c);

        saveHistory(c.getId(), prev, next, admin.getId(), remark, req.internalNotes());
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "COMPLAINT_STATUS_" + next, "COMPLAINT", c.getId(),
            c.getReferenceNumber() + ": " + prev + " -> " + next);

        notifAudit.notifyUser(
            c.getCitizenId(),
            "Complaint Update (" + next.replace('_', ' ') + "): " + c.getReferenceNumber(),
            remark,
            "COMPLAINT_" + next,
            "COMPLAINT",
            c.getId(),
            c.getReferenceNumber()
        );

        return toComplaintDto(c, true);
    }

    @Transactional
    public ComplaintImgDto uploadResolutionPhoto(String adminEmail, Long complaintId, MultipartFile file, String caption) {
        UserEntity admin = getUser(adminEmail);
        CivicComplaintEntity c = getCmp(complaintId);
        UploadedFileEntity uf = fileStorage.storeFile(file, admin.getId(), "RESOLUTION_IMG", false);
        ComplaintImageEntity img = new ComplaintImageEntity();
        img.setComplaintId(c.getId());
        img.setFileId(uf.getId());
        img.setImageType("RESOLUTION");
        img.setCaption(caption != null && !caption.isBlank() ? caption.trim() : "Resolution verification photograph");
        img.setUploadedByUserId(admin.getId());
        img = imgRepo.save(img);
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "UPLOAD_RESOLUTION_PHOTO", "COMPLAINT", c.getId(), c.getReferenceNumber());
        return new ComplaintImgDto(img.getId(), uf.getId(), img.getImageType(), uf.getOriginalFilename(),
            "/api/v1/files/" + uf.getId(), img.getCaption(), img.getCreatedAt());
    }

    public List<PublicMapComplaintDto> listPublicMapComplaints() {
        Map<Long, String> deptMap = new HashMap<>();
        deptRepo.findAll().forEach(d -> deptMap.put(d.getId(), d.getName()));
        return cmpRepo.findByDeletedFalseOrderByReportedAtDesc().stream()
            .filter(c -> c.getLatitude() != null && c.getLongitude() != null)
            .map(c -> new PublicMapComplaintDto(
                c.getId(), c.getReferenceNumber(), c.getCategory(), c.getTitle(), c.getCity(),
                c.getLatitude(), c.getLongitude(), c.getPriority(), c.getStatus(),
                c.getDepartmentId() != null ? deptMap.get(c.getDepartmentId()) : null,
                c.getReportedAt(), c.getUpdatedAt()
            )).toList();
    }

    public PublicTrackResultDto trackComplaintPublic(String refNumber) {
        CivicComplaintEntity c = cmpRepo.findByReferenceNumberIgnoreCase(refNumber.trim())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No complaint found for " + refNumber));
        DepartmentEntity dept = c.getDepartmentId() != null ? deptRepo.findById(c.getDepartmentId()).orElse(null) : null;
        List<StatusHistoryDto> timeline = histRepo.findByComplaintIdOrderByChangedAtAscIdAsc(c.getId()).stream()
            .map(h -> new StatusHistoryDto(h.getId(), h.getPreviousStatus(), h.getNewStatus(),
                "Municipal Operations", "STAFF", h.getPublicRemarks(), null, h.getChangedAt()))
            .toList();
        return new PublicTrackResultDto(
            c.getReferenceNumber(), "COMPLAINT", c.getTitle(),
            dept != null ? dept.getName() : "Pending Department Assignment",
            c.getStatus(), c.getPublicRemarks(),
            c.getReportedAt(), c.getUpdatedAt(), timeline
        );
    }

    private void saveHistory(Long cmpId, String prev, String next, Long userId, String pub, String internal) {
        ComplaintStatusHistoryEntity h = new ComplaintStatusHistoryEntity();
        h.setComplaintId(cmpId);
        h.setPreviousStatus(prev);
        h.setNewStatus(next);
        h.setChangedByUserId(userId);
        h.setPublicRemarks(pub);
        h.setInternalNotes(internal);
        histRepo.save(h);
    }

    public ComplaintDto toComplaintDto(CivicComplaintEntity c, boolean includeAdmin) {
        DepartmentEntity dept = c.getDepartmentId() != null ? deptRepo.findById(c.getDepartmentId()).orElse(null) : null;
        UserEntity citizen = userRepo.findById(c.getCitizenId()).orElse(null);
        List<ComplaintImgDto> imgs = imgRepo.findByComplaintIdOrderByCreatedAtAsc(c.getId()).stream()
            .map(i -> fileRepo.findById(i.getFileId()).map(uf ->
                new ComplaintImgDto(i.getId(), uf.getId(), i.getImageType(), uf.getOriginalFilename(),
                    "/api/v1/files/" + uf.getId(), i.getCaption(), i.getCreatedAt())
            ).orElse(null)).filter(Objects::nonNull).toList();

        List<StatusHistoryDto> hist = histRepo.findByComplaintIdOrderByChangedAtAscIdAsc(c.getId()).stream().map(h -> {
            UserEntity actor = userRepo.findById(h.getChangedByUserId()).orElse(null);
            return new StatusHistoryDto(
                h.getId(), h.getPreviousStatus(), h.getNewStatus(),
                actor != null ? actor.getFullName() : "System",
                actor != null && actor.getRole() != null ? actor.getRole().getName() : "SYSTEM",
                h.getPublicRemarks(),
                includeAdmin ? h.getInternalNotes() : null,
                h.getChangedAt()
            );
        }).toList();

        FeedbackDto fb = feedbackRepo.findByCitizenIdAndEntityTypeAndEntityId(c.getCitizenId(), "COMPLAINT", c.getId())
            .map(f -> new FeedbackDto(f.getId(), f.getEntityType(), f.getEntityId(), f.getReferenceNumber(),
                citizen != null ? citizen.getFullName() : "Citizen", f.getRating(), f.getComment(), f.getCreatedAt()))
            .orElse(null);

        return new ComplaintDto(
            c.getId(), c.getReferenceNumber(), c.getCategory(),
            c.getDepartmentId(), dept != null ? dept.getName() : null, c.getAssignedStaffName(),
            c.getTitle(), c.getDescription(), c.getAddress(), c.getCity(), c.getPinCode(),
            c.getLatitude(), c.getLongitude(), c.getPriority(), c.getStatus(), c.getPublicRemarks(),
            citizen != null ? citizen.getFullName() : "Citizen",
            includeAdmin && citizen != null ? citizen.getEmail() : null,
            includeAdmin && citizen != null ? citizen.getMobileNumber() : null,
            c.getReportedAt(), c.getDueAt(), c.getResolvedAt(), c.getUpdatedAt(),
            imgs, hist, fb
        );
    }

    private String generateCmpRef() {
        long seq = cmpRepo.count() + 1;
        String cand = String.format("CMP-2026-%04d", seq);
        while (cmpRepo.findByReferenceNumberIgnoreCase(cand).isPresent()) {
            seq++;
            cand = String.format("CMP-2026-%04d", seq);
        }
        return cand;
    }

    private String defaultCmpRemark(String s) {
        return switch (s) {
            case "ACKNOWLEDGED" -> "Complaint acknowledged by civic desk.";
            case "ASSIGNED" -> "Complaint assigned to field department.";
            case "IN_PROGRESS" -> "Municipal field team is actively working on site.";
            case "RESOLVED" -> "Work completed and issue marked resolved.";
            case "CLOSED" -> "Complaint verified and closed.";
            case "REOPENED" -> "Complaint reopened for inspection.";
            default -> "Status updated.";
        };
    }

    private CivicComplaintEntity getCmp(Long id) {
        return cmpRepo.findById(id).filter(c -> !c.isDeleted())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complaint not found."));
    }

    private UserEntity getUser(String email) {
        return userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
