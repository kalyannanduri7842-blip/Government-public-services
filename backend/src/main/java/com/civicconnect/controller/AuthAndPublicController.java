package com.civicconnect.controller;

import com.civicconnect.dto.GovDtos.*;
import com.civicconnect.entity.GovEntities.UploadedFileEntity;
import com.civicconnect.repository.GovRepositories.UserRepository;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import com.civicconnect.service.*;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class AuthAndPublicController {

    private final AuthAndProfileService authService;
    private final ServiceApplicationWorkflowService appWorkflow;
    private final CivicComplaintWorkflowService cmpWorkflow;
    private final GovAdminOpsService opsService;
    private final NotificationAndAuditService notifService;
    private final FileStorageService fileService;
    private final UserRepository userRepo;

    public AuthAndPublicController(
        AuthAndProfileService authService,
        ServiceApplicationWorkflowService appWorkflow,
        CivicComplaintWorkflowService cmpWorkflow,
        GovAdminOpsService opsService,
        NotificationAndAuditService notifService,
        FileStorageService fileService,
        UserRepository userRepo
    ) {
        this.authService = authService;
        this.appWorkflow = appWorkflow;
        this.cmpWorkflow = cmpWorkflow;
        this.opsService = opsService;
        this.notifService = notifService;
        this.fileService = fileService;
        this.userRepo = userRepo;
    }

    @GetMapping("/health")
    public ApiEnvelope<Map<String, Object>> health() {
        return ApiEnvelope.ok("CivicConnect Public Services API operational", Map.of("status", "UP"));
    }

    @PostMapping("/auth/register")
    public ResponseEntity<ApiEnvelope<AuthResponse>> register(@Valid @RequestBody CitizenRegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Citizen account registered successfully.", authService.registerCitizen(req, null)));
    }

    @PostMapping(value = "/auth/register-with-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<AuthResponse>> registerWithPhoto(
        @Valid @RequestPart("data") CitizenRegisterRequest req,
        @RequestPart(value = "photo", required = false) MultipartFile photo
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Citizen account registered successfully.", authService.registerCitizen(req, photo)));
    }

    @PostMapping("/auth/login")
    public ApiEnvelope<AuthResponse> loginCitizen(@Valid @RequestBody LoginRequest req) {
        return ApiEnvelope.ok("Signed in.", authService.loginCitizen(req));
    }

    @PostMapping("/auth/admin/login")
    public ApiEnvelope<AuthResponse> loginAdmin(@Valid @RequestBody LoginRequest req) {
        return ApiEnvelope.ok("Government Administrator verified.", authService.loginAdmin(req));
    }

    @PostMapping("/auth/refresh")
    public ApiEnvelope<AuthResponse> refresh(@Valid @RequestBody RefreshRequest req) {
        return ApiEnvelope.ok("Session refreshed.", authService.refresh(req));
    }

    @PostMapping("/auth/logout")
    public ApiEnvelope<Void> logout(Authentication auth) {
        if (auth != null) authService.logout(auth.getName());
        return ApiEnvelope.ok("Signed out.", null);
    }

    @PostMapping("/auth/forgot-password")
    public ApiEnvelope<Map<String, String>> forgot(@Valid @RequestBody ForgotPasswordRequest req) {
        return ApiEnvelope.ok("Reset token prepared.", Map.of("resetTokenPreview", authService.requestPasswordReset(req)));
    }

    @PostMapping("/auth/reset-password")
    public ApiEnvelope<Void> reset(@Valid @RequestBody ResetPasswordRequest req) {
        authService.resetPassword(req);
        return ApiEnvelope.ok("Password updated successfully.", null);
    }

    @GetMapping("/public/stats")
    public ApiEnvelope<PublicPortalStatsDto> publicStats() {
        return ApiEnvelope.ok("Public portal data loaded.", opsService.getPublicStats());
    }

    @GetMapping("/public/departments")
    public ApiEnvelope<List<DepartmentDto>> publicDepartments() {
        return ApiEnvelope.ok("Departments loaded.", opsService.listDepartments(true));
    }

    @GetMapping("/public/services")
    public ApiEnvelope<List<ServiceDto>> publicServices(
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String q
    ) {
        return ApiEnvelope.ok("Public services loaded.", appWorkflow.listServices(true, departmentId, category, q));
    }

    @GetMapping("/public/services/{id}")
    public ApiEnvelope<ServiceDto> publicServiceDetail(@PathVariable Long id) {
        return ApiEnvelope.ok("Service loaded.", appWorkflow.getServiceById(id, true));
    }

    @GetMapping("/public/announcements")
    public ApiEnvelope<List<AnnouncementDto>> publicAnnouncements() {
        return ApiEnvelope.ok("Announcements loaded.", opsService.listAnnouncements(true));
    }

    @GetMapping("/public/map-complaints")
    public ApiEnvelope<List<PublicMapComplaintDto>> publicMapComplaints() {
        return ApiEnvelope.ok("Public non-sensitive complaint markers loaded.", cmpWorkflow.listPublicMapComplaints());
    }

    @GetMapping("/public/track/{referenceNumber}")
    public ApiEnvelope<PublicTrackResultDto> trackPublic(@PathVariable String referenceNumber) {
        String norm = referenceNumber.trim().toUpperCase();
        PublicTrackResultDto result = norm.startsWith("CMP-")
            ? cmpWorkflow.trackComplaintPublic(norm)
            : appWorkflow.trackApplicationPublic(norm);
        return ApiEnvelope.ok("Tracking details loaded.", result);
    }

    @PostMapping("/public/contact")
    public ResponseEntity<ApiEnvelope<ContactMessageDto>> submitContact(@Valid @RequestBody ContactCreateRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiEnvelope.ok("Inquiry recorded.", opsService.submitContact(req)));
    }

    @GetMapping("/files/poster/{id}")
    public ResponseEntity<Resource> servePublicPoster(@PathVariable Long id) {
        var loaded = fileService.loadById(id);
        if (!"ANNOUNCEMENT_POSTER".equals(loaded.meta().getPurpose())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Public access restricted to announcement posters.");
        }
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(loaded.meta().getContentType()))
            .body(loaded.resource());
    }

    @GetMapping("/files/{id}")
    public ResponseEntity<Resource> servePrivateFile(@PathVariable Long id, Authentication auth) {
        if (auth == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required to access private documents.");
        }
        var loaded = fileService.loadById(id);
        UploadedFileEntity meta = loaded.meta();
        var viewer = userRepo.findByEmailIgnoreCase(auth.getName())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
        boolean isAdmin = "ADMIN".equals(viewer.getRole().getName());
        if (!isAdmin && !viewer.getId().equals(meta.getOwnerUserId()) && !"ANNOUNCEMENT_POSTER".equals(meta.getPurpose())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not authorized to download another citizen's document.");
        }
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + meta.getOriginalFilename() + "\"")
            .contentType(MediaType.parseMediaType(meta.getContentType()))
            .body(loaded.resource());
    }

    @GetMapping("/notifications")
    public ApiEnvelope<List<NotificationDto>> myNotifications(Authentication auth) {
        return ApiEnvelope.ok("Notifications loaded.", notifService.listForUser(auth.getName()));
    }

    @GetMapping("/notifications/unread-count")
    public ApiEnvelope<Map<String, Long>> unreadCount(Authentication auth) {
        return ApiEnvelope.ok("Unread count.", Map.of("count", notifService.unreadCount(auth.getName())));
    }

    @PatchMapping("/notifications/{id}/read")
    public ApiEnvelope<NotificationDto> markRead(@PathVariable Long id, Authentication auth) {
        return ApiEnvelope.ok("Marked read.", notifService.markRead(auth.getName(), id));
    }

    @PatchMapping("/notifications/read-all")
    public ApiEnvelope<Void> markAllRead(Authentication auth) {
        notifService.markAllRead(auth.getName());
        return ApiEnvelope.ok("All marked read.", null);
    }

    @GetMapping(value = "/notifications/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamNotifications(Authentication auth) {
        return notifService.subscribe(auth.getName());
    }
}
