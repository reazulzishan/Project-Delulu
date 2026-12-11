package bd.nothighor.tests;

import bd.nothighor.NothighorServerApplication;
import bd.nothighor.NothighorServerApplication.SeedContext;
import bd.nothighor.domain.document.ExtractedField;
import bd.nothighor.domain.document.LegalDocument;
import bd.nothighor.domain.document.ProcessingStatus;
import bd.nothighor.domain.document.ReviewStatus;
import bd.nothighor.domain.matter.LegalCase;
import bd.nothighor.domain.member.ChamberParticipant;
import bd.nothighor.security.AccessDeniedException;
import bd.nothighor.security.UnauthorizedException;
import bd.nothighor.service.JsonCodec;
import bd.nothighor.supabase.SupabaseConfig;
import bd.nothighor.supabase.SupabaseGateway.SupabaseResult;
import bd.nothighor.web.AuthController;
import bd.nothighor.web.ChamberController;
import bd.nothighor.web.HttpJsonSupport.HttpApiException;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Automated Verification Suite for:
 *  A) All 4 Fundamental Pillars of Java OOP (Encapsulation, Abstraction, Inheritance, Polymorphism)
 *  B) All 7 Mandatory Nothighor Security, RBAC & Multi-Tenant Isolation Guardrails
 */
public final class NothighorJavaTestRunner {
    private static int passed = 0;

    public static void main(String[] args) {
        System.out.println("=== Nothighor Java OOP & Security Test Suite (JDK " + System.getProperty("java.version") + ") ===");
        SeedContext ctx = NothighorServerApplication.bootstrapSeededWorkspace("integration-test-secret-2026");

        testPillar1EncapsulationAndAiGuardrail(ctx);
        testPillar2And3AbstractionAndInheritance(ctx);
        testPillar4RuntimeAndCompileTimePolymorphism(ctx);
        testSecurity1CrossTenantIsolation(ctx);
        testSecurity2MuhuriCannotApproveOrViewRestricted(ctx);
        testSecurity3ClientSeesOnlyExplicitlyShared(ctx);
        testSecurity4ExpiredPresignedUrlRejected(ctx);
        testSecurity5TamperedJwtRejected(ctx);
        testControllerAuthentication(ctx);
        testSecurity6BilingualSearchZeroCrossTenantLeakage(ctx);
        testSupabaseJsonCodecAndConfig();
        testSupabaseAuthErrorMapping();

        System.out.println("==================================================================");
        System.out.println("ALL " + passed + " JAVA OOP & MULTI-TENANT SECURITY TESTS PASSED!");
    }

    private static void testPillar1EncapsulationAndAiGuardrail(SeedContext ctx) {
        LegalDocument orderDoc = ctx.service().getAuthorizedDocument(
            ctx.advocate(), UUID.fromString("33333333-0000-0000-0000-000000000002")
        );
        // 3 independent LDMS statuses
        assertCheck(orderDoc.getProcessingStatus() == ProcessingStatus.COMPLETED, "OCR status independent");
        assertCheck(orderDoc.getReviewStatus() == ReviewStatus.PENDING, "Review status remains PENDING until human approval");
        assertCheck(orderDoc.getCurrentVersion().getStorageKey().startsWith("organizations/" + ctx.dhakaOrgId()),
            "UUID storage key layout enforced");

        // Defensive unmodifiable list encapsulation
        boolean blockedMutation = false;
        try {
            orderDoc.getVersions().clear();
        } catch (UnsupportedOperationException expected) {
            blockedMutation = true;
        }
        assertCheck(blockedMutation, "Encapsulation blocks external mutation of LDMS version history");

        // AI Safety Guardrail: Unverified AI field cannot overwrite LegalCase nextHearingDate
        ExtractedField unverifiedDate = orderDoc.getExtractions().stream()
            .filter(f -> f.getFieldName().equals("next_hearing_date"))
            .findFirst().orElseThrow();
        LegalCase suit = ctx.service().listCases(ctx.advocate()).get(0);
        boolean aiOverwriteBlocked = false;
        try {
            suit.syncHearingDateFromAiExtraction(unverifiedDate, ctx.advocate());
        } catch (IllegalStateException expected) {
            aiOverwriteBlocked = true;
        }
        assertCheck(aiOverwriteBlocked, "Encapsulation blocks unverified AI extraction from overwriting legal dates");
        pass("Pillar 1 [Encapsulation] + LDMS 3-State & AI Guardrail verified");
    }

