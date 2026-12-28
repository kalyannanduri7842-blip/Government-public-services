package com.civicconnect.repository;

import com.civicconnect.entity.GovEntities.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface GovRepositories {

    interface RoleRepository extends JpaRepository<RoleEntity, Long> {
        Optional<RoleEntity> findByName(String name);
    }

    interface UploadedFileRepository extends JpaRepository<UploadedFileEntity, Long> {
        Optional<UploadedFileEntity> findBySafeStorageKey(String safeStorageKey);
    }

    interface UserRepository extends JpaRepository<UserEntity, Long> {
        Optional<UserEntity> findByEmailIgnoreCase(String email);
        boolean existsByEmailIgnoreCase(String email);
        List<UserEntity> findByRole_NameOrderByCreatedAtDesc(String roleName);
        List<UserEntity> findByRole_Name(String roleName);
    }

    interface CitizenProfileRepository extends JpaRepository<CitizenProfileEntity, Long> {
        Optional<CitizenProfileEntity> findByUserId(Long userId);
    }

    interface DepartmentRepository extends JpaRepository<DepartmentEntity, Long> {
        Optional<DepartmentEntity> findByCodeIgnoreCase(String code);
        List<DepartmentEntity> findAllByOrderByNameAsc();
    }

    interface ServiceRepository extends JpaRepository<ServiceEntity, Long> {
        Optional<ServiceEntity> findBySlug(String slug);
        List<ServiceEntity> findAllByOrderByNameAsc();
        List<ServiceEntity> findByPublishedTrueAndActiveTrueOrderByNameAsc();
    }

    interface ServiceFormFieldRepository extends JpaRepository<ServiceFormFieldEntity, Long> {
        List<ServiceFormFieldEntity> findByServiceIdOrderBySortOrderAscIdAsc(Long serviceId);
        void deleteByServiceId(Long serviceId);
    }

    interface ServiceApplicationRepository extends JpaRepository<ServiceApplicationEntity, Long>, JpaSpecificationExecutor<ServiceApplicationEntity> {
        Optional<ServiceApplicationEntity> findByReferenceNumberIgnoreCase(String referenceNumber);
        List<ServiceApplicationEntity> findByCitizenIdAndDeletedFalseOrderBySubmittedAtDesc(Long citizenId);
        List<ServiceApplicationEntity> findByDeletedFalseOrderBySubmittedAtDesc();
        long countByCitizenIdAndSubmittedAtAfter(Long citizenId, Instant after);
    }

    interface ApplicationDocumentRepository extends JpaRepository<ApplicationDocumentEntity, Long> {
        List<ApplicationDocumentEntity> findByApplicationIdOrderByCreatedAtAsc(Long applicationId);
    }

    interface ApplicationStatusHistoryRepository extends JpaRepository<ApplicationStatusHistoryEntity, Long> {
        List<ApplicationStatusHistoryEntity> findByApplicationIdOrderByChangedAtAscIdAsc(Long applicationId);
    }

    interface CivicComplaintRepository extends JpaRepository<CivicComplaintEntity, Long>, JpaSpecificationExecutor<CivicComplaintEntity> {
        Optional<CivicComplaintEntity> findByReferenceNumberIgnoreCase(String referenceNumber);
        List<CivicComplaintEntity> findByCitizenIdAndDeletedFalseOrderByReportedAtDesc(Long citizenId);
        List<CivicComplaintEntity> findByDeletedFalseOrderByReportedAtDesc();
        long countByCitizenIdAndReportedAtAfter(Long citizenId, Instant after);
    }

    interface ComplaintImageRepository extends JpaRepository<ComplaintImageEntity, Long> {
        List<ComplaintImageEntity> findByComplaintIdOrderByCreatedAtAsc(Long complaintId);
    }

    interface ComplaintAssignmentRepository extends JpaRepository<ComplaintAssignmentEntity, Long> {
        List<ComplaintAssignmentEntity> findByComplaintIdOrderByAssignedAtDesc(Long complaintId);
    }

    interface ComplaintStatusHistoryRepository extends JpaRepository<ComplaintStatusHistoryEntity, Long> {
        List<ComplaintStatusHistoryEntity> findByComplaintIdOrderByChangedAtAscIdAsc(Long complaintId);
    }

    interface AnnouncementRepository extends JpaRepository<AnnouncementEntity, Long> {
        List<AnnouncementEntity> findByPublishedTrueAndArchivedFalseOrderByImportantDescPublishDateDesc();
        List<AnnouncementEntity> findAllByOrderByCreatedAtDesc();
    }

    interface NotificationRepository extends JpaRepository<NotificationEntity, Long> {
        List<NotificationEntity> findByRecipientUserIdOrderByCreatedAtDesc(Long recipientUserId);
        long countByRecipientUserIdAndReadFalse(Long recipientUserId);
    }

    interface FeedbackRepository extends JpaRepository<FeedbackEntity, Long> {
        Optional<FeedbackEntity> findByCitizenIdAndEntityTypeAndEntityId(Long citizenId, String entityType, Long entityId);
        List<FeedbackEntity> findByCitizenIdOrderByCreatedAtDesc(Long citizenId);
        List<FeedbackEntity> findAllByOrderByCreatedAtDesc();
    }

    interface ContactMessageRepository extends JpaRepository<ContactMessageEntity, Long> {
        List<ContactMessageEntity> findAllByOrderByCreatedAtDesc();
    }

    interface AdminAuditLogRepository extends JpaRepository<AdminAuditLogEntity, Long> {
        List<AdminAuditLogEntity> findTop300ByOrderByCreatedAtDesc();
    }

    interface RefreshTokenRepository extends JpaRepository<RefreshTokenEntity, Long> {
        Optional<RefreshTokenEntity> findByTokenHash(String tokenHash);
        List<RefreshTokenEntity> findByUserIdAndRevokedFalse(Long userId);
    }

    interface PasswordResetTokenRepository extends JpaRepository<PasswordResetTokenEntity, Long> {
        Optional<PasswordResetTokenEntity> findByTokenHash(String tokenHash);
    }
}
