package com.civicconnect.seed;

import com.civicconnect.dto.GovDtos.*;
import com.civicconnect.entity.GovEntities.*;
import com.civicconnect.repository.GovRepositories.*;
import com.civicconnect.service.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
public class GovDataSeeder implements CommandLineRunner {

    private static final String DEV_ADMIN_PWD = "AdminGov@2026";
    private static final String DEV_CITIZEN_PWD = "CitizenGov@2026";

    private final RoleRepository roleRepo;
    private final UserRepository userRepo;
    private final CitizenProfileRepository cpRepo;
    private final ServiceRepository svcRepo;
    private final DepartmentRepository deptRepo;
    private final ServiceApplicationRepository appRepo;
    private final UploadedFileRepository fileRepo;
    private final ServiceApplicationWorkflowService appWorkflow;
    private final CivicComplaintWorkflowService cmpWorkflow;
    private final GovAdminOpsService opsService;
    private final PasswordEncoder encoder;
    private final Environment env;
    private final Path storageRoot;
    private final String adminEmail;
    private final String adminPassword;
    private final boolean resetAdmin;

    public GovDataSeeder(
        RoleRepository roleRepo,
        UserRepository userRepo,
        CitizenProfileRepository cpRepo,
        ServiceRepository svcRepo,
        DepartmentRepository deptRepo,
        ServiceApplicationRepository appRepo,
        UploadedFileRepository fileRepo,
        ServiceApplicationWorkflowService appWorkflow,
        CivicComplaintWorkflowService cmpWorkflow,
        GovAdminOpsService opsService,
        PasswordEncoder encoder,
        Environment env,
        @Value("${civicconnect.storage-root:./storage}") String storageRoot,
        @Value("${civicconnect.admin.email:admin@civicconnect.demo}") String adminEmail,
        @Value("${civicconnect.admin.password:}") String adminPassword,
        @Value("${civicconnect.admin.reset-on-startup:false}") boolean resetAdmin
    ) {
        this.roleRepo = roleRepo;
        this.userRepo = userRepo;
        this.cpRepo = cpRepo;
        this.svcRepo = svcRepo;
        this.deptRepo = deptRepo;
        this.appRepo = appRepo;
        this.fileRepo = fileRepo;
        this.appWorkflow = appWorkflow;
        this.cmpWorkflow = cmpWorkflow;
        this.opsService = opsService;
        this.encoder = encoder;
        this.env = env;
        this.storageRoot = Paths.get(storageRoot).toAbsolutePath().normalize();
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.resetAdmin = resetAdmin;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        RoleEntity citizenRole = roleRepo.findByName("CITIZEN").orElseThrow();
        RoleEntity adminRole = roleRepo.findByName("ADMIN").orElseThrow();

        UserEntity admin = ensureAdmin(adminRole);
        if (appRepo.count() > 0 || admin == null) {
            return;
        }

        UserEntity citizen = userRepo.findByEmailIgnoreCase("citizen@civicconnect.demo").orElseGet(() -> {
            UserEntity c = new UserEntity();
            c.setRole(citizenRole);
            c.setFullName("Meera Krishnan");
            c.setEmail("citizen@civicconnect.demo");
            c.setMobileNumber("+91 98451 66778");
            c.setDateOfBirth(LocalDate.of(1994, 5, 14));
            c.setGender("Female");
            c.setAddress("24, 12th Main Road, HAL 2nd Stage");
            c.setCity("Bengaluru");
            c.setStateName("Karnataka");
            c.setPinCode("560038");
            c.setPasswordHash(encoder.encode(DEV_CITIZEN_PWD));
            c.setTermsAccepted(true);
            c.setActive(true);
            return userRepo.save(c);
        });

        if (cpRepo.findByUserId(citizen.getId()).isEmpty()) {
            CitizenProfileEntity cp = new CitizenProfileEntity();
            cp.setUserId(citizen.getId());
            cp.setPreferredLanguage("English");
            cp.setOccupation("Civic Volunteer & Architect");
            cp.setNotificationsEnabled(true);
            cpRepo.save(cp);
        }

        Long docId = createSamplePdf(citizen.getId(), "Sample_Residence_Proof.pdf");
        Long photo1 = createSampleImg(citizen.getId(), "Pothole Near Bus Bay", new Color(49, 91, 67));
        Long photo2 = createSampleImg(citizen.getId(), "Water Leak Valve #18", new Color(2, 132, 199));

        ServiceEntity svcRes = svcRepo.findBySlug("residence-certificate-request").orElseThrow();
        ServiceEntity svcWater = svcRepo.findBySlug("water-connection-request").orElseThrow();

        var a1 = appWorkflow.submitApplication(citizen.getEmail(), new ApplicationCreateRequest(
            svcRes.getId(),
            Map.of("yearsAtAddress", "5", "wardNumber", "Ward 80 Indiranagar", "purpose", "Education"),
            "Attaching electricity utility bill for verification.",
            List.of(new UploadedDocInput(docId, "Utility Bill PDF"))
        ));
        appWorkflow.adminUpdateStatus(admin.getEmail(), a1.id(), new AdminAppStatusRequest(
            "APPROVED", "Residence verified from utility document.", "Revenue check passed"
        ));
        appWorkflow.adminUpdateStatus(admin.getEmail(), a1.id(), new AdminAppStatusRequest(
            "COMPLETED", "Demo residence certificate template marked completed.", null
        ));

        var a2 = appWorkflow.submitApplication(citizen.getEmail(), new ApplicationCreateRequest(
            svcWater.getId(),
            Map.of("propertyId", "PID-BLR-8024", "connectionType", "Domestic Single Tap"),
            "Requesting new household pipeline inspection.",
            List.of(new UploadedDocInput(docId, "Property Assessment Copy"))
        ));
        appWorkflow.adminUpdateStatus(admin.getEmail(), a2.id(), new AdminAppStatusRequest(
            "UNDER_REVIEW", "Forwarded to Water Supply engineer desk.", null
        ));

        Long deptRoads = deptRepo.findByCodeIgnoreCase("ROADS").orElseThrow().getId();
        Long deptWater = deptRepo.findByCodeIgnoreCase("WATER").orElseThrow().getId();

        var c1 = cmpWorkflow.createComplaint(citizen.getEmail(), new ComplaintCreateRequest(
            "Potholes", "Severe pothole near 12th Main Metro Exit",
            "Large asphalt depression causing traffic slowdowns during evening commute.",
            "12th Main Road, Indiranagar", "Bengaluru", "560038",
            new BigDecimal("12.9718910"), new BigDecimal("77.6411540"),
            "HIGH", List.of(photo1)
        ));
        cmpWorkflow.adminAssignComplaint(admin.getEmail(), c1.id(), new AdminComplaintAssignRequest(
            deptRoads, "R. Deshmukh (Junior Engineer)", "Assigned to ward road maintenance crew.", "Crew R-12"
        ));
        cmpWorkflow.adminUpdateStatus(admin.getEmail(), c1.id(), new AdminComplaintStatusRequest(
            "IN_PROGRESS", null, null, "Patching crew arrived with cold-mix tarmac.", null
        ));

        var c2 = cmpWorkflow.createComplaint(citizen.getEmail(), new ComplaintCreateRequest(
            "Water leakage", "Clean water valve seepage flooding junction",
            "Valve box leaking steadily along the east pedestrian walkway.",
            "80 Feet Road, Koramangala", "Bengaluru", "560034",
            new BigDecimal("12.9352240"), new BigDecimal("77.6244810"),
            "CRITICAL", List.of(photo2)
        ));
        cmpWorkflow.adminAssignComplaint(admin.getEmail(), c2.id(), new AdminComplaintAssignRequest(
            deptWater, "S. Kulkarni (Water Supervisor)", "Dispatched valve sealing squad.", null
        ));
        cmpWorkflow.adminUpdateStatus(admin.getEmail(), c2.id(), new AdminComplaintStatusRequest(
            "RESOLVED", null, null, "Valve gasket replaced and pressure verified normal.", null
        ));

        opsService.createAnnouncement(admin.getEmail(), new AnnouncementRequest(
            "CivicConnect Digital Portal Demonstration Window Open",
            "All service workflows on this CivicConnect instance operate in local demonstration mode. Track any APP- or CMP- reference live.",
            deptRoads, null, true, true, null
        ));
        opsService.createAnnouncement(admin.getEmail(), new AnnouncementRequest(
            "Pre-Monsoon Drainage Desilting & Streetlight Audit",
            "Roads and Sanitation crews are clearing stormwater culverts and inspecting LED poles across wards.",
            deptRoads, null, false, true, null
        ));
    }

