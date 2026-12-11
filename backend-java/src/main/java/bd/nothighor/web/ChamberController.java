package bd.nothighor.web;

import bd.nothighor.NothighorServerApplication.SeedContext;
import bd.nothighor.domain.document.LegalDocument;
import bd.nothighor.domain.member.ChamberParticipant;
import bd.nothighor.security.JwtAuthGuard;
import bd.nothighor.security.UnauthorizedException;
import bd.nothighor.supabase.SupabaseGateway;
import bd.nothighor.web.HttpJsonSupport.ApiResponse;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller exposing health diagnostics, Java OOP architecture introspection,
 * and multi-tenant Chamber workspace APIs (cases, LDMS documents, cause list, bilingual search, audit logs).
 */
public final class ChamberController {
    private final SeedContext ctx;
    private final SupabaseGateway supabase;

    public ChamberController(SeedContext ctx, SupabaseGateway supabase) {
        this.ctx = ctx;
        this.supabase = supabase;
    }

    public void registerRoutes(HttpServer server) {
        server.createContext("/api/v1/health", ex -> HttpJsonSupport.handleJson(ex, () -> ApiResponse.ok(buildHealthPayload())));
        server.createContext("/api/v1/oop-architecture", ex -> HttpJsonSupport.handleJson(ex, () -> ApiResponse.ok(buildOopArchitecturePayload())));

        server.createContext("/api/v1/cases", ex -> HttpJsonSupport.handleJson(ex, () -> {
            ChamberParticipant actor = authenticate(ex);
            return ApiResponse.ok(ctx.service().listCases(actor).stream().map(ResponseMapper::toCaseDto).toList());
        }));

        server.createContext("/api/v1/documents", ex -> HttpJsonSupport.handleJson(ex, () -> {
            ChamberParticipant actor = authenticate(ex);
            return ApiResponse.ok(ctx.service().listAuthorizedDocuments(actor).stream().map(ResponseMapper::toDocumentDto).toList());
        }));

        server.createContext("/api/v1/hearings/cause-list", ex -> HttpJsonSupport.handleJson(ex, () -> {
            ChamberParticipant actor = authenticate(ex);
            return ApiResponse.ok(ctx.service().listCauseList(actor).stream().map(ResponseMapper::toHearingDto).toList());
        }));

        server.createContext("/api/v1/search", ex -> HttpJsonSupport.handleJson(ex, () -> {
            ChamberParticipant actor = authenticate(ex);
            String q = HttpJsonSupport.queryParam(ex, "q");
            String cat = HttpJsonSupport.queryParam(ex, "category");
            List<LegalDocument> results = (cat == null || cat.isBlank())
                ? ctx.service().smartSearch(actor, q)
                : ctx.service().smartSearch(actor, q, cat);
            return ApiResponse.ok(Map.of(
                "actorRole", actor.getRoleType().name(),
                "query", q == null ? "" : q,
                "count", results.size(),
                "results", results.stream().map(ResponseMapper::toDocumentDto).toList()
            ));
        }));

        server.createContext("/api/v1/audit-logs", ex -> HttpJsonSupport.handleJson(ex, () -> {
            ChamberParticipant actor = authenticate(ex);
            return ApiResponse.ok(ctx.service().listAuditLogs(actor).stream().map(ResponseMapper::toAuditDto).toList());
        }));
    }

    private ChamberParticipant authenticate(HttpExchange ex) {
        String authHeader = ex.getRequestHeaders().getFirst("Authorization");
        if (authHeader == null || authHeader.isBlank()) {
            if ("true".equalsIgnoreCase(HttpJsonSupport.queryParam(ex, "strictAuth"))) {
                throw new UnauthorizedException("Authorization Bearer token required");
            }
            return ctx.advocate();
        }
        JwtAuthGuard.TokenClaims claims = ctx.jwtGuard().verifyBearerHeader(authHeader);
        return ctx.service().findParticipant(claims.participantId())
            .orElseThrow(() -> new UnauthorizedException("Unknown participant"));
    }

    private Map<String, Object> buildHealthPayload() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "UP");
        body.put("service", "Nothighor Java OOP Backend Engine");
        body.put("javaVersion", System.getProperty("java.version"));
        body.put("supabaseConfigured", supabase.isConfigured());
        body.put("supabaseUrl", supabase.getProjectUrl());
        body.put("oopPillars", 4);
        body.put("pillars", List.of("Encapsulation", "Abstraction", "Inheritance", "Polymorphism"));
        return body;
    }

    private Map<String, Object> buildOopArchitecturePayload() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("product", "Nothighor — Bangladesh LegalTech Operating System");
        body.put("language", "Java " + System.getProperty("java.version"));
        body.put("oopFundamentals", List.of(
            Map.of(
                "pillar", "1. Encapsulation",
                "classes", List.of("BaseTenantEntity", "LegalDocument", "DocumentVersion", "ExtractedField", "LegalCase", "AuditLogEntry", "JwtAuthGuard", "SupabaseConfig"),
                "guarantee", "Private fields, unmodifiable collections, 3 independent LDMS statuses, SHA-256 checksums, and AI human-verification guardrails"
            ),
            Map.of(
                "pillar", "2. Abstraction",
                "classes", List.of("AuditableAction", "BaseTenantEntity", "ChamberParticipant", "LegalDocument", "TenantRepository<T>", "BldiDocumentProcessor", "SupabaseGateway"),
                "guarantee", "Clean interfaces and abstract contracts hiding storage, cryptography, Supabase HTTP calls, and OCR engine details"
            ),
            Map.of(
                "pillar", "3. Inheritance",
                "hierarchies", List.of(
                    "BaseTenantEntity -> ChamberParticipant -> [ChamberAdmin, Advocate, Muhuri, AuthorizedClient]",
                    "BaseTenantEntity -> LegalDocument -> [LandDeedDocument, CourtOrderDocument, PleadingDocument]"
                )
            ),
            Map.of(
                "pillar", "4. Polymorphism",
                "runtimeDispatch", List.of(
                    "ChamberParticipant.canApproveDocument() / canViewDocument() / getWorkspaceTitleBn()",
                    "LegalDocument.buildStatutoryCitationBadge()",
                    "BldiDocumentProcessor.extractEntities() across LandDeed, CourtOrder & Pleading processors"
                ),
                "compileTimeOverloading", List.of(
                    "ChamberWorkspaceService.smartSearch(actor, query)",
                    "ChamberWorkspaceService.smartSearch(actor, query, category)",
                    "ChamberWorkspaceService.smartSearch(actor, query, category, verifiedOnly)"
                )
            )
        ));
        body.put("demoTokens", Map.of(
            "advocateToken", ctx.jwtGuard().issueToken(ctx.advocate().getId(), ctx.dhakaOrgId(), "ADVOCATE", 3600),
            "muhuriToken", ctx.jwtGuard().issueToken(ctx.muhuri().getId(), ctx.dhakaOrgId(), "MUHURI", 3600),
            "clientToken", ctx.jwtGuard().issueToken(ctx.client().getId(), ctx.dhakaOrgId(), "CLIENT", 3600)
        ));
        return body;
    }
}
