package bd.nothighor.supabase;

import bd.nothighor.service.JsonCodec;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Concrete HTTP gateway connecting the Java backend directly to Supabase GoTrue Auth
 * and PostgREST RPC/table APIs using the standard JDK HttpClient.
 */
public final class SupabaseHttpClient implements SupabaseGateway {
    private final SupabaseConfig config;
    private final HttpClient httpClient;

    public SupabaseHttpClient(SupabaseConfig config) {
        this.config = config;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();
    }

    @Override
    public boolean isConfigured() {
        return config.isConfigured();
    }

    @Override
    public String getProjectUrl() {
        return config.getSupabaseUrl();
    }

    @Override
    public SupabaseResult signInWithPassword(String email, String password) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("email", normalizeEmail(email));
        payload.put("password", password);
        return execute("POST", "/auth/v1/token?grant_type=password", null, payload);
    }

    @Override
    public SupabaseResult signUp(
        String email,
        String password,
        String fullName,
        String chamberName,
        String district
    ) {
        Map<String, Object> edgePayload = new LinkedHashMap<>();
        edgePayload.put("mode", "register");
        edgePayload.put("email", normalizeEmail(email));
        edgePayload.put("password", password);
        edgePayload.put("full_name", fullName == null ? "" : fullName.trim());
        edgePayload.put("chamber_name", chamberName == null ? "" : chamberName.trim());
        edgePayload.put("district", (district == null || district.isBlank()) ? "Dhaka" : district.trim());

        SupabaseResult edgeRes = execute("POST", "/functions/v1/chamber-signup", null, edgePayload);
        if (edgeRes.statusCode() != 404) {
            return edgeRes;
        }

        // Fallback to standard GoTrue /auth/v1/signup if Edge Function is not deployed
        Map<String, Object> metadata = new LinkedHashMap<>();
        metadata.put("full_name", fullName == null ? "" : fullName.trim());
        if (chamberName != null && !chamberName.isBlank()) {
            metadata.put("pending_chamber_name", chamberName.trim());
            metadata.put("pending_district", (district == null || district.isBlank()) ? "Dhaka" : district.trim());
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("email", normalizeEmail(email));
        payload.put("password", password);
        payload.put("data", metadata);
        return execute("POST", "/auth/v1/signup", null, payload);
    }

    @Override
    public SupabaseResult acceptInvite(String email, String password, String fullName, String token) {
        Map<String, Object> edgePayload = new LinkedHashMap<>();
        edgePayload.put("mode", "accept_invite");
        edgePayload.put("email", normalizeEmail(email));
        edgePayload.put("password", password);
        edgePayload.put("full_name", fullName == null ? "" : fullName.trim());
        edgePayload.put("token", token == null ? "" : token.trim());
        return execute("POST", "/functions/v1/chamber-signup", null, edgePayload);
    }

    @Override
    public SupabaseResult sendPasswordRecovery(String email) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("email", normalizeEmail(email));
        return execute("POST", "/auth/v1/recover", null, payload);
    }

    @Override
    public SupabaseResult getCurrentUser(String accessToken) {
        return execute("GET", "/auth/v1/user", accessToken, null);
    }

    @Override
    public SupabaseResult getProfile(String accessToken, String userId) {
        String encodedId = URLEncoder.encode(userId, StandardCharsets.UTF_8);
        String path = "/rest/v1/profiles?id=eq." + encodedId
            + "&select=id,email,full_name,full_name_bn,preferred_locale";
        return execute("GET", path, accessToken, null);
    }

    @Override
    public SupabaseResult getActiveMemberships(String accessToken, String userId) {
        String encodedId = URLEncoder.encode(userId, StandardCharsets.UTF_8);
        String path = "/rest/v1/memberships?user_id=eq." + encodedId
            + "&status=eq.ACTIVE&order=joined_at.asc"
            + "&select=organization_id,role,status,organizations(id,name,name_bn,slug)";
        return execute("GET", path, accessToken, null);
    }

    @Override
    public SupabaseResult createChamberForUser(String accessToken, String chamberName, String district) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("p_name", chamberName.trim());
        payload.put("p_district", (district == null || district.isBlank()) ? "Dhaka" : district.trim());
        return execute("POST", "/rest/v1/rpc/create_chamber_for_user", accessToken, payload);
    }

    @Override
    public SupabaseResult getAuthSettings() {
        return execute("GET", "/auth/v1/settings", null, null);
    }

    private SupabaseResult execute(String method, String pathAndQuery, String accessToken, Map<String, Object> body) {
        if (!config.isConfigured()) {
            return new SupabaseResult(
                503,
                Map.of("error", "Supabase URL or publishable key is not configured on the Java backend."),
                Collections.emptyList(),
                ""
            );
        }

        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(config.getSupabaseUrl() + pathAndQuery))
                .timeout(Duration.ofSeconds(15))
                .header("apikey", config.getAnonKey())
                .header("Accept", "application/json");

            if (accessToken != null && !accessToken.isBlank()) {
                builder.header("Authorization", "Bearer " + accessToken);
            }

            if (body != null) {
                builder.header("Content-Type", "application/json; charset=utf-8");
                builder.method(method, HttpRequest.BodyPublishers.ofString(JsonCodec.toJson(body), StandardCharsets.UTF_8));
            } else {
                builder.method(method, HttpRequest.BodyPublishers.noBody());
            }

            HttpResponse<String> response = httpClient.send(builder.build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            String raw = response.body() == null ? "" : response.body().trim();
            Object parsed = raw.isEmpty() ? Collections.emptyMap() : JsonCodec.parse(raw);

            @SuppressWarnings("unchecked")
            Map<String, Object> obj = parsed instanceof Map<?, ?> m ? (Map<String, Object>) m : Collections.emptyMap();
            @SuppressWarnings("unchecked")
            List<Object> arr = parsed instanceof List<?> l ? (List<Object>) l : Collections.emptyList();

            return new SupabaseResult(response.statusCode(), obj, arr, raw);
        } catch (IOException | InterruptedException ex) {
            if (ex instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            return new SupabaseResult(
                502,
                Map.of("error", "Unable to reach Supabase Auth/REST API: " + ex.getMessage()),
                Collections.emptyList(),
                ""
            );
        }
    }

    private static String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }
}