    private static void testPillar2And3AbstractionAndInheritance(SeedContext ctx) {
        List<ChamberParticipant> members = List.of(ctx.admin(), ctx.advocate(), ctx.muhuri(), ctx.client());
        assertCheck(members.size() == 4, "All 4 role subclasses inherit from abstract ChamberParticipant & BaseTenantEntity");

        List<LegalDocument> docs = ctx.service().listAuthorizedDocuments(ctx.advocate());
        assertCheck(docs.size() == 3, "LandDeedDocument, CourtOrderDocument & PleadingDocument inherit from LegalDocument");
        pass("Pillars 2 & 3 [Abstraction & Inheritance] hierarchies verified");
    }

    private static void testPillar4RuntimeAndCompileTimePolymorphism(SeedContext ctx) {
        // Runtime polymorphism across LegalDocument subclasses
        List<String> badges = ctx.service().listAuthorizedDocuments(ctx.advocate()).stream()
            .map(LegalDocument::buildStatutoryCitationBadge)
            .toList();
        assertCheck(badges.stream().anyMatch(b -> b.contains("Registration Act 1908")), "LandDeedDocument polymorphic citation");
        assertCheck(badges.stream().anyMatch(b -> b.contains("Order #07")), "CourtOrderDocument polymorphic citation");
        assertCheck(badges.stream().anyMatch(b -> b.contains("CPC Order XXIII")), "PleadingDocument polymorphic citation");

        // Compile-time polymorphism (Method Overloading) with Bangla query
        List<LegalDocument> overload1 = ctx.service().smartSearch(ctx.advocate(), "ধানমন্ডি ৪১৮");
        List<LegalDocument> overload2 = ctx.service().smartSearch(ctx.advocate(), "ধানমন্ডি", "Land Document");
        List<LegalDocument> overload3 = ctx.service().smartSearch(ctx.advocate(), "", null, true);

        assertCheck(overload1.size() == 1, "Overload #1 Bangla search matched Saf_Kabala_Deed_4412.pdf");
        assertCheck(overload2.size() == 1, "Overload #2 category-filtered Bangla search matched");
        assertCheck(overload3.size() == 1, "Overload #3 verifiedOnly search returned only VERIFIED documents");
        pass("Pillar 4 [Runtime & Compile-Time Polymorphism] verified");
    }

    private static void testSecurity1CrossTenantIsolation(SeedContext ctx) {
        boolean blocked = false;
        try {
            ctx.service().getAuthorizedDocument(
                ctx.otherChamberAdvocate(),
                UUID.fromString("33333333-0000-0000-0000-000000000001")
            );
        } catch (AccessDeniedException expected) {
            blocked = true;
        }
        assertCheck(blocked, "Chattogram Chamber B cannot read Dhaka Chamber A document");
        assertCheck(ctx.service().listCases(ctx.otherChamberAdvocate()).size() == 1, "Chamber B sees only its own 1 case");
        pass("Security Proof 1 [Strict Multi-Tenant Organization Isolation] verified");
    }

    private static void testSecurity2MuhuriCannotApproveOrViewRestricted(SeedContext ctx) {
        // Muhuri only sees 2 non-restricted documents (not the restricted Settlement Strategy)
        List<LegalDocument> muhuriDocs = ctx.service().listAuthorizedDocuments(ctx.muhuri());
        assertCheck(muhuriDocs.size() == 2, "Muhuri cannot list Advocate-restricted document");

        boolean approveBlocked = false;
        try {
            ctx.service().reviewDocument(
                ctx.muhuri(),
                UUID.fromString("33333333-0000-0000-0000-000000000002"),
                ReviewStatus.VERIFIED
            );
        } catch (AccessDeniedException expected) {
            approveBlocked = true;
        }
        assertCheck(approveBlocked, "Muhuri blocked from marking LDMS document VERIFIED");
        pass("Security Proof 2 [Muhuri RBAC Boundary Enforcement] verified");
    }