    private UserEntity ensureAdmin(RoleEntity adminRole) {
        String normEmail = adminEmail.trim().toLowerCase();
        boolean isDev = env.getActiveProfiles().length == 0
            || Arrays.stream(env.getActiveProfiles()).anyMatch(p ->
                "dev".equalsIgnoreCase(p) || "default".equalsIgnoreCase(p) || "test".equalsIgnoreCase(p) || "local".equalsIgnoreCase(p));
        String resolvedPwd = (adminPassword != null && !adminPassword.isBlank())
            ? adminPassword
            : (isDev ? DEV_ADMIN_PWD : null);

        var existing = userRepo.findByEmailIgnoreCase(normEmail);
        if (existing.isPresent()) {
            UserEntity u = existing.get();
            u.setRole(adminRole);
            u.setActive(true);
            if (resetAdmin && resolvedPwd != null) {
                u.setPasswordHash(encoder.encode(resolvedPwd));
            }
            return userRepo.save(u);
        }
        if (resolvedPwd == null) return null;

        UserEntity admin = new UserEntity();
        admin.setRole(adminRole);
        admin.setFullName("Raghavendra Rao (Portal Admin)");
        admin.setEmail(normEmail);
        admin.setMobileNumber("+91 80 2233 8800");
        admin.setDateOfBirth(LocalDate.of(1985, 8, 20));
        admin.setGender("Male");
        admin.setAddress("Civic Administrative Block, Vidhana Veedhi");
        admin.setCity("Bengaluru");
        admin.setStateName("Karnataka");
        admin.setPinCode("560001");
        admin.setPasswordHash(encoder.encode(resolvedPwd));
        admin.setTermsAccepted(true);
        admin.setActive(true);
        return userRepo.save(admin);
    }

