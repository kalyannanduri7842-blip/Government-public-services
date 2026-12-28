package com.civicconnect.service;

import com.civicconnect.dto.GovDtos.*;
import com.civicconnect.entity.GovEntities.*;
import com.civicconnect.repository.GovRepositories.*;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class NotificationAndAuditService {

    private final NotificationRepository notifRepo;
    private final UserRepository userRepo;
    private final AdminAuditLogRepository auditRepo;
    private final Map<Long, List<SseEmitter>> streams = new ConcurrentHashMap<>();

    public NotificationAndAuditService(
        NotificationRepository notifRepo,
        UserRepository userRepo,
        AdminAuditLogRepository auditRepo
    ) {
        this.notifRepo = notifRepo;
        this.userRepo = userRepo;
        this.auditRepo = auditRepo;
    }

    public SseEmitter subscribe(String email) {
        UserEntity user = getUser(email);
        SseEmitter emitter = new SseEmitter(0L);
        streams.computeIfAbsent(user.getId(), k -> new CopyOnWriteArrayList<>()).add(emitter);
        emitter.onCompletion(() -> remove(user.getId(), emitter));
        emitter.onTimeout(() -> remove(user.getId(), emitter));
        emitter.onError((e) -> remove(user.getId(), emitter));
        try {
            emitter.send(SseEmitter.event().name("connected").data("ok"));
        } catch (Exception ignored) {
            remove(user.getId(), emitter);
        }
        return emitter;
    }

    private void remove(Long uid, SseEmitter emitter) {
        var list = streams.get(uid);
        if (list != null) list.remove(emitter);
    }

    @Transactional
    public void notifyUser(Long recipientId, String title, String message, String type, String entityType, Long entityId, String ref) {
        NotificationEntity n = new NotificationEntity();
        n.setRecipientUserId(recipientId);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type);
        n.setEntityType(entityType);
        n.setEntityId(entityId);
        n.setReferenceNumber(ref);
        n.setRead(false);
        NotificationEntity saved = notifRepo.save(n);
        push(recipientId, toDto(saved));
    }

    @Transactional
    public void notifyAdmins(String title, String message, String type, String entityType, Long entityId, String ref) {
        for (UserEntity admin : userRepo.findByRole_Name("ADMIN")) {
            if (admin.isActive()) {
                notifyUser(admin.getId(), title, message, type, entityType, entityId, ref);
            }
        }
    }

    private void push(Long uid, NotificationDto dto) {
        var list = streams.get(uid);
        if (list == null) return;
        for (SseEmitter em : list) {
            try {
                em.send(SseEmitter.event().name("notification").data(dto));
            } catch (Exception e) {
                remove(uid, em);
            }
        }
    }

    public List<NotificationDto> listForUser(String email) {
        UserEntity u = getUser(email);
        return notifRepo.findByRecipientUserIdOrderByCreatedAtDesc(u.getId()).stream().map(this::toDto).toList();
    }

    public long unreadCount(String email) {
        UserEntity u = getUser(email);
        return notifRepo.countByRecipientUserIdAndReadFalse(u.getId());
    }

    @Transactional
    public NotificationDto markRead(String email, Long id) {
        UserEntity u = getUser(email);
        NotificationEntity n = notifRepo.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found."));
        if (!n.getRecipientUserId().equals(u.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cannot modify another user's notification.");
        }
        n.setRead(true);
        return toDto(notifRepo.save(n));
    }

    @Transactional
    public void markAllRead(String email) {
        UserEntity u = getUser(email);
        List<NotificationEntity> all = notifRepo.findByRecipientUserIdOrderByCreatedAtDesc(u.getId());
        all.forEach(n -> n.setRead(true));
        notifRepo.saveAll(all);
    }

    @Transactional
    public void logAdminAudit(Long actorId, String actorEmail, String action, String entityType, Long entityId, String details) {
        AdminAuditLogEntity a = new AdminAuditLogEntity();
        a.setActorUserId(actorId);
        a.setActorEmail(actorEmail);
        a.setAction(action);
        a.setEntityType(entityType);
        a.setEntityId(entityId);
        a.setDetails(details);
        auditRepo.save(a);
    }

    public List<AuditLogDto> listAuditLogs() {
        return auditRepo.findTop300ByOrderByCreatedAtDesc().stream()
            .map(a -> new AuditLogDto(a.getId(), a.getActorEmail(), a.getAction(), a.getEntityType(), a.getEntityId(), a.getDetails(), a.getCreatedAt()))
            .toList();
    }

    private NotificationDto toDto(NotificationEntity n) {
        return new NotificationDto(n.getId(), n.getTitle(), n.getMessage(), n.getType(),
            n.getEntityType(), n.getEntityId(), n.getReferenceNumber(), n.isRead(), n.getCreatedAt());
    }

    private UserEntity getUser(String email) {
        return userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