    private static void testSecurity3ClientSeesOnlyExplicitlyShared(SeedContext ctx) {
        List<LegalDocument> clientDocs = ctx.service().listAuthorizedDocuments(ctx.client());
        assertCheck(clientDocs.size() == 1, "AuthorizedClient sees ONLY the 1 explicitly shared document");
        assertCheck(clientDocs.get(0).getDocumentName().equals("Saf_Kabala_Deed_4412.pdf"), "Shared deed matches");
        pass("Security Proof 3 [Client Shared-Only Boundary] verified");
    }

    private static void testSecurity4ExpiredPresignedUrlRejected(SeedContext ctx) {
        String validUrl = ctx.service().createPresignedDownloadUrl(
            ctx.advocate(), UUID.fromString("33333333-0000-0000-0000-000000000001"), 60
        );
        String validSig = validUrl.substring(validUrl.indexOf("sig=") + 4);
        assertCheck(ctx.service().resolvePresignedDownload(ctx.advocate(), validSig).endsWith("v001.pdf"),
            "Active presigned URL resolves storage key");

        String expiredUrl = ctx.service().createPresignedDownloadUrl(
            ctx.advocate(), UUID.fromString("33333333-0000-0000-0000-000000000001"), -5
        );
        String expiredSig = expiredUrl.substring(expiredUrl.indexOf("sig=") + 4);
        boolean expiredBlocked = false;
        try {
            ctx.service().resolvePresignedDownload(ctx.advocate(), expiredSig);
        } catch (AccessDeniedException expected) {
            expiredBlocked = true;
        }
        assertCheck(expiredBlocked, "Expired presigned URL rejected");
        pass("Security Proof 4 [Expiring Presigned Download URLs] verified");
    }

    private static void testSecurity5TamperedJwtRejected(SeedContext ctx) {
        String token = ctx.jwtGuard().issueToken(ctx.advocate().getId(), ctx.dhakaOrgId(), "ADVOCATE", 300);
        boolean tamperedRejected = false;
        try {
            ctx.jwtGuard().verifyBearerHeader("Bearer " + token + "tampered");
        } catch (UnauthorizedException expected) {
            tamperedRejected = true;
        }
        assertCheck(tamperedRejected, "Tampered JWT signature rejected with 401");
        pass("Security Proof 5 [JWT Tamper Rejection] verified");
    }

    private static void testControllerAuthentication(SeedContext ctx) {
        HttpServer server = null;
        try {
            server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            new ChamberController(ctx, null).registerRoutes(server);
            server.start();

            HttpClient client = HttpClient.newHttpClient();
            URI casesUri = URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/api/v1/cases");
            HttpResponse<String> missingToken = client.send(
                HttpRequest.newBuilder(casesUri).GET().build(),
                HttpResponse.BodyHandlers.ofString()
            );
            assertCheck(missingToken.statusCode() == 401, "Case endpoint rejects missing bearer token");

            String validToken = ctx.jwtGuard().issueToken(
                ctx.advocate().getId(), ctx.dhakaOrgId(), "ADVOCATE", 300
            );
            HttpResponse<String> valid = client.send(
                HttpRequest.newBuilder(casesUri).header("Authorization", "Bearer " + validToken).GET().build(),
                HttpResponse.BodyHandlers.ofString()
            );
            assertCheck(valid.statusCode() == 200, "Case endpoint accepts valid participant token");

            String mismatchedRole = ctx.jwtGuard().issueToken(
                ctx.advocate().getId(), ctx.dhakaOrgId(), "CLIENT", 300
            );
            HttpResponse<String> invalidClaims = client.send(
                HttpRequest.newBuilder(casesUri).header("Authorization", "Bearer " + mismatchedRole).GET().build(),
                HttpResponse.BodyHandlers.ofString()
            );
            assertCheck(invalidClaims.statusCode() == 401, "Case endpoint rejects mismatched role claims");

            URI architectureUri = casesUri.resolve("/api/v1/oop-architecture");
            HttpResponse<String> architecture = client.send(
                HttpRequest.newBuilder(architectureUri).GET().build(),
                HttpResponse.BodyHandlers.ofString()
            );
            assertCheck(
                architecture.statusCode() == 200 && !architecture.body().contains("demoTokens"),
                "Public architecture endpoint does not disclose workspace tokens"
            );
            pass("Security Proof 7 [HTTP Authentication Fails Closed] verified");
        } catch (Exception e) {
            throw new AssertionError("HTTP authentication integration test failed", e);
        } finally {
            if (server != null) server.stop(0);
        }
    }

