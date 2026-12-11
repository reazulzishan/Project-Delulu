package bd.nothighor;

import bd.nothighor.domain.member.Advocate;
import bd.nothighor.domain.member.AuthorizedClient;
import bd.nothighor.domain.member.ChamberAdmin;
import bd.nothighor.domain.member.Muhuri;
import bd.nothighor.security.JwtAuthGuard;
import bd.nothighor.seed.ChamberSeedData;
import bd.nothighor.service.ChamberWorkspaceService;
import bd.nothighor.supabase.SupabaseConfig;
import bd.nothighor.supabase.SupabaseGateway;
import bd.nothighor.supabase.SupabaseHttpClient;
import bd.nothighor.web.AuthController;
import bd.nothighor.web.ChamberController;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.UUID;
import java.util.concurrent.Executors;

/**
 * Nothighor Java Backend Entry Point.
 *
 * Keeps application startup clean and easy to read:
 *   1. Load Supabase configuration & initialize HTTP gateway
 *   2. Bootstrap the multi-tenant Java OOP domain workspace (4 OOP Pillars)
 *   3. Register modular REST controllers (Auth + Chamber Workspace)
 *   4. Start the Virtual-Thread HTTP server
 */
public final class NothighorServerApplication {

    public record SeedContext(
        JwtAuthGuard jwtGuard,
        ChamberWorkspaceService service,
        UUID dhakaOrgId,
        ChamberAdmin admin,
        Advocate advocate,
        Muhuri muhuri,
        AuthorizedClient client,
        UUID chattogramOrgId,
        Advocate otherChamberAdvocate
    ) {}

    public static SeedContext bootstrapSeededWorkspace(String jwtSecret) {
        return ChamberSeedData.createInitialWorkspace(jwtSecret);
    }

    public static void main(String[] args) throws IOException {
        int port = Integer.parseInt(System.getenv().getOrDefault("JAVA_API_PORT", "8080"));

        // 1. Connect to Supabase (GoTrue Auth + PostgREST RPCs)
        SupabaseConfig supabaseConfig = SupabaseConfig.loadDefault();
        SupabaseGateway supabase = new SupabaseHttpClient(supabaseConfig);

        // 2. Initialize multi-tenant Chamber workspace & 4-pillar OOP domain services
        String jwtSecret = System.getenv("JAVA_JWT_SECRET");
        if (jwtSecret == null || jwtSecret.isBlank()) {
            throw new IllegalStateException("JAVA_JWT_SECRET must be configured before starting the Java API.");
        }
        SeedContext workspace = bootstrapSeededWorkspace(jwtSecret);

        // 3. Wire clean REST controllers
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        new AuthController(supabase).registerRoutes(server);
        new ChamberController(workspace, supabase).registerRoutes(server);

        // 4. Start serving traffic
        server.start();
        System.out.println("============================================================");
        System.out.println("  Nothighor Java Backend started on http://localhost:" + port);
        System.out.println("  Supabase Connected : " + (supabase.isConfigured() ? supabase.getProjectUrl() : "NOT CONFIGURED"));
        System.out.println("  Health Check       : http://localhost:" + port + "/api/v1/health");
        System.out.println("  Auth Login API     : POST http://localhost:" + port + "/api/v1/auth/login");
        System.out.println("============================================================");
    }
}
