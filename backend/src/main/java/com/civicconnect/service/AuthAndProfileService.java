package com.civicconnect.service;

import com.civicconnect.dto.GovDtos.*;
import com.civicconnect.entity.GovEntities.*;
import com.civicconnect.repository.GovRepositories.*;
import com.civicconnect.security.GlobalExceptionHandler.ApiException;
import com.civicconnect.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
public class AuthAndProfileService {

    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final CitizenProfileRepository profileRepo;
    private final RefreshTokenRepository refreshRepo;
    private final PasswordResetTokenRepository resetRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final FileStorageService fileStorage;
    private final NotificationAndAuditService notifAudit;

    public AuthAndProfileService(
        UserRepository userRepo,
        RoleRepository roleRepo,
        CitizenProfileRepository profileRepo,
        RefreshTokenRepository refreshRepo,
        PasswordResetTokenRepository resetRepo,
        PasswordEncoder encoder,
        JwtService jwtService,
        FileStorageService fileStorage,
        NotificationAndAuditService notifAudit
    ) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.profileRepo = profileRepo;
        this.refreshRepo = refreshRepo;
        this.resetRepo = resetRepo;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.fileStorage = fileStorage;
        this.notifAudit = notifAudit;
    }

    @Transactional
    public AuthResponse registerCitizen(CitizenRegisterRequest req, MultipartFile photo) {
        if (!req.password().equals(req.confirmPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password and Confirm Password do not match.");
        }
        String normEmail = req.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(normEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        RoleEntity citizenRole = roleRepo.findByName("CITIZEN")
            .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "CITIZEN role not seeded."));

        UserEntity u = new UserEntity();
        u.setRole(citizenRole);
        u.setFullName(req.fullName().trim());
        u.setEmail(normEmail);
        u.setMobileNumber(req.mobileNumber().trim());
        u.setDateOfBirth(req.dateOfBirth());
        u.setGender(req.gender());
        u.setAddress(req.address().trim());
        u.setCity(req.city().trim());
        u.setStateName(req.stateName().trim());
        u.setPinCode(req.pinCode().trim());
        u.setPasswordHash(encoder.encode(req.password()));
        u.setTermsAccepted(true);
        u.setActive(true);
        u = userRepo.save(u);

        if (photo != null && !photo.isEmpty()) {
            UploadedFileEntity uf = fileStorage.storeFile(photo, u.getId(), "PROFILE_PHOTO", false);
            u.setProfilePhotoFileId(uf.getId());
            u = userRepo.save(u);
        }

        CitizenProfileEntity cp = new CitizenProfileEntity();
        cp.setUserId(u.getId());
        cp.setPreferredLanguage("English");
        cp.setNotificationsEnabled(true);
        profileRepo.save(cp);

        notifAudit.notifyAdmins(
            "New Citizen Registration",
            u.getFullName() + " (" + u.getCity() + ") joined CivicConnect.",
            "NEW_CITIZEN",
            "USER",
            u.getId(),
            null
        );

        return issueTokens(u);
    }

    @Transactional
    public AuthResponse loginCitizen(LoginRequest req) {
        UserEntity u = authenticate(req);
        if (!"CITIZEN".equals(u.getRole().getName())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Government Admin accounts must sign in through the Admin Login portal.");
        }
        return issueTokens(u);
    }

    @Transactional
    public AuthResponse loginAdmin(LoginRequest req) {
        UserEntity u = authenticate(req);
        if (!"ADMIN".equals(u.getRole().getName())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied: Government Administrator privileges are required.");
        }
        notifAudit.logAdminAudit(u.getId(), u.getEmail(), "ADMIN_LOGIN", "USER", u.getId(), "Admin portal sign in");
        return issueTokens(u);
    }

    private UserEntity authenticate(LoginRequest req) {
        UserEntity u = userRepo.findByEmailIgnoreCase(req.email().trim().toLowerCase())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!u.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account has been deactivated by an administrator.");
        }
        if (!encoder.matches(req.password(), u.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        return u;
    }

    @Transactional
    public AuthResponse refresh(RefreshRequest req) {
        String hash = jwtService.sha256Hex(req.refreshToken());
        RefreshTokenEntity rt = refreshRepo.findByTokenHash(hash)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token."));
        if (rt.isRevoked() || rt.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token expired or revoked.");
        }
        rt.setRevoked(true);
        refreshRepo.save(rt);
        UserEntity u = userRepo.findById(rt.getUserId())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
        return issueTokens(u);
    }

    @Transactional
    public void logout(String email) {
        userRepo.findByEmailIgnoreCase(email).ifPresent(u -> {
            var active = refreshRepo.findByUserIdAndRevokedFalse(u.getId());
            active.forEach(t -> t.setRevoked(true));
            refreshRepo.saveAll(active);
        });
    }

    @Transactional
    public String requestPasswordReset(ForgotPasswordRequest req) {
        var opt = userRepo.findByEmailIgnoreCase(req.email().trim().toLowerCase());
        if (opt.isEmpty()) {
            return "If an account exists for this email, reset instructions have been prepared.";
        }
        String raw = UUID.randomUUID().toString();
        PasswordResetTokenEntity prt = new PasswordResetTokenEntity();
        prt.setUserId(opt.get().getId());
        prt.setTokenHash(jwtService.sha256Hex(raw));
        prt.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
        prt.setUsed(false);
        resetRepo.save(prt);
        return raw;
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        if (!req.newPassword().equals(req.confirmPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Passwords do not match.");
        }
        String hash = jwtService.sha256Hex(req.token().trim());
        PasswordResetTokenEntity prt = resetRepo.findByTokenHash(hash)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid reset token."));
        if (prt.isUsed() || prt.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Reset token is expired or already used.");
        }
        UserEntity u = userRepo.findById(prt.getUserId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        u.setPasswordHash(encoder.encode(req.newPassword()));
        userRepo.save(u);
        prt.setUsed(true);
        resetRepo.save(prt);
    }

    public UserDto getProfile(String email) {
        return toUserDto(getUser(email));
    }

    @Transactional
    public UserDto updateProfile(String email, ProfileUpdateRequest req) {
        UserEntity u = getUser(email);
        u.setFullName(req.fullName().trim());
        u.setMobileNumber(req.mobileNumber().trim());
        if (req.dateOfBirth() != null) u.setDateOfBirth(req.dateOfBirth());
        u.setGender(req.gender());
        u.setAddress(req.address().trim());
        u.setCity(req.city().trim());
        u.setStateName(req.stateName().trim());
        u.setPinCode(req.pinCode().trim());
        final UserEntity savedUser = userRepo.save(u);

        CitizenProfileEntity cp = profileRepo.findByUserId(savedUser.getId()).orElseGet(() -> {
            CitizenProfileEntity c = new CitizenProfileEntity();
            c.setUserId(savedUser.getId());
            return c;
        });
        if (req.preferredLanguage() != null) cp.setPreferredLanguage(req.preferredLanguage());
        cp.setOccupation(req.occupation());
        cp.setEmergencyContact(req.emergencyContact());
        if (req.notificationsEnabled() != null) cp.setNotificationsEnabled(req.notificationsEnabled());
        profileRepo.save(cp);
        return toUserDto(savedUser);
    }

    @Transactional
    public UserDto uploadProfilePhoto(String email, MultipartFile file) {
        UserEntity u = getUser(email);
        UploadedFileEntity uf = fileStorage.storeFile(file, u.getId(), "PROFILE_PHOTO", false);
        u.setProfilePhotoFileId(uf.getId());
        return toUserDto(userRepo.save(u));
    }

    @Transactional
    public UserDto removeProfilePhoto(String email) {
        UserEntity u = getUser(email);
        u.setProfilePhotoFileId(null);
        return toUserDto(userRepo.save(u));
    }

    public UserDto toUserDto(UserEntity u) {
        CitizenProfileEntity cp = profileRepo.findByUserId(u.getId()).orElse(null);
        String photoUrl = u.getProfilePhotoFileId() != null ? "/api/v1/files/" + u.getProfilePhotoFileId() : null;
        return new UserDto(
            u.getId(), u.getFullName(), u.getEmail(), u.getMobileNumber(), u.getRole().getName(),
            u.getDateOfBirth(), u.getGender(), u.getAddress(), u.getCity(), u.getStateName(),
            u.getPinCode(), photoUrl,
            cp != null ? cp.getPreferredLanguage() : "English",
            cp != null ? cp.getOccupation() : null,
            cp != null ? cp.getEmergencyContact() : null,
            cp == null || cp.isNotificationsEnabled(),
            u.isActive(),
            u.getCreatedAt()
        );
    }

    private AuthResponse issueTokens(UserEntity u) {
        String access = jwtService.generateAccessToken(u.getId(), u.getEmail(), u.getRole().getName());
        String rawRefresh = UUID.randomUUID() + "-" + UUID.randomUUID();
        RefreshTokenEntity rt = new RefreshTokenEntity();
        rt.setUserId(u.getId());
        rt.setTokenHash(jwtService.sha256Hex(rawRefresh));
        rt.setExpiresAt(Instant.now().plusMillis(jwtService.getRefreshTtlMs()));
        refreshRepo.save(rt);
        return new AuthResponse(access, rawRefresh, toUserDto(u));
    }

    private UserEntity getUser(String email) {
        return userRepo.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
    }
}