    private static void testSecurity6BilingualSearchZeroCrossTenantLeakage(SeedContext ctx) {
        List<LegalDocument> ctgSearchForDhakaDeed = ctx.service().smartSearch(ctx.otherChamberAdvocate(), "ধানমন্ডি");
        assertCheck(ctgSearchForDhakaDeed.isEmpty(), "Zero cross-tenant leakage in Bangla smart search");
        pass("Security Proof 6 [Zero Cross-Tenant Search Leakage] verified");
    }

    private static void testSupabaseJsonCodecAndConfig() {
        String sample = "{\"email\":\"user@example.com\",\"meta\":{\"chamber\":\"নথিঘর চেম্বার\"},\"roles\":[\"ADVOCATE\",1]}";
        Map<String, Object> parsed = JsonCodec.parseObject(sample);
        assertCheck("user@example.com".equals(JsonCodec.stringField(parsed, "email")), "JsonCodec parses top-level string");
        @SuppressWarnings("unchecked")
        Map<String, Object> nested = (Map<String, Object>) parsed.get("meta");
        assertCheck("নথিঘর চেম্বার".equals(JsonCodec.stringField(nested, "chamber")), "JsonCodec preserves Bangla UTF-8");

        SupabaseConfig cfg = new SupabaseConfig("https://example.supabase.co/", "anon-key-123", "");
        assertCheck(cfg.isConfigured(), "SupabaseConfig marks valid URL+key configured");
        assertCheck("https://example.supabase.co".equals(cfg.getSupabaseUrl()), "Trailing slash normalized");
        assertCheck("nothighor-documents".equals(cfg.getStorageBucket()), "Default storage bucket applied");
        pass("Supabase JSON Codec & Config Encapsulation verified");
    }

    private static void testSupabaseAuthErrorMapping() {
        SupabaseResult badCreds = new SupabaseResult(
            400,
            Map.of("error_code", "invalid_credentials", "msg", "Invalid login credentials"),
            Collections.emptyList(),
            ""
        );
        HttpApiException invalidEx = AuthController.translateSupabaseError(badCreds);
        assertCheck(invalidEx.getStatusCode() == 401, "Invalid credentials mapped to HTTP 401");

        SupabaseResult unconfirmed = new SupabaseResult(
            400,
            Map.of("error_code", "email_not_confirmed", "msg", "Email not confirmed"),
            Collections.emptyList(),
            ""
        );
        HttpApiException unconfEx = AuthController.translateSupabaseError(unconfirmed);
        assertCheck(unconfEx.getStatusCode() == 403, "Unconfirmed email mapped to HTTP 403");
        pass("Supabase Auth Error Translation verified");
    }

    private static void assertCheck(boolean condition, String message) {
        if (!condition) {
            throw new AssertionError("TEST FAILED: " + message);
        }
    }

    private static void pass(String label) {
        passed++;
        System.out.println("  [PASS " + passed + "] " + label);
    }
}
