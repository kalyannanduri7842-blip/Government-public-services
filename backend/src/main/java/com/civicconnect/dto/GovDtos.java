package com.civicconnect.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class GovDtos {

    public record ApiEnvelope<T>(boolean success, String message, T data, Instant timestamp) {
        public static <T> ApiEnvelope<T> ok(String msg, T data) {
            return new ApiEnvelope<>(true, msg, data, Instant.now());
        }
        public static <T> ApiEnvelope<T> fail(String msg, T data) {
            return new ApiEnvelope<>(false, msg, data, Instant.now());
        }
    }

    public record CitizenRegisterRequest(
        @NotBlank @Size(min = 2, max = 120) String fullName,
        @NotBlank @Email @Size(max = 160) String email,
        @NotBlank @Pattern(regexp = "^[+0-9\\s-]{8,20}$") String mobileNumber,
        @NotNull LocalDate dateOfBirth,
        @Size(max = 30) String gender,
        @NotBlank @Size(min = 4, max = 255) String address,
        @NotBlank @Size(min = 2, max = 100) String city,
        @NotBlank @Size(min = 2, max = 100) String stateName,
        @NotBlank @Pattern(regexp = "^[0-9A-Za-z-]{4,12}$") String pinCode,
        @NotBlank @Size(min = 8, max = 100) String password,
        @NotBlank String confirmPassword,
        @AssertTrue(message = "You must accept the terms and privacy notice.") boolean termsAccepted
    ) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record RefreshRequest(@NotBlank String refreshToken) {}
    public record ForgotPasswordRequest(@NotBlank @Email String email) {}
    public record ResetPasswordRequest(
        @NotBlank String token,
        @NotBlank @Size(min = 8, max = 100) String newPassword,
        @NotBlank String confirmPassword
    ) {}

    public record UserDto(
        Long id, String fullName, String email, String mobileNumber, String role,
        LocalDate dateOfBirth, String gender, String address, String city, String stateName,
        String pinCode, String profilePhotoUrl, String preferredLanguage, String occupation,
        String emergencyContact, boolean notificationsEnabled, boolean active, Instant createdAt
    ) {}

    public record AuthResponse(String accessToken, String refreshToken, UserDto user) {}

    public record ProfileUpdateRequest(
        @NotBlank @Size(min = 2, max = 120) String fullName,
        @NotBlank @Pattern(regexp = "^[+0-9\\s-]{8,20}$") String mobileNumber,
        LocalDate dateOfBirth,
        @Size(max = 30) String gender,
        @NotBlank @Size(min = 4, max = 255) String address,
        @NotBlank @Size(min = 2, max = 100) String city,
        @NotBlank @Size(min = 2, max = 100) String stateName,
        @NotBlank @Pattern(regexp = "^[0-9A-Za-z-]{4,12}$") String pinCode,
        @Size(max = 30) String preferredLanguage,
        @Size(max = 120) String occupation,
        @Size(max = 100) String emergencyContact,
        Boolean notificationsEnabled
    ) {}

    public record DepartmentDto(
        Long id, String code, String name, String categoryTag, String description,
        String contactEmail, String helplineNumber, boolean active,
        long serviceCount, long applicationCount, long complaintCount
    ) {}

    public record DepartmentUpsertRequest(
        @NotBlank @Size(min = 2, max = 40) String code,
        @NotBlank @Size(min = 2, max = 140) String name,
        @NotBlank @Size(min = 2, max = 80) String categoryTag,
        @NotBlank @Size(min = 5, max = 600) String description,
        @NotBlank @Email String contactEmail,
        @NotBlank @Size(min = 5, max = 40) String helplineNumber,
        Boolean active
    ) {}

    public record ServiceFieldDto(
        Long id, String fieldKey, String fieldLabel, String fieldType,
        boolean required, String placeholder, String optionsCsv, Integer sortOrder
    ) {}

    public record ServiceFieldInput(
        @NotBlank String fieldKey,
        @NotBlank String fieldLabel,
        @NotBlank @Pattern(regexp = "TEXT|NUMBER|DATE|SELECT|TEXTAREA") String fieldType,
        boolean required,
        String placeholder,
        String optionsCsv,
        Integer sortOrder
    ) {}

    public record ServiceDto(
        Long id, Long departmentId, String departmentName, String slug, String name,
        String category, String summary, String description, String eligibilityRequirements,
        String requiredDocuments, Integer processingDays, String processingInfo,
        BigDecimal feeAmount, boolean published, boolean active, List<ServiceFieldDto> formFields
    ) {}

    public record ServiceUpsertRequest(
        @NotNull Long departmentId,
        @NotBlank @Size(min = 3, max = 160) String name,
        @NotBlank @Size(min = 2, max = 80) String category,
        @NotBlank @Size(min = 5, max = 300) String summary,
        @NotBlank @Size(min = 10, max = 4000) String description,
        @NotBlank @Size(min = 5, max = 2000) String eligibilityRequirements,
        @NotBlank @Size(min = 3, max = 600) String requiredDocuments,
        @NotNull @Min(1) @Max(180) Integer processingDays,
        @NotBlank @Size(min = 5, max = 400) String processingInfo,
        @NotNull @DecimalMin("0.00") BigDecimal feeAmount,
        Boolean published,
        Boolean active,
        List<ServiceFieldInput> formFields
    ) {}

    public record FileRefDto(Long id, String originalFilename, String contentType, Long sizeBytes, String downloadUrl, Instant createdAt) {}

    public record DocumentItemDto(Long id, Long fileId, String documentLabel, String originalFilename, String downloadUrl, Instant createdAt) {}

    public record StatusHistoryDto(
        Long id, String previousStatus, String newStatus, String changedByName,
        String changedByRole, String publicRemarks, String internalNotes, Instant changedAt
    ) {}

    public record ApplicationCreateRequest(
        @NotNull Long serviceId,
        @NotNull Map<String, Object> formData,
        @Size(max = 600) String citizenNotes,
        List<UploadedDocInput> documentFiles
    ) {}

    public record UploadedDocInput(@NotNull Long fileId, @NotBlank @Size(max = 160) String documentLabel) {}

    public record ApplicationDto(
        Long id, String referenceNumber, Long serviceId, String serviceName,
        Long departmentId, String departmentName, Long citizenId, String citizenName,
        String citizenEmail, String citizenMobile, Map<String, Object> formData,
        String citizenNotes, String status, String adminRemarks,
        Instant submittedAt, Instant dueAt, Instant completedAt, Instant updatedAt,
        List<DocumentItemDto> documents, List<StatusHistoryDto> statusHistory,
        FeedbackDto feedback
    ) {}

    public record AdminAppStatusRequest(
        @NotBlank @Pattern(regexp = "UNDER_REVIEW|DOCUMENTS_REQUIRED|APPROVED|REJECTED|COMPLETED|CANCELLED") String status,
        @Size(max = 600) String publicRemarks,
        @Size(max = 600) String internalNotes
    ) {}

    public record ComplaintCreateRequest(
        @NotBlank @Size(min = 2, max = 80) String category,
        @NotBlank @Size(min = 5, max = 180) String title,
        @NotBlank @Size(min = 10, max = 4000) String description,
        @NotBlank @Size(min = 3, max = 255) String address,
        @NotBlank @Size(min = 2, max = 100) String city,
        @NotBlank @Pattern(regexp = "^[0-9A-Za-z-]{4,12}$") String pinCode,
        @DecimalMin("-90.0") @DecimalMax("90.0") BigDecimal latitude,
        @DecimalMin("-180.0") @DecimalMax("180.0") BigDecimal longitude,
        @NotBlank @Pattern(regexp = "LOW|MEDIUM|HIGH|CRITICAL") String priority,
        List<Long> photoFileIds
    ) {}

    public record ComplaintImgDto(Long id, Long fileId, String imageType, String originalFilename, String downloadUrl, String caption, Instant createdAt) {}

    public record ComplaintDto(
        Long id, String referenceNumber, String category, Long departmentId, String departmentName,
        String assignedStaffName, String title, String description, String address, String city,
        String pinCode, BigDecimal latitude, BigDecimal longitude, String priority, String status,
        String publicRemarks, String citizenName, String citizenEmail, String citizenMobile,
        Instant reportedAt, Instant dueAt, Instant resolvedAt, Instant updatedAt,
        List<ComplaintImgDto> images, List<StatusHistoryDto> statusHistory, FeedbackDto feedback
    ) {}

    public record PublicMapComplaintDto(
        Long id, String referenceNumber, String category, String title, String city,
        BigDecimal latitude, BigDecimal longitude, String priority, String status,
        String departmentName, Instant reportedAt, Instant updatedAt
    ) {}

    public record AdminComplaintAssignRequest(
        @NotNull Long departmentId,
        @NotBlank @Size(min = 2, max = 120) String assignedStaffName,
        @Size(max = 500) String publicRemarks,
        @Size(max = 500) String internalNotes
    ) {}

    public record AdminComplaintStatusRequest(
        @NotBlank @Pattern(regexp = "ACKNOWLEDGED|ASSIGNED|IN_PROGRESS|RESOLVED|CLOSED|REOPENED") String status,
        Long departmentId,
        @Size(max = 120) String assignedStaffName,
        @Size(max = 600) String publicRemarks,
        @Size(max = 600) String internalNotes
    ) {}

    public record PublicTrackResultDto(
        String referenceNumber, String kind, String titleOrService, String departmentName,
        String status, String latestRemark, Instant submittedAt, Instant updatedAt,
        List<StatusHistoryDto> timeline
    ) {}

    public record AnnouncementRequest(
        @NotBlank @Size(min = 3, max = 180) String title,
        @NotBlank @Size(min = 10, max = 4000) String description,
        Long departmentId,
        Long posterFileId,
        boolean important,
        Boolean published,
        Instant expiryDate
    ) {}

    public record AnnouncementDto(
        Long id, String title, String description, Long departmentId, String departmentName,
        String posterUrl, boolean important, boolean published, boolean archived,
        Instant publishDate, Instant expiryDate, Instant createdAt
    ) {}

    public record NotificationDto(
        Long id, String title, String message, String type, String entityType,
        Long entityId, String referenceNumber, boolean read, Instant createdAt
    ) {}

    public record FeedbackCreateRequest(
        @NotBlank @Pattern(regexp = "APPLICATION|COMPLAINT") String entityType,
        @NotNull Long entityId,
        @NotNull @Min(1) @Max(5) Integer rating,
        @Size(max = 1000) String comment
    ) {}

    public record FeedbackDto(
        Long id, String entityType, Long entityId, String referenceNumber,
        String citizenName, Integer rating, String comment, Instant createdAt
    ) {}

    public record ContactCreateRequest(
        @NotBlank @Size(min = 2, max = 120) String name,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 3, max = 200) String subject,
        @NotBlank @Size(min = 10, max = 3000) String message
    ) {}

    public record ContactMessageDto(
        Long id, String referenceCode, String name, String email, String subject,
        String message, String status, String adminReply, Instant createdAt
    ) {}

    public record PublicPortalStatsDto(
        long totalServices, long totalDepartments, long totalApplications, long completedApplications,
        long totalComplaints, long resolvedComplaints, long totalCitizens,
        List<ServiceDto> popularServices, List<DepartmentDto> departments,
        List<AnnouncementDto> announcements, List<PublicMapComplaintDto> mapComplaints
    ) {}

    public record CitizenDirectoryDto(
        Long id, String fullName, String email, String mobileNumber, String city, String stateName,
        String pinCode, boolean active, long applicationCount, long complaintCount, Instant createdAt
    ) {}

    public record AdminAnalyticsDto(
        long totalCitizens, long newRegistrations30d, long totalApplications,
        long pendingApplications, long approvedApplications, long rejectedApplications,
        long completedApplications, long totalComplaints, long openComplaints,
        long resolvedComplaints, long overdueRequests,
        List<Map<String, Object>> monthlyApplications,
        List<Map<String, Object>> applicationsByDepartment,
        List<Map<String, Object>> complaintCategories,
        List<Map<String, Object>> applicationStatusDist,
        List<Map<String, Object>> complaintResolutionTrends,
        List<Map<String, Object>> serviceDemand
    ) {}

    public record AuditLogDto(
        Long id, String actorEmail, String action, String entityType, Long entityId, String details, Instant createdAt
    ) {}
}
