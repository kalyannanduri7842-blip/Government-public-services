package com.civicconnect.service;

import com.civicconnect.dto.GovDtos.*;
import com.civicconnect.entity.GovEntities.*;
import com.civicconnect.repository.GovRepositories.*;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class GovAdminOpsService {

    private final DepartmentRepository deptRepo;
    private final ServiceRepository serviceRepo;
    private final ServiceFormFieldRepository fieldRepo;
    private final ServiceApplicationRepository appRepo;
    private final CivicComplaintRepository cmpRepo;
    private final UserRepository userRepo;
    private final AnnouncementRepository annRepo;
    private final FeedbackRepository fbRepo;
    private final ContactMessageRepository contactRepo;
    private final NotificationAndAuditService notifAudit;
    private final ServiceApplicationWorkflowService appWorkflow;
    private final CivicComplaintWorkflowService cmpWorkflow;

    public GovAdminOpsService(
        DepartmentRepository deptRepo,
        ServiceRepository serviceRepo,
        ServiceFormFieldRepository fieldRepo,
        ServiceApplicationRepository appRepo,
        CivicComplaintRepository cmpRepo,
        UserRepository userRepo,
        AnnouncementRepository annRepo,
        FeedbackRepository fbRepo,
        ContactMessageRepository contactRepo,
        NotificationAndAuditService notifAudit,
        ServiceApplicationWorkflowService appWorkflow,
        CivicComplaintWorkflowService cmpWorkflow
    ) {
        this.deptRepo = deptRepo;
        this.serviceRepo = serviceRepo;
        this.fieldRepo = fieldRepo;
        this.appRepo = appRepo;
        this.cmpRepo = cmpRepo;
        this.userRepo = userRepo;
        this.annRepo = annRepo;
        this.fbRepo = fbRepo;
        this.contactRepo = contactRepo;
        this.notifAudit = notifAudit;
        this.appWorkflow = appWorkflow;
        this.cmpWorkflow = cmpWorkflow;
    }

    public List<DepartmentDto> listDepartments(boolean activeOnly) {
        List<ServiceEntity> services = serviceRepo.findAll();
        List<ServiceApplicationEntity> apps = appRepo.findByDeletedFalseOrderBySubmittedAtDesc();
        List<CivicComplaintEntity> cmps = cmpRepo.findByDeletedFalseOrderByReportedAtDesc();
        return deptRepo.findAllByOrderByNameAsc().stream()
            .filter(d -> !activeOnly || d.isActive())
            .map(d -> new DepartmentDto(
                d.getId(), d.getCode(), d.getName(), d.getCategoryTag(), d.getDescription(),
                d.getContactEmail(), d.getHelplineNumber(), d.isActive(),
                services.stream().filter(s -> d.getId().equals(s.getDepartmentId())).count(),
                apps.stream().filter(a -> d.getId().equals(a.getDepartmentId())).count(),
                cmps.stream().filter(c -> d.getId().equals(c.getDepartmentId())).count()
            )).toList();
    }

    @Transactional
    public DepartmentDto createDepartment(String adminEmail, DepartmentUpsertRequest req) {
        UserEntity admin = getUser(adminEmail);
        String code = req.code().trim().toUpperCase();
        if (deptRepo.findByCodeIgnoreCase(code).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "Department code already exists.");
        }
        DepartmentEntity d = new DepartmentEntity();
        d.setCode(code);
        d.setName(req.name().trim());
        d.setCategoryTag(req.categoryTag().trim());
        d.setDescription(req.description().trim());
        d.setContactEmail(req.contactEmail().trim().toLowerCase());
        d.setHelplineNumber(req.helplineNumber().trim());
        d.setActive(req.active() == null || req.active());
        d = deptRepo.save(d);
        final Long savedId = d.getId();
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "CREATE_DEPARTMENT", "DEPARTMENT", savedId, d.getName());
        return listDepartments(false).stream().filter(x -> x.id().equals(savedId)).findFirst().orElseThrow();
    }

    @Transactional
    public DepartmentDto updateDepartment(String adminEmail, Long id, DepartmentUpsertRequest req) {
        UserEntity admin = getUser(adminEmail);
        DepartmentEntity d = deptRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
        d.setCode(req.code().trim().toUpperCase());
        d.setName(req.name().trim());
        d.setCategoryTag(req.categoryTag().trim());
        d.setDescription(req.description().trim());
        d.setContactEmail(req.contactEmail().trim().toLowerCase());
        d.setHelplineNumber(req.helplineNumber().trim());
        if (req.active() != null) d.setActive(req.active());
        deptRepo.save(d);
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "UPDATE_DEPARTMENT", "DEPARTMENT", id, d.getName());
        return listDepartments(false).stream().filter(x -> x.id().equals(id)).findFirst().orElseThrow();
    }

    @Transactional
    public ServiceDto createService(String adminEmail, ServiceUpsertRequest req) {
        UserEntity admin = getUser(adminEmail);
        DepartmentEntity dept = deptRepo.findById(req.departmentId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
        ServiceEntity s = new ServiceEntity();
        s.setDepartmentId(dept.getId());
        String baseSlug = req.name().toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        String slug = baseSlug;
        int n = 2;
        while (serviceRepo.findBySlug(slug).isPresent()) {
            slug = baseSlug + "-" + n++;
        }
        s.setSlug(slug);
        applyServiceFields(s, req);
        s = serviceRepo.save(s);
        saveFormFields(s.getId(), req.formFields());
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "CREATE_SERVICE", "SERVICE", s.getId(), s.getName());
        return appWorkflow.toServiceDto(s, dept.getName());
    }

    @Transactional
    public ServiceDto updateService(String adminEmail, Long id, ServiceUpsertRequest req) {
        UserEntity admin = getUser(adminEmail);
        ServiceEntity s = serviceRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Service not found."));
        DepartmentEntity dept = deptRepo.findById(req.departmentId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
        s.setDepartmentId(dept.getId());
        applyServiceFields(s, req);
        s = serviceRepo.save(s);
        if (req.formFields() != null) {
            fieldRepo.deleteByServiceId(s.getId());
            saveFormFields(s.getId(), req.formFields());
        }
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "UPDATE_SERVICE", "SERVICE", s.getId(), s.getName());
        return appWorkflow.toServiceDto(s, dept.getName());
    }

    private void applyServiceFields(ServiceEntity s, ServiceUpsertRequest req) {
        s.setName(req.name().trim());
        s.setCategory(req.category().trim());
        s.setSummary(req.summary().trim());
        s.setDescription(req.description().trim());
        s.setEligibilityRequirements(req.eligibilityRequirements().trim());
        s.setRequiredDocuments(req.requiredDocuments().trim());
        s.setProcessingDays(req.processingDays());
        s.setProcessingInfo(req.processingInfo().trim());
        s.setFeeAmount(req.feeAmount());
        if (req.published() != null) s.setPublished(req.published());
        if (req.active() != null) s.setActive(req.active());
    }

    private void saveFormFields(Long serviceId, List<ServiceFieldInput> fields) {
        if (fields == null) return;
        int idx = 1;
        for (ServiceFieldInput f : fields) {
            ServiceFormFieldEntity e = new ServiceFormFieldEntity();
            e.setServiceId(serviceId);
            e.setFieldKey(f.fieldKey().trim());
            e.setFieldLabel(f.fieldLabel().trim());
            e.setFieldType(f.fieldType());
            e.setRequired(f.required());
            e.setPlaceholder(f.placeholder());
            e.setOptionsCsv(f.optionsCsv());
            e.setSortOrder(f.sortOrder() != null ? f.sortOrder() : idx);
            fieldRepo.save(e);
            idx++;
        }
    }

    public List<AnnouncementDto> listAnnouncements(boolean publicOnly) {
        Map<Long, String> depts = mapDeptNames();
        Instant now = Instant.now();
        var raw = publicOnly
            ? annRepo.findByPublishedTrueAndArchivedFalseOrderByImportantDescPublishDateDesc()
            : annRepo.findAllByOrderByCreatedAtDesc();
        return raw.stream()
            .filter(a -> !publicOnly || (a.getExpiryDate() == null || a.getExpiryDate().isAfter(now)))
            .map(a -> toAnnouncementDto(a, depts))
            .toList();
    }

    @Transactional
    public AnnouncementDto createAnnouncement(String adminEmail, AnnouncementRequest req) {
        UserEntity admin = getUser(adminEmail);
        AnnouncementEntity a = new AnnouncementEntity();
        a.setTitle(req.title().trim());
        a.setDescription(req.description().trim());
        a.setDepartmentId(req.departmentId());
        a.setPosterFileId(req.posterFileId());
        a.setImportant(req.important());
        a.setPublished(req.published() == null || req.published());
        a.setArchived(false);
        a.setPublishDate(Instant.now());
        a.setExpiryDate(req.expiryDate());
        a.setCreatedByUserId(admin.getId());
        a = annRepo.save(a);
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "PUBLISH_ANNOUNCEMENT", "ANNOUNCEMENT", a.getId(), a.getTitle());

        if (a.isPublished()) {
            for (UserEntity c : userRepo.findByRole_Name("CITIZEN")) {
                if (c.isActive()) {
                    notifAudit.notifyUser(c.getId(),
                        (a.isImportant() ? "[Important] " : "") + "Announcement: " + a.getTitle(),
                        a.getDescription(), "ANNOUNCEMENT", "ANNOUNCEMENT", a.getId(), null);
                }
            }
        }
        return toAnnouncementDto(a, mapDeptNames());
    }

    @Transactional
    public AnnouncementDto updateAnnouncement(String adminEmail, Long id, AnnouncementRequest req) {
        UserEntity admin = getUser(adminEmail);
        AnnouncementEntity a = annRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Announcement not found."));
        a.setTitle(req.title().trim());
        a.setDescription(req.description().trim());
        a.setDepartmentId(req.departmentId());
        if (req.posterFileId() != null) a.setPosterFileId(req.posterFileId());
        a.setImportant(req.important());
        if (req.published() != null) a.setPublished(req.published());
        a.setExpiryDate(req.expiryDate());
        annRepo.save(a);
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "UPDATE_ANNOUNCEMENT", "ANNOUNCEMENT", id, a.getTitle());
        return toAnnouncementDto(a, mapDeptNames());
    }

    @Transactional
    public AnnouncementDto toggleArchiveAnnouncement(String adminEmail, Long id) {
        UserEntity admin = getUser(adminEmail);
        AnnouncementEntity a = annRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Announcement not found."));
        a.setArchived(!a.isArchived());
        annRepo.save(a);
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), a.isArchived() ? "ARCHIVE_ANNOUNCEMENT" : "RESTORE_ANNOUNCEMENT",
            "ANNOUNCEMENT", id, a.getTitle());
        return toAnnouncementDto(a, mapDeptNames());
    }

    @Transactional
    public FeedbackDto submitFeedback(String citizenEmail, FeedbackCreateRequest req) {
        UserEntity citizen = getUser(citizenEmail);
        String ref;
        if ("APPLICATION".equals(req.entityType())) {
            ServiceApplicationEntity app = appRepo.findById(req.entityId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found."));
            if (!app.getCitizenId().equals(citizen.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You can only rate your own application.");
            }
            if (!"COMPLETED".equals(app.getStatus()) && !"APPROVED".equals(app.getStatus())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Feedback is allowed once the application is APPROVED or COMPLETED.");
            }
            ref = app.getReferenceNumber();
        } else {
            CivicComplaintEntity cmp = cmpRepo.findById(req.entityId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complaint not found."));
            if (!cmp.getCitizenId().equals(citizen.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "You can only rate your own complaint.");
            }
            if (!"RESOLVED".equals(cmp.getStatus()) && !"CLOSED".equals(cmp.getStatus())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Feedback is allowed once the complaint is RESOLVED or CLOSED.");
            }
            ref = cmp.getReferenceNumber();
        }

        if (fbRepo.findByCitizenIdAndEntityTypeAndEntityId(citizen.getId(), req.entityType(), req.entityId()).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "Feedback has already been submitted for " + ref + ".");
        }

        FeedbackEntity f = new FeedbackEntity();
        f.setCitizenId(citizen.getId());
        f.setEntityType(req.entityType());
        f.setEntityId(req.entityId());
        f.setReferenceNumber(ref);
        f.setRating(req.rating());
        f.setComment(req.comment() != null ? req.comment().trim() : null);
        f = fbRepo.save(f);

        notifAudit.notifyAdmins(
            "New Citizen Feedback: " + ref,
            citizen.getFullName() + " rated " + ref + " (" + req.rating() + "/5 stars).",
            "NEW_FEEDBACK",
            req.entityType(),
            req.entityId(),
            ref
        );
        return new FeedbackDto(f.getId(), f.getEntityType(), f.getEntityId(), f.getReferenceNumber(),
            citizen.getFullName(), f.getRating(), f.getComment(), f.getCreatedAt());
    }

    public List<FeedbackDto> listCitizenFeedback(String citizenEmail) {
        UserEntity citizen = getUser(citizenEmail);
        return fbRepo.findByCitizenIdOrderByCreatedAtDesc(citizen.getId()).stream()
            .map(f -> new FeedbackDto(f.getId(), f.getEntityType(), f.getEntityId(), f.getReferenceNumber(),
                citizen.getFullName(), f.getRating(), f.getComment(), f.getCreatedAt()))
            .toList();
    }

    public List<CitizenDirectoryDto> searchCitizens(String q) {
        List<ServiceApplicationEntity> apps = appRepo.findByDeletedFalseOrderBySubmittedAtDesc();
        List<CivicComplaintEntity> cmps = cmpRepo.findByDeletedFalseOrderByReportedAtDesc();
        String term = q == null ? "" : q.trim().toLowerCase();
        return userRepo.findByRole_NameOrderByCreatedAtDesc("CITIZEN").stream()
            .filter(u -> term.isEmpty()
                || u.getFullName().toLowerCase().contains(term)
                || u.getEmail().toLowerCase().contains(term)
                || u.getCity().toLowerCase().contains(term))
            .map(u -> new CitizenDirectoryDto(
                u.getId(), u.getFullName(), u.getEmail(), u.getMobileNumber(),
                u.getCity(), u.getStateName(), u.getPinCode(), u.isActive(),
                apps.stream().filter(a -> u.getId().equals(a.getCitizenId())).count(),
                cmps.stream().filter(c -> u.getId().equals(c.getCitizenId())).count(),
                u.getCreatedAt()
            )).toList();
    }

    @Transactional
    public CitizenDirectoryDto toggleCitizenActive(String adminEmail, Long citizenId) {
        UserEntity admin = getUser(adminEmail);
        UserEntity c = userRepo.findById(citizenId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Citizen not found."));
        if (!"CITIZEN".equals(c.getRole().getName())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot toggle admin account here.");
        }
        c.setActive(!c.isActive());
        userRepo.save(c);
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), c.isActive() ? "ACTIVATE_CITIZEN" : "DEACTIVATE_CITIZEN",
            "USER", citizenId, c.getEmail());
        return searchCitizens(c.getEmail()).stream().filter(x -> x.id().equals(citizenId)).findFirst().orElseThrow();
    }

    @Transactional
    public ContactMessageDto submitContact(ContactCreateRequest req) {
        ContactMessageEntity m = new ContactMessageEntity();
        m.setReferenceCode(String.format("HELP-2026-%04d", contactRepo.count() + 1));
        m.setName(req.name().trim());
        m.setEmail(req.email().trim().toLowerCase());
        m.setSubject(req.subject().trim());
        m.setMessage(req.message().trim());
        m.setStatus("NEW");
        m = contactRepo.save(m);
        notifAudit.notifyAdmins("Contact Inquiry: " + m.getReferenceCode(), m.getSubject(), "CONTACT_INQUIRY", "CONTACT", m.getId(), m.getReferenceCode());
        return new ContactMessageDto(m.getId(), m.getReferenceCode(), m.getName(), m.getEmail(), m.getSubject(),
            m.getMessage(), m.getStatus(), m.getAdminReply(), m.getCreatedAt());
    }

    public List<ContactMessageDto> listContactMessages() {
        return contactRepo.findAllByOrderByCreatedAtDesc().stream()
            .map(m -> new ContactMessageDto(m.getId(), m.getReferenceCode(), m.getName(), m.getEmail(),
                m.getSubject(), m.getMessage(), m.getStatus(), m.getAdminReply(), m.getCreatedAt()))
            .toList();
    }

    @Transactional
    public ContactMessageDto resolveContact(String adminEmail, Long id, String status, String reply) {
        UserEntity admin = getUser(adminEmail);
        ContactMessageEntity m = contactRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Message not found."));
        m.setStatus(status);
        if (reply != null) m.setAdminReply(reply.trim());
        m = contactRepo.save(m);
        notifAudit.logAdminAudit(admin.getId(), admin.getEmail(), "CONTACT_" + status, "CONTACT", id, m.getReferenceCode());
        return new ContactMessageDto(m.getId(), m.getReferenceCode(), m.getName(), m.getEmail(), m.getSubject(),
            m.getMessage(), m.getStatus(), m.getAdminReply(), m.getCreatedAt());
    }

    public PublicPortalStatsDto getPublicStats() {
        List<ServiceDto> services = appWorkflow.listServices(true, null, null, null);
        List<DepartmentDto> depts = listDepartments(true);
        List<ServiceApplicationEntity> apps = appRepo.findByDeletedFalseOrderBySubmittedAtDesc();
        List<CivicComplaintEntity> cmps = cmpRepo.findByDeletedFalseOrderByReportedAtDesc();
        long completedApps = apps.stream().filter(a -> "COMPLETED".equals(a.getStatus()) || "APPROVED".equals(a.getStatus())).count();
        long resolvedCmps = cmps.stream().filter(c -> "RESOLVED".equals(c.getStatus()) || "CLOSED".equals(c.getStatus())).count();
        long citizensCount = userRepo.findByRole_Name("CITIZEN").size();

        return new PublicPortalStatsDto(
            services.size(), depts.size(), apps.size(), completedApps, cmps.size(), resolvedCmps, citizensCount,
            services.stream().limit(6).toList(), depts, listAnnouncements(true), cmpWorkflow.listPublicMapComplaints()
        );
    }

    public AdminAnalyticsDto getAdminAnalytics() {
        Instant now = Instant.now();
        List<UserEntity> citizens = userRepo.findByRole_Name("CITIZEN");
        long newRegs = citizens.stream().filter(u -> u.getCreatedAt().isAfter(now.minus(30, ChronoUnit.DAYS))).count();
        List<ServiceApplicationEntity> apps = appRepo.findByDeletedFalseOrderBySubmittedAtDesc();
        List<CivicComplaintEntity> cmps = cmpRepo.findByDeletedFalseOrderByReportedAtDesc();

        long pendingApps = apps.stream().filter(a -> Set.of("SUBMITTED", "UNDER_REVIEW", "DOCUMENTS_REQUIRED").contains(a.getStatus())).count();
        long approvedApps = apps.stream().filter(a -> "APPROVED".equals(a.getStatus())).count();
        long rejectedApps = apps.stream().filter(a -> "REJECTED".equals(a.getStatus())).count();
        long completedApps = apps.stream().filter(a -> "COMPLETED".equals(a.getStatus())).count();
        long openCmps = cmps.stream().filter(c -> !"RESOLVED".equals(c.getStatus()) && !"CLOSED".equals(c.getStatus())).count();
        long resolvedCmps = cmps.stream().filter(c -> "RESOLVED".equals(c.getStatus()) || "CLOSED".equals(c.getStatus())).count();

        long overdueApps = apps.stream().filter(a -> a.getDueAt() != null && a.getDueAt().isBefore(now)
            && !Set.of("COMPLETED", "REJECTED", "CANCELLED").contains(a.getStatus())).count();
        long overdueCmps = cmps.stream().filter(c -> c.getDueAt() != null && c.getDueAt().isBefore(now)
            && !Set.of("RESOLVED", "CLOSED").contains(c.getStatus())).count();

        Map<YearMonth, long[]> monthlyMap = new TreeMap<>();
        for (int i = 5; i >= 0; i--) {
            monthlyMap.put(YearMonth.from(now.atZone(ZoneOffset.UTC)).minusMonths(i), new long[]{0, 0});
        }
        apps.forEach(a -> {
            YearMonth ym = YearMonth.from(a.getSubmittedAt().atZone(ZoneOffset.UTC));
            monthlyMap.computeIfAbsent(ym, k -> new long[]{0, 0})[0]++;
            if ("COMPLETED".equals(a.getStatus()) || "APPROVED".equals(a.getStatus())) monthlyMap.get(ym)[1]++;
        });
        List<Map<String, Object>> monthlyApps = monthlyMap.entrySet().stream()
            .map(e -> Map.<String, Object>of("month", e.getKey().toString(), "submitted", e.getValue()[0], "completed", e.getValue()[1]))
            .toList();

        Map<YearMonth, long[]> cmpMonthly = new TreeMap<>();
        for (int i = 5; i >= 0; i--) {
            cmpMonthly.put(YearMonth.from(now.atZone(ZoneOffset.UTC)).minusMonths(i), new long[]{0, 0});
        }
        cmps.forEach(c -> {
            YearMonth ym = YearMonth.from(c.getReportedAt().atZone(ZoneOffset.UTC));
            cmpMonthly.computeIfAbsent(ym, k -> new long[]{0, 0})[0]++;
            if ("RESOLVED".equals(c.getStatus()) || "CLOSED".equals(c.getStatus())) cmpMonthly.get(ym)[1]++;
        });
        List<Map<String, Object>> cmpTrends = cmpMonthly.entrySet().stream()
            .map(e -> Map.<String, Object>of("month", e.getKey().toString(), "reported", e.getValue()[0], "resolved", e.getValue()[1]))
            .toList();

        List<Map<String, Object>> appsByDept = deptRepo.findAllByOrderByNameAsc().stream()
            .map(d -> Map.<String, Object>of(
                "department", d.getName(),
                "count", apps.stream().filter(a -> d.getId().equals(a.getDepartmentId())).count()
            )).toList();

        Map<String, Long> cmpCatMap = new LinkedHashMap<>();
        cmps.forEach(c -> cmpCatMap.merge(c.getCategory(), 1L, Long::sum));
        List<Map<String, Object>> cmpCats = cmpCatMap.entrySet().stream()
            .map(e -> Map.<String, Object>of("category", e.getKey(), "count", e.getValue())).toList();

        List<Map<String, Object>> appStatusDist = List.of("SUBMITTED", "UNDER_REVIEW", "DOCUMENTS_REQUIRED", "APPROVED", "COMPLETED", "REJECTED", "CANCELLED")
            .stream().map(st -> Map.<String, Object>of(
                "status", st,
                "count", apps.stream().filter(a -> st.equals(a.getStatus())).count()
            )).toList();

        List<Map<String, Object>> serviceDemand = serviceRepo.findAllByOrderByNameAsc().stream()
            .map(s -> Map.<String, Object>of(
                "service", s.getName(),
                "applications", apps.stream().filter(a -> s.getId().equals(a.getServiceId())).count()
            )).toList();

        return new AdminAnalyticsDto(
            citizens.size(), newRegs, apps.size(), pendingApps, approvedApps, rejectedApps,
            completedApps, cmps.size(), openCmps, resolvedCmps, overdueApps + overdueCmps,
            monthlyApps, appsByDept, cmpCats, appStatusDist, cmpTrends, serviceDemand
        );
    }

    private AnnouncementDto toAnnouncementDto(AnnouncementEntity a, Map<Long, String> depts) {
        String posterUrl = a.getPosterFileId() != null ? "/api/v1/files/poster/" + a.getPosterFileId() : null;
        return new AnnouncementDto(
            a.getId(), a.getTitle(), a.getDescription(), a.getDepartmentId(),
            a.getDepartmentId() != null ? depts.get(a.getDepartmentId()) : "Citywide",
            posterUrl, a.isImportant(), a.isPublished(), a.isArchived(),
            a.getPublishDate(), a.getExpiryDate(), a.getCreatedAt()
        );
    }

    private Map<Long, String> mapDeptNames() {
        Map<Long, String> m = new HashMap<>();
        deptRepo.findAll().forEach(d -> m.put(d.getId(), d.getName()));
        return m;
    }

    private UserEntity getUser(String email) {
        return userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
