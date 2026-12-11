package bd.nothighor.seed;

import bd.nothighor.NothighorServerApplication.SeedContext;
import bd.nothighor.domain.document.CourtOrderDocument;
import bd.nothighor.domain.document.LandDeedDocument;
import bd.nothighor.domain.document.PleadingDocument;
import bd.nothighor.domain.document.ReviewStatus;
import bd.nothighor.domain.matter.CourtHearing;
import bd.nothighor.domain.matter.LegalCase;
import bd.nothighor.domain.member.Advocate;
import bd.nothighor.domain.member.AuthorizedClient;
import bd.nothighor.domain.member.ChamberAdmin;
import bd.nothighor.domain.member.Muhuri;
import bd.nothighor.security.JwtAuthGuard;
import bd.nothighor.service.ChamberWorkspaceService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Seeds a realistic two-chamber Bangladesh LegalTech workspace (Dhaka + Chattogram)
 * for OOP domain verification, security boundary tests, and local API inspection.
 */
public final class ChamberSeedData {
    private ChamberSeedData() {}

    public static SeedContext createInitialWorkspace() {
        JwtAuthGuard guard = new JwtAuthGuard("nothighor-bangladesh-chamber-hmac-secret-2026");
        ChamberWorkspaceService service = new ChamberWorkspaceService(guard);

        // Chamber A: Akter & Rahman Law Chambers, Dhaka
        UUID dhakaOrg = UUID.fromString("11111111-1111-1111-1111-111111111111");
        ChamberAdmin admin = new ChamberAdmin(
            UUID.fromString("11111111-0000-0000-0000-000000000001"),
            dhakaOrg, "Barrister M. Rahman", "admin@dhakachambers.bd", "Dhaka"
        );
        Advocate advocate = new Advocate(
            UUID.fromString("11111111-0000-0000-0000-000000000002"),
            dhakaOrg, "Adv. Farhana Akter", "farhana@dhakachambers.bd", "BBC-2016-0412", "Supreme Court & Dhaka Judge Court"
        );
        Muhuri muhuri = new Muhuri(
            UUID.fromString("11111111-0000-0000-0000-000000000003"),
            dhakaOrg, "Muhuri Kamal Uddin", "kamal.muhuri@dhakachambers.bd", "Dhaka District Judge Court"
        );
        AuthorizedClient client = new AuthorizedClient(
            UUID.fromString("11111111-0000-0000-0000-000000000004"),
            dhakaOrg, "Meghna Holdings Ltd.", "legal@meghnaholdings.bd"
        );

        service.registerParticipant(admin);
        service.registerParticipant(advocate);
        service.registerParticipant(muhuri);
        service.registerParticipant(client);

        LegalCase titleSuit = new LegalCase(
            UUID.fromString("22222222-0000-0000-0000-000000000001"),
            dhakaOrg,
            "Title Suit No. 118/2026",
            "Meghna Holdings Ltd. vs. Md. Habibur Rahman",
            "3rd Joint District Judge Court, Dhaka",
            "Land & Property",
            "Meghna Holdings Ltd.",
            "Md. Habibur Rahman",
            "Peremptory Hearing (P.H.)",
            LocalDate.of(2026, 11, 24),
            advocate.getId(),
            muhuri.getId()
        );
        service.createCase(advocate, titleSuit);

        LandDeedDocument kabalaDeed = new LandDeedDocument(
            UUID.fromString("33333333-0000-0000-0000-000000000001"),
            dhakaOrg,
            titleSuit.getId(),
            "Saf_Kabala_Deed_4412.pdf",
            "সাফ কবলা দলিল নং ৪৪১২/২০১৯ মৌজা ধানমন্ডি আর.এস. খতিয়ান নং ৪১৮ বি.এস. খতিয়ান নং ৮০৯ দাগ নং ৬১৪ জমি ৮.৫০ অযুতাংশ",
            muhuri.getId(),
            "Dhanmondi",
            "418",
            "809",
            "614",
            8.50
        );
        kabalaDeed.shareWithClient(client.getId());
        service.uploadDocument(muhuri, kabalaDeed);
        service.runBldiExtraction(muhuri, kabalaDeed.getId());
        service.reviewDocument(advocate, kabalaDeed.getId(), ReviewStatus.VERIFIED);

        CourtOrderDocument orderSheet = new CourtOrderDocument(
            UUID.fromString("33333333-0000-0000-0000-000000000002"),
            dhakaOrg,
            titleSuit.getId(),
            "Order_Sheet_14_Oct.pdf",
            "Order No. 07 dated 14.10.2026: Status quo maintained on Dag 614. Fix 24.11.2026 for Peremptory Hearing.",
            muhuri.getId(),
            "3rd Joint District Judge Court, Dhaka",
            "07",
            LocalDate.of(2026, 11, 24)
        );
        service.uploadDocument(muhuri, orderSheet);
        service.runBldiExtraction(muhuri, orderSheet.getId());

        PleadingDocument restrictedPlaint = new PleadingDocument(
            UUID.fromString("33333333-0000-0000-0000-000000000003"),
            dhakaOrg,
            titleSuit.getId(),
            "Confidential_Settlement_Strategy_v1.pdf",
            "Privileged Advocate-Only Settlement Strategy under Order XXIII Rule 3 CPC",
            true,
            advocate.getId(),
            "Settlement Memorandum",
            "CPC Order XXIII Rule 3",
            new BigDecimal("14500000")
        );
        service.uploadDocument(advocate, restrictedPlaint);

        service.scheduleHearing(muhuri, new CourtHearing(
            UUID.fromString("44444444-0000-0000-0000-000000000001"),
            dhakaOrg,
            titleSuit.getId(),
            titleSuit.getCaseNumber(),
            titleSuit.getCourtName(),
            "Room 402",
            LocalDate.of(2026, 11, 24),
            "Peremptory Hearing & Original Namjari Parcha Filing",
            "Status quo order extended"
        ));

        // Chamber B: Isolated Second Tenant (Chattogram Port Chambers)
        UUID ctgOrg = UUID.fromString("99999999-9999-9999-9999-999999999999");
        Advocate ctgAdvocate = new Advocate(
            UUID.fromString("99999999-0000-0000-0000-000000000001"),
            ctgOrg, "Adv. Rezaul Karim", "rezaul@ctgchambers.bd", "BBC-2014-0991", "Chattogram Judge Court"
        );
        service.registerParticipant(ctgAdvocate);
        service.createCase(ctgAdvocate, new LegalCase(
            UUID.fromString("99999999-2222-0000-0000-000000000001"),
            ctgOrg,
            "Admiralty Suit No. 19/2026",
            "Karnaphuli Shipping vs. MV Eastern Star",
            "High Court Admiralty Jurisdiction",
            "Admiralty & Commercial",
            "Karnaphuli Shipping Ltd.",
            "MV Eastern Star Owners",
            "Rule Hearing",
            LocalDate.of(2026, 12, 3),
            ctgAdvocate.getId(),
            null
        ));

        return new SeedContext(guard, service, dhakaOrg, admin, advocate, muhuri, client, ctgOrg, ctgAdvocate);
    }
}
