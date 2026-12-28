package com.civicconnect;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CivicConnectGovIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper mapper;

    private byte[] testPng() throws Exception {
        BufferedImage img = new BufferedImage(24, 24, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        ImageIO.write(img, "png", bos);
        return bos.toByteArray();
    }

    private byte[] testPdf() {
        return "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n".getBytes(StandardCharsets.UTF_8);
    }

    private String token(MvcResult r) throws Exception {
        return mapper.readTree(r.getResponse().getContentAsString()).path("data").path("accessToken").asText();
    }

    @Test
    void publicPortalAndPrivacyChecks() throws Exception {
        MvcResult stats = mockMvc.perform(get("/api/v1/public/stats"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalServices").value(9))
            .andExpect(jsonPath("$.data.totalDepartments").value(6))
            .andReturn();
        String json = stats.getResponse().getContentAsString();
        assertThat(json).doesNotContain("citizen@civicconnect.demo");
        assertThat(json).doesNotContain("+91 98451");
    }

    @Test
    void endToEndCitizenApplicationMissingDocsAndComplaintWorkflow() throws Exception {
        String email = "citizen.e2e." + System.currentTimeMillis() + "@example.com";
        MvcResult reg = mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.ofEntries(
                    Map.entry("fullName", "Siddharth Nair"),
                    Map.entry("email", email),
                    Map.entry("mobileNumber", "+91 99887 76655"),
                    Map.entry("dateOfBirth", "1996-03-11"),
                    Map.entry("gender", "Male"),
                    Map.entry("address", "45, MG Road Civic Block"),
                    Map.entry("city", "Bengaluru"),
                    Map.entry("stateName", "Karnataka"),
                    Map.entry("pinCode", "560001"),
                    Map.entry("password", "CitizenTest@123"),
                    Map.entry("confirmPassword", "CitizenTest@123"),
                    Map.entry("termsAccepted", true)
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.user.role").value("CITIZEN"))
            .andReturn();
        String citizenJwt = token(reg);

        // Update citizen profile + upload profile photo
        MockMultipartFile avatar = new MockMultipartFile("file", "avatar.png", "image/png", testPng());
        mockMvc.perform(multipart("/api/v1/citizen/profile/photo").file(avatar)
                .header("Authorization", "Bearer " + citizenJwt))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.profilePhotoUrl").isNotEmpty());

        // Upload PDF supporting document & submit Residence Certificate request (id=3)
        MockMultipartFile docPdf = new MockMultipartFile("file", "lease.pdf", "application/pdf", testPdf());
        MvcResult docUp = mockMvc.perform(multipart("/api/v1/citizen/files/document").file(docPdf)
                .header("Authorization", "Bearer " + citizenJwt))
            .andExpect(status().isCreated())
            .andReturn();
        long docFileId = mapper.readTree(docUp.getResponse().getContentAsString()).path("data").path("id").asLong();

        MvcResult appRes = mockMvc.perform(post("/api/v1/citizen/applications")
                .header("Authorization", "Bearer " + citizenJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "serviceId", 3,
                    "formData", Map.of("yearsAtAddress", "3", "wardNumber", "Ward 62", "purpose", "Education"),
                    "citizenNotes", "Need residence verification template",
                    "documentFiles", List.of(Map.of("fileId", docFileId, "documentLabel", "Lease PDF"))
                ))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.status").value("SUBMITTED"))
            .andReturn();
        JsonNode appNode = mapper.readTree(appRes.getResponse().getContentAsString()).path("data");
        long appId = appNode.path("id").asLong();
        String appRef = appNode.path("referenceNumber").asText();

        // Unauthorized other citizen cannot download docFileId
        mockMvc.perform(get("/api/v1/files/" + docFileId)).andExpect(status().isUnauthorized());
        MvcResult seededLogin = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("email", "citizen@civicconnect.demo", "password", "CitizenGov@2026"))))
            .andExpect(status().isOk()).andReturn();
        String otherCitizenJwt = token(seededLogin);
        mockMvc.perform(get("/api/v1/files/" + docFileId).header("Authorization", "Bearer " + otherCitizenJwt))
            .andExpect(status().isForbidden());

        // Admin sign in
        MvcResult adminLogin = mockMvc.perform(post("/api/v1/auth/admin/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("email", "admin@civicconnect.demo", "password", "AdminGov@2026"))))
            .andExpect(status().isOk()).andReturn();
        String adminJwt = token(adminLogin);

        // Citizen blocked from admin endpoint
        mockMvc.perform(get("/api/v1/admin/analytics").header("Authorization", "Bearer " + citizenJwt))
            .andExpect(status().isForbidden());

        // Admin requests additional documents
        mockMvc.perform(patch("/api/v1/admin/applications/" + appId + "/status")
                .header("Authorization", "Bearer " + adminJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of(
                    "status", "DOCUMENTS_REQUIRED",
                    "publicRemarks", "Please attach photo ID along with lease.",
                    "internalNotes", "Missing front ID"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("DOCUMENTS_REQUIRED"));

        // Citizen uploads requested document -> auto returns to UNDER_REVIEW
        MockMultipartFile idImg = new MockMultipartFile("file", "id.png", "image/png", testPng());
        MvcResult idUp = mockMvc.perform(multipart("/api/v1/citizen/files/document").file(idImg)
                .header("Authorization", "Bearer " + citizenJwt))
            .andExpect(status().isCreated()).andReturn();
        long idFileId = mapper.readTree(idUp.getResponse().getContentAsString()).path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/citizen/applications/" + appId + "/documents")
                .header("Authorization", "Bearer " + citizenJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("fileId", idFileId, "documentLabel", "Citizen Photo ID"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("UNDER_REVIEW"));

        // Admin approves & completes
        mockMvc.perform(patch("/api/v1/admin/applications/" + appId + "/status")
                .header("Authorization", "Bearer " + adminJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("status", "APPROVED", "publicRemarks", "Approved"))))
            .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/admin/applications/" + appId + "/status")
                .header("Authorization", "Bearer " + adminJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("status", "COMPLETED", "publicRemarks", "Issued"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        // Public track check
        mockMvc.perform(get("/api/v1/public/track/" + appRef))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        // Citizen submits complaint + image + map coords -> admin assigns & resolves -> citizen rates once
        MockMultipartFile cmpImg = new MockMultipartFile("files", "pothole.png", "image/png", testPng());
        MvcResult cmpUp = mockMvc.perform(multipart("/api/v1/citizen/files/complaint-photos").file(cmpImg)
                .header("Authorization", "Bearer " + citizenJwt))
            .andExpect(status().isCreated()).andReturn();
        long cmpImgId = mapper.readTree(cmpUp.getResponse().getContentAsString()).path("data").get(0).path("id").asLong();

        MvcResult cmpRes = mockMvc.perform(post("/api/v1/citizen/complaints")
                .header("Authorization", "Bearer " + citizenJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.ofEntries(
                    Map.entry("category", "Potholes"),
                    Map.entry("title", "Junction pothole hazard"),
                    Map.entry("description", "Wide asphalt crater blocking turning lane."),
                    Map.entry("address", "MG Road Cross"),
                    Map.entry("city", "Bengaluru"),
                    Map.entry("pinCode", "560001"),
                    Map.entry("latitude", 12.9756),
                    Map.entry("longitude", 77.6012),
                    Map.entry("priority", "HIGH"),
                    Map.entry("photoFileIds", List.of(cmpImgId))
                ))))
            .andExpect(status().isCreated()).andReturn();
        long cmpId = mapper.readTree(cmpRes.getResponse().getContentAsString()).path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/admin/complaints/" + cmpId + "/assign")
                .header("Authorization", "Bearer " + adminJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("departmentId", 5, "assignedStaffName", "A. Patil"))))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("ASSIGNED"));

        mockMvc.perform(patch("/api/v1/admin/complaints/" + cmpId + "/status")
                .header("Authorization", "Bearer " + adminJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("status", "IN_PROGRESS", "publicRemarks", "Crew dispatched"))))
            .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/admin/complaints/" + cmpId + "/status")
                .header("Authorization", "Bearer " + adminJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("status", "RESOLVED", "publicRemarks", "Repaired"))))
            .andExpect(status().isOk());

        // Feedback & duplicate feedback check
        mockMvc.perform(post("/api/v1/citizen/feedback")
                .header("Authorization", "Bearer " + citizenJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("entityType", "COMPLAINT", "entityId", cmpId, "rating", 5, "comment", "Prompt fix"))))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/citizen/feedback")
                .header("Authorization", "Bearer " + citizenJwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("entityType", "COMPLAINT", "entityId", cmpId, "rating", 4))))
            .andExpect(status().isConflict());

        // Citizen notifications check
        MvcResult notifs = mockMvc.perform(get("/api/v1/notifications").header("Authorization", "Bearer " + citizenJwt))
            .andExpect(status().isOk()).andReturn();
        assertThat(notifs.getResponse().getContentAsString()).contains("Service Completed");
    }
}
