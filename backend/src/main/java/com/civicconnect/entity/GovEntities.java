package com.civicconnect.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public class GovEntities {

    @Entity @Table(name = "roles")
    public static class RoleEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(nullable = false, unique = true, length = 40)
        private String name;
        @Column(nullable = false, length = 255)
        private String description;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    @Entity @Table(name = "uploaded_files")
    public static class UploadedFileEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "owner_user_id")
        private Long ownerUserId;
        @Column(nullable = false, length = 50)
        private String purpose;
        @Column(name = "original_filename", nullable = false, length = 255)
        private String originalFilename;
        @Column(name = "safe_storage_key", nullable = false, unique = true, length = 255)
        private String safeStorageKey;
        @Column(name = "content_type", nullable = false, length = 120)
        private String contentType;
        @Column(name = "size_bytes", nullable = false)
        private Long sizeBytes;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getOwnerUserId() { return ownerUserId; }
        public void setOwnerUserId(Long ownerUserId) { this.ownerUserId = ownerUserId; }
        public String getPurpose() { return purpose; }
        public void setPurpose(String purpose) { this.purpose = purpose; }
        public String getOriginalFilename() { return originalFilename; }
        public void setOriginalFilename(String originalFilename) { this.originalFilename = originalFilename; }
        public String getSafeStorageKey() { return safeStorageKey; }
        public void setSafeStorageKey(String safeStorageKey) { this.safeStorageKey = safeStorageKey; }
        public String getContentType() { return contentType; }
        public void setContentType(String contentType) { this.contentType = contentType; }
        public Long getSizeBytes() { return sizeBytes; }
        public void setSizeBytes(Long sizeBytes) { this.sizeBytes = sizeBytes; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "users")
    public static class UserEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @ManyToOne(fetch = FetchType.EAGER)
        @JoinColumn(name = "role_id", nullable = false)
        private RoleEntity role;
        @Column(name = "full_name", nullable = false, length = 120)
        private String fullName;
        @Column(nullable = false, unique = true, length = 160)
        private String email;
        @Column(name = "mobile_number", nullable = false, length = 30)
        private String mobileNumber;
        @Column(name = "date_of_birth")
        private LocalDate dateOfBirth;
        @Column(length = 30)
        private String gender;
        @Column(nullable = false, length = 255)
        private String address;
        @Column(nullable = false, length = 100)
        private String city;
        @Column(name = "state_name", nullable = false, length = 100)
        private String stateName;
        @Column(name = "pin_code", nullable = false, length = 12)
        private String pinCode;
        @Column(name = "password_hash", nullable = false, length = 255)
        private String passwordHash;
        @Column(name = "profile_photo_file_id")
        private Long profilePhotoFileId;
        @Column(name = "terms_accepted", nullable = false)
        private boolean termsAccepted = true;
        @Column(nullable = false)
        private boolean active = true;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public RoleEntity getRole() { return role; }
        public void setRole(RoleEntity role) { this.role = role; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getMobileNumber() { return mobileNumber; }
        public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
        public LocalDate getDateOfBirth() { return dateOfBirth; }
        public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getStateName() { return stateName; }
        public void setStateName(String stateName) { this.stateName = stateName; }
        public String getPinCode() { return pinCode; }
        public void setPinCode(String pinCode) { this.pinCode = pinCode; }
        public String getPasswordHash() { return passwordHash; }
        public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
        public Long getProfilePhotoFileId() { return profilePhotoFileId; }
        public void setProfilePhotoFileId(Long profilePhotoFileId) { this.profilePhotoFileId = profilePhotoFileId; }
        public boolean isTermsAccepted() { return termsAccepted; }
        public void setTermsAccepted(boolean termsAccepted) { this.termsAccepted = termsAccepted; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity @Table(name = "citizen_profiles")
    public static class CitizenProfileEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false, unique = true)
        private Long userId;
        @Column(name = "preferred_language", nullable = false, length = 30)
        private String preferredLanguage = "English";
        @Column(length = 120)
        private String occupation;
        @Column(name = "emergency_contact", length = 100)
        private String emergencyContact;
        @Column(name = "notifications_enabled", nullable = false)
        private boolean notificationsEnabled = true;
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getPreferredLanguage() { return preferredLanguage; }
        public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
        public String getOccupation() { return occupation; }
        public void setOccupation(String occupation) { this.occupation = occupation; }
        public String getEmergencyContact() { return emergencyContact; }
        public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }
        public boolean isNotificationsEnabled() { return notificationsEnabled; }
        public void setNotificationsEnabled(boolean notificationsEnabled) { this.notificationsEnabled = notificationsEnabled; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity @Table(name = "departments")
    public static class DepartmentEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(nullable = false, unique = true, length = 40)
        private String code;
        @Column(nullable = false, unique = true, length = 140)
        private String name;
        @Column(name = "category_tag", nullable = false, length = 80)
        private String categoryTag;
        @Column(nullable = false, length = 600)
        private String description;
        @Column(name = "contact_email", nullable = false, length = 160)
        private String contactEmail;
        @Column(name = "helpline_number", nullable = false, length = 40)
        private String helplineNumber;
        @Column(nullable = false)
        private boolean active = true;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCategoryTag() { return categoryTag; }
        public void setCategoryTag(String categoryTag) { this.categoryTag = categoryTag; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getContactEmail() { return contactEmail; }
        public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
        public String getHelplineNumber() { return helplineNumber; }
        public void setHelplineNumber(String helplineNumber) { this.helplineNumber = helplineNumber; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity @Table(name = "services")
    public static class ServiceEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "department_id", nullable = false)
        private Long departmentId;
        @Column(nullable = false, unique = true, length = 80)
        private String slug;
        @Column(nullable = false, length = 160)
        private String name;
        @Column(nullable = false, length = 80)
        private String category;
        @Column(nullable = false, length = 300)
        private String summary;
        @Column(nullable = false, columnDefinition = "TEXT")
        private String description;
        @Column(name = "eligibility_requirements", nullable = false, columnDefinition = "TEXT")
        private String eligibilityRequirements;
        @Column(name = "required_documents", nullable = false, length = 600)
        private String requiredDocuments;
        @Column(name = "processing_days", nullable = false)
        private Integer processingDays = 7;
        @Column(name = "processing_info", nullable = false, length = 400)
        private String processingInfo;
        @Column(name = "fee_amount", nullable = false, precision = 10, scale = 2)
        private BigDecimal feeAmount = BigDecimal.ZERO;
        @Column(nullable = false)
        private boolean published = true;
        @Column(nullable = false)
        private boolean active = true;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getSummary() { return summary; }
        public void setSummary(String summary) { this.summary = summary; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getEligibilityRequirements() { return eligibilityRequirements; }
        public void setEligibilityRequirements(String eligibilityRequirements) { this.eligibilityRequirements = eligibilityRequirements; }
        public String getRequiredDocuments() { return requiredDocuments; }
        public void setRequiredDocuments(String requiredDocuments) { this.requiredDocuments = requiredDocuments; }
        public Integer getProcessingDays() { return processingDays; }
        public void setProcessingDays(Integer processingDays) { this.processingDays = processingDays; }
        public String getProcessingInfo() { return processingInfo; }
        public void setProcessingInfo(String processingInfo) { this.processingInfo = processingInfo; }
        public BigDecimal getFeeAmount() { return feeAmount; }
        public void setFeeAmount(BigDecimal feeAmount) { this.feeAmount = feeAmount; }
        public boolean isPublished() { return published; }
        public void setPublished(boolean published) { this.published = published; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity @Table(name = "service_form_fields")
    public static class ServiceFormFieldEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "service_id", nullable = false)
        private Long serviceId;
        @Column(name = "field_key", nullable = false, length = 60)
        private String fieldKey;
        @Column(name = "field_label", nullable = false, length = 140)
        private String fieldLabel;
        @Column(name = "field_type", nullable = false, length = 30)
        private String fieldType = "TEXT";
        @Column(nullable = false)
        private boolean required = true;
        @Column(length = 200)
        private String placeholder;
        @Column(name = "options_csv", length = 500)
        private String optionsCsv;
        @Column(name = "sort_order", nullable = false)
        private Integer sortOrder = 0;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getServiceId() { return serviceId; }
        public void setServiceId(Long serviceId) { this.serviceId = serviceId; }
        public String getFieldKey() { return fieldKey; }
        public void setFieldKey(String fieldKey) { this.fieldKey = fieldKey; }
        public String getFieldLabel() { return fieldLabel; }
        public void setFieldLabel(String fieldLabel) { this.fieldLabel = fieldLabel; }
        public String getFieldType() { return fieldType; }
        public void setFieldType(String fieldType) { this.fieldType = fieldType; }
        public boolean isRequired() { return required; }
        public void setRequired(boolean required) { this.required = required; }
        public String getPlaceholder() { return placeholder; }
        public void setPlaceholder(String placeholder) { this.placeholder = placeholder; }
        public String getOptionsCsv() { return optionsCsv; }
        public void setOptionsCsv(String optionsCsv) { this.optionsCsv = optionsCsv; }
        public Integer getSortOrder() { return sortOrder; }
        public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    }

    @Entity @Table(name = "service_applications")
    public static class ServiceApplicationEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "reference_number", nullable = false, unique = true, length = 40)
        private String referenceNumber;
        @Column(name = "citizen_id", nullable = false)
        private Long citizenId;
        @Column(name = "service_id", nullable = false)
        private Long serviceId;
        @Column(name = "department_id", nullable = false)
        private Long departmentId;
        @Column(name = "form_data_json", nullable = false, columnDefinition = "TEXT")
        private String formDataJson;
        @Column(name = "citizen_notes", length = 600)
        private String citizenNotes;
        @Column(nullable = false, length = 35)
        private String status = "SUBMITTED";
        @Column(name = "admin_remarks", length = 600)
        private String adminRemarks;
        @Column(name = "submitted_at", nullable = false)
        private Instant submittedAt = Instant.now();
        @Column(name = "due_at")
        private Instant dueAt;
        @Column(name = "completed_at")
        private Instant completedAt;
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();
        @Column(nullable = false)
        private boolean deleted = false;

        @PreUpdate public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getReferenceNumber() { return referenceNumber; }
        public void setReferenceNumber(String referenceNumber) { this.referenceNumber = referenceNumber; }
        public Long getCitizenId() { return citizenId; }
        public void setCitizenId(Long citizenId) { this.citizenId = citizenId; }
        public Long getServiceId() { return serviceId; }
        public void setServiceId(Long serviceId) { this.serviceId = serviceId; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getFormDataJson() { return formDataJson; }
        public void setFormDataJson(String formDataJson) { this.formDataJson = formDataJson; }
        public String getCitizenNotes() { return citizenNotes; }
        public void setCitizenNotes(String citizenNotes) { this.citizenNotes = citizenNotes; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getAdminRemarks() { return adminRemarks; }
        public void setAdminRemarks(String adminRemarks) { this.adminRemarks = adminRemarks; }
        public Instant getSubmittedAt() { return submittedAt; }
        public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
        public Instant getDueAt() { return dueAt; }
        public void setDueAt(Instant dueAt) { this.dueAt = dueAt; }
        public Instant getCompletedAt() { return completedAt; }
        public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
        public boolean isDeleted() { return deleted; }
        public void setDeleted(boolean deleted) { this.deleted = deleted; }
    }

    @Entity @Table(name = "application_documents")
    public static class ApplicationDocumentEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "application_id", nullable = false)
        private Long applicationId;
        @Column(name = "file_id", nullable = false)
        private Long fileId;
        @Column(name = "document_label", nullable = false, length = 160)
        private String documentLabel;
        @Column(name = "uploaded_by_user_id", nullable = false)
        private Long uploadedByUserId;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getApplicationId() { return applicationId; }
        public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }
        public Long getFileId() { return fileId; }
        public void setFileId(Long fileId) { this.fileId = fileId; }
        public String getDocumentLabel() { return documentLabel; }
        public void setDocumentLabel(String documentLabel) { this.documentLabel = documentLabel; }
        public Long getUploadedByUserId() { return uploadedByUserId; }
        public void setUploadedByUserId(Long uploadedByUserId) { this.uploadedByUserId = uploadedByUserId; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "application_status_history")
    public static class ApplicationStatusHistoryEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "application_id", nullable = false)
        private Long applicationId;
        @Column(name = "previous_status", length = 35)
        private String previousStatus;
        @Column(name = "new_status", nullable = false, length = 35)
        private String newStatus;
        @Column(name = "changed_by_user_id", nullable = false)
        private Long changedByUserId;
        @Column(name = "public_remarks", length = 600)
        private String publicRemarks;
        @Column(name = "internal_notes", length = 600)
        private String internalNotes;
        @Column(name = "changed_at", nullable = false)
        private Instant changedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getApplicationId() { return applicationId; }
        public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }
        public String getPreviousStatus() { return previousStatus; }
        public void setPreviousStatus(String previousStatus) { this.previousStatus = previousStatus; }
        public String getNewStatus() { return newStatus; }
        public void setNewStatus(String newStatus) { this.newStatus = newStatus; }
        public Long getChangedByUserId() { return changedByUserId; }
        public void setChangedByUserId(Long changedByUserId) { this.changedByUserId = changedByUserId; }
        public String getPublicRemarks() { return publicRemarks; }
        public void setPublicRemarks(String publicRemarks) { this.publicRemarks = publicRemarks; }
        public String getInternalNotes() { return internalNotes; }
        public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }
        public Instant getChangedAt() { return changedAt; }
        public void setChangedAt(Instant changedAt) { this.changedAt = changedAt; }
    }

    @Entity @Table(name = "civic_complaints")
    public static class CivicComplaintEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "reference_number", nullable = false, unique = true, length = 40)
        private String referenceNumber;
        @Column(name = "citizen_id", nullable = false)
        private Long citizenId;
        @Column(nullable = false, length = 80)
        private String category;
        @Column(name = "department_id")
        private Long departmentId;
        @Column(name = "assigned_staff_name", length = 120)
        private String assignedStaffName;
        @Column(nullable = false, length = 180)
        private String title;
        @Column(nullable = false, columnDefinition = "TEXT")
        private String description;
        @Column(nullable = false, length = 255)
        private String address;
        @Column(nullable = false, length = 100)
        private String city;
        @Column(name = "pin_code", nullable = false, length = 12)
        private String pinCode;
        @Column(precision = 10, scale = 7)
        private BigDecimal latitude;
        @Column(precision = 10, scale = 7)
        private BigDecimal longitude;
        @Column(nullable = false, length = 20)
        private String priority = "MEDIUM";
        @Column(nullable = false, length = 30)
        private String status = "REPORTED";
        @Column(name = "public_remarks", length = 600)
        private String publicRemarks;
        @Column(name = "reported_at", nullable = false)
        private Instant reportedAt = Instant.now();
        @Column(name = "due_at")
        private Instant dueAt;
        @Column(name = "resolved_at")
        private Instant resolvedAt;
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();
        @Column(nullable = false)
        private boolean deleted = false;

        @PreUpdate public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getReferenceNumber() { return referenceNumber; }
        public void setReferenceNumber(String referenceNumber) { this.referenceNumber = referenceNumber; }
        public Long getCitizenId() { return citizenId; }
        public void setCitizenId(Long citizenId) { this.citizenId = citizenId; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getAssignedStaffName() { return assignedStaffName; }
        public void setAssignedStaffName(String assignedStaffName) { this.assignedStaffName = assignedStaffName; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getPinCode() { return pinCode; }
        public void setPinCode(String pinCode) { this.pinCode = pinCode; }
        public BigDecimal getLatitude() { return latitude; }
        public void setLatitude(BigDecimal latitude) { this.latitude = latitude; }
        public BigDecimal getLongitude() { return longitude; }
        public void setLongitude(BigDecimal longitude) { this.longitude = longitude; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getPublicRemarks() { return publicRemarks; }
        public void setPublicRemarks(String publicRemarks) { this.publicRemarks = publicRemarks; }
        public Instant getReportedAt() { return reportedAt; }
        public void setReportedAt(Instant reportedAt) { this.reportedAt = reportedAt; }
        public Instant getDueAt() { return dueAt; }
        public void setDueAt(Instant dueAt) { this.dueAt = dueAt; }
        public Instant getResolvedAt() { return resolvedAt; }
        public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
        public boolean isDeleted() { return deleted; }
        public void setDeleted(boolean deleted) { this.deleted = deleted; }
    }

    @Entity @Table(name = "complaint_images")
    public static class ComplaintImageEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "complaint_id", nullable = false)
        private Long complaintId;
        @Column(name = "file_id", nullable = false)
        private Long fileId;
        @Column(name = "image_type", nullable = false, length = 25)
        private String imageType = "REPORTED";
        @Column(length = 255)
        private String caption;
        @Column(name = "uploaded_by_user_id", nullable = false)
        private Long uploadedByUserId;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getComplaintId() { return complaintId; }
        public void setComplaintId(Long complaintId) { this.complaintId = complaintId; }
        public Long getFileId() { return fileId; }
        public void setFileId(Long fileId) { this.fileId = fileId; }
        public String getImageType() { return imageType; }
        public void setImageType(String imageType) { this.imageType = imageType; }
        public String getCaption() { return caption; }
        public void setCaption(String caption) { this.caption = caption; }
        public Long getUploadedByUserId() { return uploadedByUserId; }
        public void setUploadedByUserId(Long uploadedByUserId) { this.uploadedByUserId = uploadedByUserId; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "complaint_assignments")
    public static class ComplaintAssignmentEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "complaint_id", nullable = false)
        private Long complaintId;
        @Column(name = "department_id", nullable = false)
        private Long departmentId;
        @Column(name = "assigned_staff_name", nullable = false, length = 120)
        private String assignedStaffName;
        @Column(name = "assigned_by_user_id", nullable = false)
        private Long assignedByUserId;
        @Column(length = 500)
        private String notes;
        @Column(name = "assigned_at", nullable = false)
        private Instant assignedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getComplaintId() { return complaintId; }
        public void setComplaintId(Long complaintId) { this.complaintId = complaintId; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getAssignedStaffName() { return assignedStaffName; }
        public void setAssignedStaffName(String assignedStaffName) { this.assignedStaffName = assignedStaffName; }
        public Long getAssignedByUserId() { return assignedByUserId; }
        public void setAssignedByUserId(Long assignedByUserId) { this.assignedByUserId = assignedByUserId; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public Instant getAssignedAt() { return assignedAt; }
        public void setAssignedAt(Instant assignedAt) { this.assignedAt = assignedAt; }
    }

    @Entity @Table(name = "complaint_status_history")
    public static class ComplaintStatusHistoryEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "complaint_id", nullable = false)
        private Long complaintId;
        @Column(name = "previous_status", length = 30)
        private String previousStatus;
        @Column(name = "new_status", nullable = false, length = 30)
        private String newStatus;
        @Column(name = "changed_by_user_id", nullable = false)
        private Long changedByUserId;
        @Column(name = "public_remarks", length = 600)
        private String publicRemarks;
        @Column(name = "internal_notes", length = 600)
        private String internalNotes;
        @Column(name = "changed_at", nullable = false)
        private Instant changedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getComplaintId() { return complaintId; }
        public void setComplaintId(Long complaintId) { this.complaintId = complaintId; }
        public String getPreviousStatus() { return previousStatus; }
        public void setPreviousStatus(String previousStatus) { this.previousStatus = previousStatus; }
        public String getNewStatus() { return newStatus; }
        public void setNewStatus(String newStatus) { this.newStatus = newStatus; }
        public Long getChangedByUserId() { return changedByUserId; }
        public void setChangedByUserId(Long changedByUserId) { this.changedByUserId = changedByUserId; }
        public String getPublicRemarks() { return publicRemarks; }
        public void setPublicRemarks(String publicRemarks) { this.publicRemarks = publicRemarks; }
        public String getInternalNotes() { return internalNotes; }
        public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }
        public Instant getChangedAt() { return changedAt; }
        public void setChangedAt(Instant changedAt) { this.changedAt = changedAt; }
    }

    @Entity @Table(name = "announcements")
    public static class AnnouncementEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(nullable = false, length = 180)
        private String title;
        @Column(nullable = false, columnDefinition = "TEXT")
        private String description;
        @Column(name = "department_id")
        private Long departmentId;
        @Column(name = "poster_file_id")
        private Long posterFileId;
        @Column(nullable = false)
        private boolean important = false;
        @Column(nullable = false)
        private boolean published = true;
        @Column(nullable = false)
        private boolean archived = false;
        @Column(name = "publish_date", nullable = false)
        private Instant publishDate = Instant.now();
        @Column(name = "expiry_date")
        private Instant expiryDate;
        @Column(name = "created_by_user_id", nullable = false)
        private Long createdByUserId;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @PreUpdate public void preUpdate() { this.updatedAt = Instant.now(); }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public Long getPosterFileId() { return posterFileId; }
        public void setPosterFileId(Long posterFileId) { this.posterFileId = posterFileId; }
        public boolean isImportant() { return important; }
        public void setImportant(boolean important) { this.important = important; }
        public boolean isPublished() { return published; }
        public void setPublished(boolean published) { this.published = published; }
        public boolean isArchived() { return archived; }
        public void setArchived(boolean archived) { this.archived = archived; }
        public Instant getPublishDate() { return publishDate; }
        public void setPublishDate(Instant publishDate) { this.publishDate = publishDate; }
        public Instant getExpiryDate() { return expiryDate; }
        public void setExpiryDate(Instant expiryDate) { this.expiryDate = expiryDate; }
        public Long getCreatedByUserId() { return createdByUserId; }
        public void setCreatedByUserId(Long createdByUserId) { this.createdByUserId = createdByUserId; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity @Table(name = "notifications")
    public static class NotificationEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "recipient_user_id", nullable = false)
        private Long recipientUserId;
        @Column(nullable = false, length = 180)
        private String title;
        @Column(nullable = false, length = 600)
        private String message;
        @Column(nullable = false, length = 45)
        private String type;
        @Column(name = "entity_type", length = 30)
        private String entityType;
        @Column(name = "entity_id")
        private Long entityId;
        @Column(name = "reference_number", length = 40)
        private String referenceNumber;
        @Column(name = "is_read", nullable = false)
        private boolean read = false;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getRecipientUserId() { return recipientUserId; }
        public void setRecipientUserId(Long recipientUserId) { this.recipientUserId = recipientUserId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getEntityType() { return entityType; }
        public void setEntityType(String entityType) { this.entityType = entityType; }
        public Long getEntityId() { return entityId; }
        public void setEntityId(Long entityId) { this.entityId = entityId; }
        public String getReferenceNumber() { return referenceNumber; }
        public void setReferenceNumber(String referenceNumber) { this.referenceNumber = referenceNumber; }
        public boolean isRead() { return read; }
        public void setRead(boolean read) { this.read = read; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "feedback")
    public static class FeedbackEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "citizen_id", nullable = false)
        private Long citizenId;
        @Column(name = "entity_type", nullable = false, length = 25)
        private String entityType;
        @Column(name = "entity_id", nullable = false)
        private Long entityId;
        @Column(name = "reference_number", nullable = false, length = 40)
        private String referenceNumber;
        @Column(nullable = false)
        private Integer rating;
        @Column(length = 1000)
        private String comment;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getCitizenId() { return citizenId; }
        public void setCitizenId(Long citizenId) { this.citizenId = citizenId; }
        public String getEntityType() { return entityType; }
        public void setEntityType(String entityType) { this.entityType = entityType; }
        public Long getEntityId() { return entityId; }
        public void setEntityId(Long entityId) { this.entityId = entityId; }
        public String getReferenceNumber() { return referenceNumber; }
        public void setReferenceNumber(String referenceNumber) { this.referenceNumber = referenceNumber; }
        public Integer getRating() { return rating; }
        public void setRating(Integer rating) { this.rating = rating; }
        public String getComment() { return comment; }
        public void setComment(String comment) { this.comment = comment; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "contact_messages")
    public static class ContactMessageEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "reference_code", nullable = false, unique = true, length = 40)
        private String referenceCode;
        @Column(nullable = false, length = 120)
        private String name;
        @Column(nullable = false, length = 160)
        private String email;
        @Column(nullable = false, length = 200)
        private String subject;
        @Column(nullable = false, columnDefinition = "TEXT")
        private String message;
        @Column(nullable = false, length = 20)
        private String status = "NEW";
        @Column(name = "admin_reply", length = 600)
        private String adminReply;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getReferenceCode() { return referenceCode; }
        public void setReferenceCode(String referenceCode) { this.referenceCode = referenceCode; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getAdminReply() { return adminReply; }
        public void setAdminReply(String adminReply) { this.adminReply = adminReply; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "admin_audit_logs")
    public static class AdminAuditLogEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "actor_user_id")
        private Long actorUserId;
        @Column(name = "actor_email", nullable = false, length = 160)
        private String actorEmail;
        @Column(nullable = false, length = 80)
        private String action;
        @Column(name = "entity_type", nullable = false, length = 60)
        private String entityType;
        @Column(name = "entity_id")
        private Long entityId;
        @Column(length = 1000)
        private String details;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getActorUserId() { return actorUserId; }
        public void setActorUserId(Long actorUserId) { this.actorUserId = actorUserId; }
        public String getActorEmail() { return actorEmail; }
        public void setActorEmail(String actorEmail) { this.actorEmail = actorEmail; }
        public String getAction() { return action; }
        public void setAction(String action) { this.action = action; }
        public String getEntityType() { return entityType; }
        public void setEntityType(String entityType) { this.entityType = entityType; }
        public Long getEntityId() { return entityId; }
        public void setEntityId(Long entityId) { this.entityId = entityId; }
        public String getDetails() { return details; }
        public void setDetails(String details) { this.details = details; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "refresh_tokens")
    public static class RefreshTokenEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "token_hash", nullable = false, unique = true, length = 128)
        private String tokenHash;
        @Column(name = "expires_at", nullable = false)
        private Instant expiresAt;
        @Column(nullable = false)
        private boolean revoked = false;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getTokenHash() { return tokenHash; }
        public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
        public Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
        public boolean isRevoked() { return revoked; }
        public void setRevoked(boolean revoked) { this.revoked = revoked; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity @Table(name = "password_reset_tokens")
    public static class PasswordResetTokenEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "token_hash", nullable = false, unique = true, length = 128)
        private String tokenHash;
        @Column(name = "expires_at", nullable = false)
        private Instant expiresAt;
        @Column(nullable = false)
        private boolean used = false;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getTokenHash() { return tokenHash; }
        public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
        public Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
        public boolean isUsed() { return used; }
        public void setUsed(boolean used) { this.used = used; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }
}
