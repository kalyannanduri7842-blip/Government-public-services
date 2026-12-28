package com.civicconnect.controller;

import com.civicconnect.dto.GovDtos.*;
import com.civicconnect.entity.GovEntities.UploadedFileEntity;
import com.civicconnect.entity.GovEntities.UserEntity;
import com.civicconnect.repository.GovRepositories.UserRepository;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import com.civicconnect.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/citizen")
@PreAuthorize("hasRole('CITIZEN')")
public class CitizenPortalController {

    private final AuthAndProfileService authService;
    private final ServiceApplicationWorkflowService appWorkflow;
    private final CivicComplaintWorkflowService cmpWorkflow;
    private final GovAdminOpsService opsService;
    private final FileStorageService fileService;
    private final UserRepository userRepo;

    public CitizenPortalController(
        AuthAndProfileService authService,
        ServiceApplicationWorkflowService appWorkflow,
        CivicComplaintWorkflowService cmpWorkflow,
        GovAdminOpsService opsService,
        FileStorageService fileService,
        UserRepository userRepo
    ) {
        this.authService = authService;
        this.appWorkflow = appWorkflow;
        this.cmpWorkflow = cmpWorkflow;
        this.opsService = opsService;
        this.fileService = fileService;
        this.userRepo = userRepo;
    }

    @GetMapping("/profile")
    public ApiEnvelope<UserDto> profile(Authentication auth) {
        return ApiEnvelope.ok("Profile loaded.", authService.getProfile(auth.getName()));
    }

    @PutMapping("/profile")
    public ApiEnvelope<UserDto> updateProfile(Authentication auth, @Valid @RequestBody ProfileUpdateRequest req) {
        return ApiEnvelope.ok("Profile updated.", authService.updateProfile(auth.getName(), req));
    }

    @PostMapping(value = "/profile/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiEnvelope<UserDto> uploadProfilePhoto(Authentication auth, @RequestPart("file") MultipartFile file) {
        return ApiEnvelope.ok("Profile photo updated.", authService.uploadProfilePhoto(auth.getName(), file));
    }

    @DeleteMapping("/profile/photo")
    public ApiEnvelope<UserDto> removeProfilePhoto(Authentication auth) {
        return ApiEnvelope.ok("Profile photo removed.", authService.removeProfilePhoto(auth.getName()));
    }

    @PostMapping(value = "/files/document", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<FileRefDto>> uploadDocument(Authentication auth, @RequestPart("file") MultipartFile file) {
        UserEntity u = getUser(auth.getName());
        UploadedFileEntity uf = fileService.storeFile(file, u.getId(), "APPLICATION_DOC", true);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiEnvelope.ok("Document uploaded securely.",
            new FileRefDto(uf.getId(), uf.getOriginalFilename(), uf.getContentType(), uf.getSizeBytes(),
                "/api/v1/files/" + uf.getId(), uf.getCreatedAt())));
    }

    @PostMapping(value = "/files/complaint-photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<List<FileRefDto>>> uploadComplaintPhotos(
        Authentication auth, @RequestPart("files") List<MultipartFile> files
    ) {
        if (files == null || files.isEmpty() || files.size() > 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Attach between 1 and 5 photos.");
        }
        UserEntity u = getUser(auth.getName());
        List<FileRefDto> out = new ArrayList<>();
        for (MultipartFile f : files) {
            UploadedFileEntity uf = fileService.storeFile(f, u.getId(), "COMPLAINT_IMG", false);
            out.add(new FileRefDto(uf.getId(), uf.getOriginalFilename(), uf.getContentType(), uf.getSizeBytes(),
                "/api/v1/files/" + uf.getId(), uf.getCreatedAt()));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiEnvelope.ok("Photos uploaded.", out));
    }

    @PostMapping("/applications")
    public ResponseEntity<ApiEnvelope<ApplicationDto>> submitApplication(
        Authentication auth, @Valid @RequestBody ApplicationCreateRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Application submitted.", appWorkflow.submitApplication(auth.getName(), req)));
    }

    @GetMapping("/applications")
    public ApiEnvelope<List<ApplicationDto>> myApplications(Authentication auth) {
        return ApiEnvelope.ok("Your service applications.", appWorkflow.listCitizenApplications(auth.getName()));
    }

    @GetMapping("/applications/{id}")
    public ApiEnvelope<ApplicationDto> myApplicationDetail(Authentication auth, @PathVariable Long id) {
        return ApiEnvelope.ok("Application loaded.", appWorkflow.getCitizenApplication(auth.getName(), id));
    }

    @PostMapping("/applications/{id}/documents")
    public ApiEnvelope<ApplicationDto> addRequestedDocument(
        Authentication auth, @PathVariable Long id, @Valid @RequestBody UploadedDocInput req
    ) {
        return ApiEnvelope.ok("Document added to application.", appWorkflow.citizenUploadAdditionalDoc(auth.getName(), id, req));
    }

    @PostMapping("/applications/{id}/cancel")
    public ApiEnvelope<ApplicationDto> cancelApplication(Authentication auth, @PathVariable Long id) {
        return ApiEnvelope.ok("Application cancelled.", appWorkflow.cancelByCitizen(auth.getName(), id));
    }

    @PostMapping("/complaints")
    public ResponseEntity<ApiEnvelope<ComplaintDto>> createComplaint(
        Authentication auth, @Valid @RequestBody ComplaintCreateRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Civic complaint reported.", cmpWorkflow.createComplaint(auth.getName(), req)));
    }

    @GetMapping("/complaints")
    public ApiEnvelope<List<ComplaintDto>> myComplaints(Authentication auth) {
        return ApiEnvelope.ok("Your civic complaints.", cmpWorkflow.listCitizenComplaints(auth.getName()));
    }

    @GetMapping("/complaints/{id}")
    public ApiEnvelope<ComplaintDto> myComplaintDetail(Authentication auth, @PathVariable Long id) {
        return ApiEnvelope.ok("Complaint loaded.", cmpWorkflow.getCitizenComplaint(auth.getName(), id));
    }

    @PostMapping("/complaints/{id}/reopen")
    public ApiEnvelope<ComplaintDto> reopenComplaint(
        Authentication auth, @PathVariable Long id, @RequestBody Map<String, String> body
    ) {
        String reason = body.getOrDefault("reason", "");
        if (reason.trim().length() < 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Enter at least 5 characters explaining why it should be reopened.");
        }
        return ApiEnvelope.ok("Complaint reopened.", cmpWorkflow.reopenByCitizen(auth.getName(), id, reason));
    }

    @PostMapping("/feedback")
    public ResponseEntity<ApiEnvelope<FeedbackDto>> submitFeedback(
        Authentication auth, @Valid @RequestBody FeedbackCreateRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Feedback submitted.", opsService.submitFeedback(auth.getName(), req)));
    }

    @GetMapping("/feedback")
    public ApiEnvelope<List<FeedbackDto>> myFeedback(Authentication auth) {
        return ApiEnvelope.ok("Your feedback history.", opsService.listCitizenFeedback(auth.getName()));
    }

    private UserEntity getUser(String email) {
        return userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