    private Long createSamplePdf(Long ownerId, String filename) throws Exception {
        byte[] bytes = "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n".getBytes(StandardCharsets.UTF_8);
        String key = "applications/" + UUID.randomUUID() + ".pdf";
        Path p = storageRoot.resolve(key).normalize();
        Files.createDirectories(p.getParent());
        Files.write(p, bytes);

        UploadedFileEntity uf = new UploadedFileEntity();
        uf.setOwnerUserId(ownerId);
        uf.setPurpose("APPLICATION_DOC");
        uf.setOriginalFilename(filename);
        uf.setSafeStorageKey(key);
        uf.setContentType("application/pdf");
        uf.setSizeBytes((long) bytes.length);
        return fileRepo.save(uf).getId();
    }

    private Long createSampleImg(Long ownerId, String label, Color color) throws Exception {
        BufferedImage img = new BufferedImage(560, 320, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setColor(new Color(248, 248, 242));
        g.fillRect(0, 0, 560, 320);
        g.setColor(color);
        g.fillRoundRect(20, 20, 520, 280, 20, 20);
        g.setColor(Color.WHITE);
        g.setFont(new Font("SansSerif", Font.BOLD, 22));
        g.drawString("CivicConnect Demo Field Photo", 48, 130);
        g.setFont(new Font("SansSerif", Font.PLAIN, 17));
        g.drawString(label, 48, 170);
        g.dispose();

        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        ImageIO.write(img, "png", bos);
        byte[] bytes = bos.toByteArray();
        String key = "complaints/" + UUID.randomUUID() + ".png";
        Path p = storageRoot.resolve(key).normalize();
        Files.createDirectories(p.getParent());
        Files.write(p, bytes);

        UploadedFileEntity uf = new UploadedFileEntity();
        uf.setOwnerUserId(ownerId);
        uf.setPurpose("COMPLAINT_IMG");
        uf.setOriginalFilename(label.toLowerCase().replaceAll("[^a-z0-9]+", "-") + ".png");
        uf.setSafeStorageKey(key);
        uf.setContentType("image/png");
        uf.setSizeBytes((long) bytes.length);
        return fileRepo.save(uf).getId();
    }
}
