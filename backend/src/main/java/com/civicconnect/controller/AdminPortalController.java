package com.civicconnect.controller;

import com.civicconnect.dto.GovDtos.*;
import com.civicconnect.entity.GovEntities.UploadedFileEntity;
import com.civicconnect.repository.GovRepositories.UserRepository;
import com.civicconnect.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminPortalController {

    private final GovAdminOpsService opsService;
    private final ServiceApplicationWorkflowService appWorkflow;
    private final CivicComplaintWorkflowService cmpWorkflow;
    private final NotificationAndAuditService notifService;
    private final FileStorageService fileService;
    private final UserRepository userRepo;

    public AdminPortalController(
        GovAdminOpsService opsService,
        ServiceApplicationWorkflowService appWorkflow,
        CivicComplaintWorkflowService cmpWorkflow,
        NotificationAndAuditService notifService,
        FileStorageService fileService,
        UserRepository userRepo
    ) {
        this.opsService = opsService;
        this.appWorkflow = appWorkflow;
        this.cmpWorkflow = cmpWorkflow;
        this.notifService = notifService;
        this.fileService = fileService;
        this.userRepo = userRepo;
    }

    @GetMapping("/analytics")
    public ApiEnvelope<AdminAnalyticsDto> analytics() {
        return ApiEnvelope.ok("Admin analytics loaded.", opsService.getAdminAnalytics());
    }

    @GetMapping("/departments")
    public ApiEnvelope<List<DepartmentDto>> departments() {
        return ApiEnvelope.ok("Departments loaded.", opsService.listDepartments(false));
    }

    @PostMapping("/departments")
    public ResponseEntity<ApiEnvelope<DepartmentDto>> createDepartment(
        Authentication auth, @Valid @RequestBody DepartmentUpsertRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Department created.", opsService.createDepartment(auth.getName(), req)));
    }

    @PutMapping("/departments/{id}")
    public ApiEnvelope<DepartmentDto> updateDepartment(
        Authentication auth, @PathVariable Long id, @Valid @RequestBody DepartmentUpsertRequest req
    ) {
        return ApiEnvelope.ok("Department updated.", opsService.updateDepartment(auth.getName(), id, req));
    }

    @GetMapping("/services")
    public ApiEnvelope<List<ServiceDto>> allServices(
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String q
    ) {
        return ApiEnvelope.ok("Services loaded.", appWorkflow.listServices(false, departmentId, category, q));
    }

    @PostMapping("/services")
    public ResponseEntity<ApiEnvelope<ServiceDto>> createService(
        Authentication auth, @Valid @RequestBody ServiceUpsertRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Service created.", opsService.createService(auth.getName(), req)));
    }

    @PutMapping("/services/{id}")
    public ApiEnvelope<ServiceDto> updateService(
        Authentication auth, @PathVariable Long id, @Valid @RequestBody ServiceUpsertRequest req
    ) {
        return ApiEnvelope.ok("Service updated.", opsService.updateService(auth.getName(), id, req));
    }

    @GetMapping("/applications")
    public ApiEnvelope<List<ApplicationDto>> listApplications(
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) Long serviceId,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) Instant fromDate,
        @RequestParam(required = false) Instant toDate,
        @RequestParam(required = false) String q
    ) {
        return ApiEnvelope.ok("Applications loaded.",
            appWorkflow.searchAdminApplications(departmentId, serviceId, status, fromDate, toDate, q));
    }

    @GetMapping("/applications/{id}")
    public ApiEnvelope<ApplicationDto> getApplication(@PathVariable Long id) {
        return ApiEnvelope.ok("Application loaded.", appWorkflow.getAdminApplication(id));
    }

    @PatchMapping("/applications/{id}/status")
    public ApiEnvelope<ApplicationDto> updateApplicationStatus(
        Authentication auth, @PathVariable Long id, @Valid @RequestBody AdminAppStatusRequest req
    ) {
        return ApiEnvelope.ok("Application updated.", appWorkflow.adminUpdateStatus(auth.getName(), id, req));
    }

    @GetMapping("/complaints")
    public ApiEnvelope<List<ComplaintDto>> listComplaints(
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String priority,
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String q
    ) {
        return ApiEnvelope.ok("Complaints loaded.",
            cmpWorkflow.searchAdminComplaints(category, priority, departmentId, status, q));
    }

    @GetMapping("/complaints/{id}")
    public ApiEnvelope<ComplaintDto> getComplaint(@PathVariable Long id) {
        return ApiEnvelope.ok("Complaint loaded.", cmpWorkflow.getAdminComplaint(id));
    }

    @PostMapping("/complaints/{id}/assign")
    public ApiEnvelope<ComplaintDto> assignComplaint(
        Authentication auth, @PathVariable Long id, @Valid @RequestBody AdminComplaintAssignRequest req
    ) {
        return ApiEnvelope.ok("Complaint assigned.", cmpWorkflow.adminAssignComplaint(auth.getName(), id, req));
    }

    @PatchMapping("/complaints/{id}/status")
    public ApiEnvelope<ComplaintDto> updateComplaintStatus(
        Authentication auth, @PathVariable Long id, @Valid @RequestBody AdminComplaintStatusRequest req
    ) {
        return ApiEnvelope.ok("Complaint status updated.", cmpWorkflow.adminUpdateStatus(auth.getName(), id, req));
    }

    @PostMapping(value = "/complaints/{id}/resolution-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<ComplaintImgDto>> uploadResolutionPhoto(
        Authentication auth, @PathVariable Long id,
        @RequestPart("file") MultipartFile file,
        @RequestParam(value = "caption", required = false) String caption
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Resolution photo uploaded.", cmpWorkflow.uploadResolutionPhoto(auth.getName(), id, file, caption)));
    }

    @GetMapping("/citizens")
    public ApiEnvelope<List<CitizenDirectoryDto>> listCitizens(@RequestParam(required = false) String q) {
        return ApiEnvelope.ok("Citizens loaded.", opsService.searchCitizens(q));
    }

    @PatchMapping("/citizens/{id}/toggle-active")
    public ApiEnvelope<CitizenDirectoryDto> toggleCitizen(Authentication auth, @PathVariable Long id) {
        return ApiEnvelope.ok("Citizen account status toggled.", opsService.toggleCitizenActive(auth.getName(), id));
    }

    @GetMapping("/announcements")
    public ApiEnvelope<List<AnnouncementDto>> allAnnouncements() {
        return ApiEnvelope.ok("Announcements loaded.", opsService.listAnnouncements(false));
    }

    @PostMapping(value = "/announcements/poster", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<FileRefDto>> uploadAnnouncementPoster(
        Authentication auth, @RequestPart("file") MultipartFile file
    ) {
        var admin = userRepo.findByEmailIgnoreCase(auth.getName()).orElseThrow();
        UploadedFileEntity uf = fileService.storeFile(file, admin.getId(), "ANNOUNCEMENT_POSTER", false);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiEnvelope.ok("Poster uploaded.",
            new FileRefDto(uf.getId(), uf.getOriginalFilename(), uf.getContentType(), uf.getSizeBytes(),
                "/api/v1/files/poster/" + uf.getId(), uf.getCreatedAt())));
    }

    @PostMapping("/announcements")
    public ResponseEntity<ApiEnvelope<AnnouncementDto>> createAnnouncement(
        Authentication auth, @Valid @RequestBody AnnouncementRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Announcement created.", opsService.createAnnouncement(auth.getName(), req)));
    }

    @PutMapping("/announcements/{id}")
    public ApiEnvelope<AnnouncementDto> updateAnnouncement(
        Authentication auth, @PathVariable Long id, @Valid @RequestBody AnnouncementRequest req
    ) {
        return ApiEnvelope.ok("Announcement updated.", opsService.updateAnnouncement(auth.getName(), id, req));
    }

    @PatchMapping("/announcements/{id}/toggle-archive")
    public ApiEnvelope<AnnouncementDto> toggleArchiveAnnouncement(Authentication auth, @PathVariable Long id) {
        return ApiEnvelope.ok("Announcement archive state updated.", opsService.toggleArchiveAnnouncement(auth.getName(), id));
    }

    @GetMapping("/contact-messages")
    public ApiEnvelope<List<ContactMessageDto>> contactMessages() {
        return ApiEnvelope.ok("Messages loaded.", opsService.listContactMessages());
    }

    @PatchMapping("/contact-messages/{id}")
    public ApiEnvelope<ContactMessageDto> resolveContact(
        Authentication auth, @PathVariable Long id, @RequestBody Map<String, String> body
    ) {
        return ApiEnvelope.ok("Contact message updated.",
            opsService.resolveContact(auth.getName(), id, body.getOrDefault("status", "RESOLVED"), body.get("adminReply")));
    }

    @GetMapping("/audit-logs")
    public ApiEnvelope<List<AuditLogDto>> auditLogs() {
        return ApiEnvelope.ok("Immutable audit log loaded.", notifService.listAuditLogs());
    }
}
