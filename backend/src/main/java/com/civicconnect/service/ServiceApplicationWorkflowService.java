package com.civicconnect.service;

import com.civicconnect.dto.GovDtos.*;
import com.civicconnect.entity.GovEntities.*;
import com.civicconnect.repository.GovRepositories.*;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class ServiceApplicationWorkflowService {

    private static final Map<String, Set<String>> APP_TRANSITIONS = Map.of(
        "SUBMITTED", Set.of("UNDER_REVIEW", "DOCUMENTS_REQUIRED", "APPROVED", "REJECTED", "CANCELLED"),
        "UNDER_REVIEW", Set.of("DOCUMENTS_REQUIRED", "APPROVED", "REJECTED", "CANCELLED"),
        "DOCUMENTS_REQUIRED", Set.of("UNDER_REVIEW", "APPROVED", "REJECTED", "CANCELLED"),
        "APPROVED", Set.of("COMPLETED", "REJECTED"),
        "COMPLETED", Set.of(),
        "REJECTED", Set.of(),
        "CANCELLED", Set.of()
    );

    private final ServiceRepository serviceRepo;
    private final ServiceFormFieldRepository fieldRepo;
    private final DepartmentRepository deptRepo;
    private final ServiceApplicationRepository appRepo;
    private final ApplicationDocumentRepository docRepo;
    private final ApplicationStatusHistoryRepository histRepo;
    private final UploadedFileRepository fileRepo;
    private final UserRepository userRepo;
    private final FeedbackRepository feedbackRepo;
    private final NotificationAndAuditService notifAudit;
    private final ObjectMapper objectMapper;
    private final int maxSubmitPerHour;

    public ServiceApplicationWorkflowService(
        ServiceRepository serviceRepo,
        ServiceFormFieldRepository fieldRepo,
        DepartmentRepository deptRepo,
        ServiceApplicationRepository appRepo,
        ApplicationDocumentRepository docRepo,
        ApplicationStatusHistoryRepository histRepo,
        UploadedFileRepository fileRepo,
        UserRepository userRepo,
        FeedbackRepository feedbackRepo,
        NotificationAndAuditService notifAudit,
        ObjectMapper objectMapper,
        @Value("${civicconnect.rate-limit.submit-max-per-hour:30}") int maxSubmitPerHour
    ) {
        this.serviceRepo = serviceRepo;
        this.fieldRepo = fieldRepo;
        this.deptRepo = deptRepo;
        this.appRepo = appRepo;
        this.docRepo = docRepo;
        this.histRepo = histRepo;
        this.fileRepo = fileRepo;
        this.userRepo = userRepo;
        this.feedbackRepo = feedbackRepo;
        this.notifAudit = notifAudit;
        this.objectMapper = objectMapper;
        this.maxSubmitPerHour = maxSubmitPerHour;
    }

    public List<ServiceDto> listServices(boolean publicOnly, Long departmentId, String category, String q) {
        List<ServiceEntity> raw = publicOnly
            ? serviceRepo.findByPublishedTrueAndActiveTrueOrderByNameAsc()
            : serviceRepo.findAllByOrderByNameAsc();
        Map<Long, String> deptNames = mapDeptNames();

        return raw.stream().filter(s -> {
            if (departmentId != null && !s.getDepartmentId().equals(departmentId)) return false;
            if (category != null && !category.isBlank() && !s.getCategory().equalsIgnoreCase(category.trim())) return false;
            if (q != null && !q.isBlank()) {
                String term = q.trim().toLowerCase();
                if (!s.getName().toLowerCase().contains(term)
                    && !s.getSummary().toLowerCase().contains(term)
                    && !s.getCategory().toLowerCase().contains(term)) {
                    return false;
                }
            }
            return true;
        }).map(s -> toServiceDto(s, deptNames.getOrDefault(s.getDepartmentId(), "Municipal"))).toList();
    }

    public ServiceDto getServiceById(Long id, boolean publicOnly) {
        ServiceEntity s = serviceRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Government service not found."));
        if (publicOnly && (!s.isPublished() || !s.isActive())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Service is not currently published.");
        }
        String dept = deptRepo.findById(s.getDepartmentId()).map(DepartmentEntity::getName).orElse("Municipal");
        return toServiceDto(s, dept);
    }

    @Transactional
    public ApplicationDto submitApplication(String citizenEmail, ApplicationCreateRequest req) {
        UserEntity citizen = getUser(citizenEmail);
        long recent = appRepo.countByCitizenIdAndSubmittedAtAfter(citizen.getId(), Instant.now().minus(1, ChronoUnit.HOURS));
        if (recent >= maxSubmitPerHour) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Hourly application rate limit reached. Please wait briefly.");
        }

        ServiceEntity svc = serviceRepo.findById(req.serviceId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Selected service not found."));
        if (!svc.isPublished() || !svc.isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Selected service is currently unavailable.");
        }

        List<ServiceFormFieldEntity> fields = fieldRepo.findByServiceIdOrderBySortOrderAscIdAsc(svc.getId());
        for (ServiceFormFieldEntity f : fields) {
            if (f.isRequired()) {
                Object val = req.formData().get(f.getFieldKey());
                if (val == null || String.valueOf(val).trim().isEmpty()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Missing required field: " + f.getFieldLabel());
                }
            }
        }

        String formJson;
        try {
            formJson = objectMapper.writeValueAsString(req.formData());
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid form data structure.");
        }

        ServiceApplicationEntity app = new ServiceApplicationEntity();
        app.setReferenceNumber(generateAppRef());
        app.setCitizenId(citizen.getId());
        app.setServiceId(svc.getId());
        app.setDepartmentId(svc.getDepartmentId());
        app.setFormDataJson(formJson);
        app.setCitizenNotes(req.citizenNotes() != null ? req.citizenNotes().trim() : null);
        app.setStatus("SUBMITTED");
        app.setAdminRemarks("Application received by portal queue.");
        app.setSubmittedAt(Instant.now());
        app.setDueAt(Instant.now().plus(svc.getProcessingDays() != null ? svc.getProcessingDays() : 7, ChronoUnit.DAYS));
        app = appRepo.save(app);

        if (req.documentFiles() != null) {
            for (UploadedDocInput doc : req.documentFiles()) {
                attachDocumentInternal(app, citizen.getId(), doc.fileId(), doc.documentLabel());
            }
        }

        saveHistory(app.getId(), null, "SUBMITTED", citizen.getId(),
            "Submitted online application for " + svc.getName(), null);

        notifAudit.notifyUser(
            citizen.getId(),
            "Application Submitted: " + app.getReferenceNumber(),
            "Your application for " + svc.getName() + " was submitted successfully.",
            "APP_SUBMITTED",
            "APPLICATION",
            app.getId(),
            app.getReferenceNumber()
        );
        notifAudit.notifyAdmins(
            "New Service Application: " + app.getReferenceNumber(),
            citizen.getFullName() + " applied for " + svc.getName() + ".",
            "NEW_APPLICATION",
            "APPLICATION",
            app.getId(),
            app.getReferenceNumber()
        );

        return toApplicationDto(app, false);
    }

    public List<ApplicationDto> listCitizenApplications(String citizenEmail) {
        UserEntity citizen = getUser(citizenEmail);
        return appRepo.findByCitizenIdAndDeletedFalseOrderBySubmittedAtDesc(citizen.getId())
            .stream().map(a -> toApplicationDto(a, false)).toList();
    }

    public ApplicationDto getCitizenApplication(String citizenEmail, Long id) {
        UserEntity citizen = getUser(citizenEmail);
        ServiceApplicationEntity app = getApp(id);
        if (!app.getCitizenId().equals(citizen.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot access another citizen's application.");
        }
        return toApplicationDto(app, false);
    }

    @Transactional
    public ApplicationDto citizenUploadAdditionalDoc(String citizenEmail, Long appId, UploadedDocInput req) {
        UserEntity citizen = getUser(citizenEmail);
        ServiceApplicationEntity app = getApp(appId);
        if (!app.getCitizenId().equals(citizen.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot modify another citizen's application.");
        }
        if ("COMPLETED".equals(app.getStatus()) || "REJECTED".equals(app.getStatus()) || "CANCELLED".equals(app.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Documents cannot be added in terminal status " + app.getStatus());
        }

        attachDocumentInternal(app, citizen.getId(), req.fileId(), req.documentLabel());
        String prev = app.getStatus();
        if ("DOCUMENTS_REQUIRED".equals(prev)) {
            app.setStatus("UNDER_REVIEW");
            app.setAdminRemarks("Requested documents uploaded by citizen; back in review queue.");
            appRepo.save(app);
            saveHistory(app.getId(), prev, "UNDER_REVIEW", citizen.getId(),
                "Citizen uploaded requested document: " + req.documentLabel(), null);
        } else {
            saveHistory(app.getId(), prev, prev, citizen.getId(),
                "Citizen attached supporting document: " + req.documentLabel(), null);
        }

        notifAudit.notifyAdmins(
            "Requested Documents Uploaded: " + app.getReferenceNumber(),
            citizen.getFullName() + " uploaded \"" + req.documentLabel() + "\" for " + app.getReferenceNumber() + ".",
            "DOCUMENTS_UPLOADED",
            "APPLICATION",
            app.getId(),
            app.getReferenceNumber()
        );
        return toApplicationDto(app, false);
    }

    @Transactional
    public ApplicationDto cancelByCitizen(String citizenEmail, Long appId) {
        UserEntity citizen = getUser(citizenEmail);
        ServiceApplicationEntity app = getApp(appId);
        if (!app.getCitizenId().equals(citizen.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Ownership violation.");
        }
        if (!"SUBMITTED".equals(app.getStatus()) && !"DOCUMENTS_REQUIRED".equals(app.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Application can no longer be cancelled from status " + app.getStatus());
        }
        String prev = app.getStatus();
        app.setStatus("CANCELLED");
        app.setAdminRemarks("Cancelled by applicant.");
        appRepo.save(app);
        saveHistory(app.getId(), prev, "CANCELLED", citizen.getId(), "Cancelled by citizen.", null);
        return toApplicationDto(app, false);
    }

    public List<ApplicationDto> searchAdminApplications(Long departmentId, Long serviceId, String status, Instant fromDate, Instant toDate, String q) {
        Specification<ServiceApplicationEntity> spec = (root, query, cb) -> {
            List<Predicate> p = new ArrayList<>();
            p.add(cb.isFalse(root.get("deleted")));
            if (departmentId != null) p.add(cb.equal(root.get("departmentId"), departmentId));
            if (serviceId != null) p.add(cb.equal(root.get("serviceId"), serviceId));
            if (status != null && !status.isBlank()) p.add(cb.equal(root.get("status"), status.trim()));
            if (fromDate != null) p.add(cb.greaterThanOrEqualTo(root.get("submittedAt"), fromDate));
            if (toDate != null) p.add(cb.lessThanOrEqualTo(root.get("submittedAt"), toDate));
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                List<Long> matchedCitizenIds = userRepo.findAll().stream()
                    .filter(u -> u.getFullName().toLowerCase().contains(q.trim().toLowerCase())
                        || u.getEmail().toLowerCase().contains(q.trim().toLowerCase()))
                    .map(UserEntity::getId).toList();
                if (matchedCitizenIds.isEmpty()) {
                    p.add(cb.like(cb.lower(root.get("referenceNumber")), pattern));
                } else {
                    p.add(cb.or(
                        cb.like(cb.lower(root.get("referenceNumber")), pattern),
                        root.get("citizenId").in(matchedCitizenIds)
                    ));
                }
            }
            return cb.and(p.toArray(new Predicate[0]));
        };
        return appRepo.findAll(spec, Sort.by(Sort.Direction.DESC, "submittedAt"))
            .stream().map(a -> toApplicationDto(a, true)).toList();
    }

    public ApplicationDto getAdminApplication(Long id) {
        return toApplicationDto(getApp(id), true);
    }

    @Transactional
    public ApplicationDto adminUpdateStatus(String adminEmail, Long id, AdminAppStatusRequest req) {
        UserEntity admin = getUser(adminEmail);
        ServiceApplicationEntity app = getApp(id);
        String prev = app.getStatus();
        String next = req.status();
        if (prev.equals(next)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Application is already " + next);
        }
        Set<String> allowed = APP_TRANSITIONS.getOrDefault(prev, Set.of());
        if (!allowed.contains(next)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid transition from " + prev + " to " + next);
        }

        app.setStatus(next);
        String remark = (req.publicRemarks() != null && !req.publicRemarks().isBlank())
            ? req.publicRemarks().trim()
            : defaultAppRemark(next);
        app.setAdminRemarks(remark);
        if ("COMPLETED".equals(next)) {
            app.setCompletedAt(Instant.now());
        }
        appRepo.save(app);

        saveHistory(app.getId(), prev, next, admin.getId(), remark, req.internalNotes());
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "APP_STATUS_" + next, "APPLICATION", app.getId(),
            app.getReferenceNumber() + ": " + prev + " -> " + next);

        String title = switch (next) {
            case "DOCUMENTS_REQUIRED" -> "Action Needed: Missing Documents (" + app.getReferenceNumber() + ")";
            case "APPROVED" -> "Application Approved: " + app.getReferenceNumber();
            case "REJECTED" -> "Application Decision: " + app.getReferenceNumber();
            case "COMPLETED" -> "Service Completed: " + app.getReferenceNumber();
            default -> "Application Updated: " + app.getReferenceNumber();
        };
        notifAudit.notifyUser(
            app.getCitizenId(),
            title,
            remark,
            "APP_" + next,
            "APPLICATION",
            app.getId(),
            app.getReferenceNumber()
        );

        return toApplicationDto(app, true);
    }

    public PublicTrackResultDto trackApplicationPublic(String refNumber) {
        ServiceApplicationEntity app = appRepo.findByReferenceNumberIgnoreCase(refNumber.trim())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No record found for reference number " + refNumber));
        ServiceEntity svc = serviceRepo.findById(app.getServiceId()).orElse(null);
        DepartmentEntity dept = deptRepo.findById(app.getDepartmentId()).orElse(null);
        List<StatusHistoryDto> timeline = histRepo.findByApplicationIdOrderByChangedAtAscIdAsc(app.getId()).stream()
            .map(h -> new StatusHistoryDto(h.getId(), h.getPreviousStatus(), h.getNewStatus(),
                "Department Review", "STAFF", h.getPublicRemarks(), null, h.getChangedAt()))
            .toList();
        return new PublicTrackResultDto(
            app.getReferenceNumber(), "APPLICATION",
            svc != null ? svc.getName() : "Public Service",
            dept != null ? dept.getName() : "Municipal Dept",
            app.getStatus(), app.getAdminRemarks(),
            app.getSubmittedAt(), app.getUpdatedAt(), timeline
        );
    }

    private void attachDocumentInternal(ServiceApplicationEntity app, Long citizenId, Long fileId, String label) {
        UploadedFileEntity uf = fileRepo.findById(fileId)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Uploaded document file not found."));
        if (!citizenId.equals(uf.getOwnerUserId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cannot attach another citizen's file.");
        }
        ApplicationDocumentEntity doc = new ApplicationDocumentEntity();
        doc.setApplicationId(app.getId());
        doc.setFileId(uf.getId());
        doc.setDocumentLabel(label);
        doc.setUploadedByUserId(citizenId);
        docRepo.save(doc);
    }

    private void saveHistory(Long appId, String prev, String next, Long userId, String pubRemark, String intNote) {
        ApplicationStatusHistoryEntity h = new ApplicationStatusHistoryEntity();
        h.setApplicationId(appId);
        h.setPreviousStatus(prev);
        h.setNewStatus(next);
        h.setChangedByUserId(userId);
        h.setPublicRemarks(pubRemark);
        h.setInternalNotes(intNote);
        histRepo.save(h);
    }

    public ApplicationDto toApplicationDto(ServiceApplicationEntity a, boolean includeAdmin) {
        ServiceEntity svc = serviceRepo.findById(a.getServiceId()).orElse(null);
        DepartmentEntity dept = deptRepo.findById(a.getDepartmentId()).orElse(null);
        UserEntity citizen = userRepo.findById(a.getCitizenId()).orElse(null);
        Map<String, Object> parsedForm = Map.of();
        try {
            parsedForm = objectMapper.readValue(a.getFormDataJson(), new TypeReference<>() {});
        } catch (Exception ignored) {}

        List<DocumentItemDto> docs = docRepo.findByApplicationIdOrderByCreatedAtAsc(a.getId()).stream()
            .map(d -> fileRepo.findById(d.getFileId()).map(uf ->
                new DocumentItemDto(d.getId(), uf.getId(), d.getDocumentLabel(), uf.getOriginalFilename(),
                    "/api/v1/files/" + uf.getId(), d.getCreatedAt())
            ).orElse(null))
            .filter(Objects::nonNull).toList();

        List<StatusHistoryDto> hist = histRepo.findByApplicationIdOrderByChangedAtAscIdAsc(a.getId()).stream().map(h -> {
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

        FeedbackDto fb = feedbackRepo.findByCitizenIdAndEntityTypeAndEntityId(a.getCitizenId(), "APPLICATION", a.getId())
            .map(f -> new FeedbackDto(f.getId(), f.getEntityType(), f.getEntityId(), f.getReferenceNumber(),
                citizen != null ? citizen.getFullName() : "Citizen", f.getRating(), f.getComment(), f.getCreatedAt()))
            .orElse(null);

        return new ApplicationDto(
            a.getId(), a.getReferenceNumber(), a.getServiceId(),
            svc != null ? svc.getName() : "Public Service",
            a.getDepartmentId(), dept != null ? dept.getName() : "Municipal",
            a.getCitizenId(),
            citizen != null ? citizen.getFullName() : "Citizen",
            includeAdmin && citizen != null ? citizen.getEmail() : null,
            includeAdmin && citizen != null ? citizen.getMobileNumber() : null,
            parsedForm, a.getCitizenNotes(), a.getStatus(), a.getAdminRemarks(),
            a.getSubmittedAt(), a.getDueAt(), a.getCompletedAt(), a.getUpdatedAt(),
            docs, hist, fb
        );
    }

    public ServiceDto toServiceDto(ServiceEntity s, String deptName) {
        List<ServiceFieldDto> fields = fieldRepo.findByServiceIdOrderBySortOrderAscIdAsc(s.getId()).stream()
            .map(f -> new ServiceFieldDto(f.getId(), f.getFieldKey(), f.getFieldLabel(), f.getFieldType(),
                f.isRequired(), f.getPlaceholder(), f.getOptionsCsv(), f.getSortOrder()))
            .toList();
        return new ServiceDto(
            s.getId(), s.getDepartmentId(), deptName, s.getSlug(), s.getName(), s.getCategory(),
            s.getSummary(), s.getDescription(), s.getEligibilityRequirements(), s.getRequiredDocuments(),
            s.getProcessingDays(), s.getProcessingInfo(), s.getFeeAmount(), s.isPublished(), s.isActive(), fields
        );
    }

    private Map<Long, String> mapDeptNames() {
        Map<Long, String> map = new HashMap<>();
        deptRepo.findAll().forEach(d -> map.put(d.getId(), d.getName()));
        return map;
    }

    private String generateAppRef() {
        long seq = appRepo.count() + 1;
        String cand = String.format("APP-2026-%04d", seq);
        while (appRepo.findByReferenceNumberIgnoreCase(cand).isPresent()) {
            seq++;
            cand = String.format("APP-2026-%04d", seq);
        }
        return cand;
    }

    private String defaultAppRemark(String status) {
        return switch (status) {
            case "UNDER_REVIEW" -> "Application moved to department officer verification.";
            case "DOCUMENTS_REQUIRED" -> "Additional supporting documentation requested by officer.";
            case "APPROVED" -> "Application approved by department administration.";
            case "REJECTED" -> "Application rejected during review.";
            case "COMPLETED" -> "Service fulfillment completed (demo workflow).";
            case "CANCELLED" -> "Application cancelled.";
            default -> "Status updated.";
        };
    }

    private ServiceApplicationEntity getApp(Long id) {
        return appRepo.findById(id).filter(a -> !a.isDeleted())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found."));
    }

    private UserEntity getUser(String email) {
        return userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
