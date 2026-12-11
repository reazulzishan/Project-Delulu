package bd.nothighor.web;

import bd.nothighor.security.UnauthorizedException;
import bd.nothighor.service.JsonCodec;
import bd.nothighor.supabase.SupabaseGateway;
import bd.nothighor.supabase.SupabaseGateway.SupabaseResult;
import bd.nothighor.web.HttpJsonSupport.ApiResponse;
import bd.nothighor.web.HttpJsonSupport.HttpApiException;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller bridging Nothighor authentication flows with Supabase GoTrue Auth
 * and multi-tenant PostgreSQL RLS chamber memberships.
 */
public final class AuthController {
    private final SupabaseGateway supabase;

    public AuthController(SupabaseGateway supabase) {
        this.supabase = supabase;
    }

    public void registerRoutes(HttpServer server) {
        server.createContext("/api/v1/auth/login", ex -> HttpJsonSupport.handleJson(ex, () -> handleLogin(ex)));
        server.createContext("/api/v1/auth/register", ex -> HttpJsonSupport.handleJson(ex, () -> handleRegister(ex)));
        server.createContext("/api/v1/auth/accept-invite", ex -> HttpJsonSupport.handleJson(ex, () -> handleAcceptInvite(ex)));
        server.createContext("/api/v1/auth/recover", ex -> HttpJsonSupport.handleJson(ex, () -> handleRecover(ex)));
        server.createContext("/api/v1/auth/me", ex -> HttpJsonSupport.handleJson(ex, () -> handleMe(ex)));
        server.createContext("/api/v1/auth/supabase-status", ex -> HttpJsonSupport.handleJson(ex, () -> handleStatus(ex)));
    }

    @SuppressWarnings("unchecked")
    public ApiResponse handleLogin(HttpExchange ex) throws IOException {
        HttpJsonSupport.requireMethod(ex, "POST");
        Map<String, Object> body = HttpJsonSupport.readJsonObject(ex);
        String email = requireNonBlank(JsonCodec.stringField(body, "email"), "Email is required");
        String password = requireNonBlank(JsonCodec.stringField(body, "password"), "Password is required");

        SupabaseResult authRes = supabase.signInWithPassword(email, password);
        if (!authRes.isSuccess()) {
            throw translateSupabaseError(authRes);
        }

        String accessToken = JsonCodec.stringField(authRes.body(), "access_token");
        String refreshToken = JsonCodec.stringField(authRes.body(), "refresh_token");
        Object expiresIn = authRes.body().getOrDefault("expires_in", 3600);
        Map<String, Object> rawUser = (Map<String, Object>) authRes.body().get("user");
        if (accessToken == null || rawUser == null) {
            throw new HttpApiException(502, "INVALID_SUPABASE_RESPONSE", "Supabase Auth returned no access token.");
        }

        String pendingChamber = JsonCodec.stringField(body, "chamberName");
        String pendingDistrict = JsonCodec.stringField(body, "district");
        Map<String, Object> workspace = hydrateUserAndMembership(accessToken, rawUser, pendingChamber, pendingDistrict);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("accessToken", accessToken);
        response.put("refreshToken", refreshToken);
        response.put("expiresIn", expiresIn);
        response.putAll(workspace);
        return ApiResponse.ok(response);
    }

    @SuppressWarnings("unchecked")
    public ApiResponse handleRegister(HttpExchange ex) throws IOException {
        HttpJsonSupport.requireMethod(ex, "POST");
        Map<String, Object> body = HttpJsonSupport.readJsonObject(ex);
        String email = requireNonBlank(JsonCodec.stringField(body, "email"), "Email is required");
        String password = requireNonBlank(JsonCodec.stringField(body, "password"), "Password is required");
        String fullName = requireNonBlank(JsonCodec.stringField(body, "fullName"), "Full name is required");
        String chamberName = requireNonBlank(JsonCodec.stringField(body, "chamberName"), "Chamber name is required");
        String district = JsonCodec.stringField(body, "district");

        SupabaseResult signUpRes = supabase.signUp(email, password, fullName, chamberName, district);
        if (!signUpRes.isSuccess()) {
            throw translateSupabaseError(signUpRes);
        }

        String accessToken = firstNonBlank(
            JsonCodec.stringField(signUpRes.body(), "accessToken"),
            JsonCodec.stringField(signUpRes.body(), "access_token")
        );
        String refreshToken = firstNonBlank(
            JsonCodec.stringField(signUpRes.body(), "refreshToken"),
            JsonCodec.stringField(signUpRes.body(), "refresh_token")
        );
        if (accessToken == null || accessToken.isBlank()) {
            Map<String, Object> pending = new LinkedHashMap<>();
            pending.put("confirmationRequired", true);
            pending.put("email", email.trim().toLowerCase());
            pending.put("pendingChamberName", chamberName.trim());
            pending.put(
                "message",
                "Account created. Please verify your email inbox first; your chamber will auto-provision on first sign-in."
            );
            return ApiResponse.status(202, pending);
        }

        Map<String, Object> rawUser = (Map<String, Object>) signUpRes.body().get("user");
        Map<String, Object> workspace = hydrateUserAndMembership(accessToken, rawUser, chamberName, district);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("confirmationRequired", false);
        response.put("accessToken", accessToken);
        response.put("refreshToken", refreshToken);
        response.putAll(workspace);
        return ApiResponse.status(201, response);
    }

    @SuppressWarnings("unchecked")
    public ApiResponse handleAcceptInvite(HttpExchange ex) throws IOException {
        HttpJsonSupport.requireMethod(ex, "POST");
        Map<String, Object> body = HttpJsonSupport.readJsonObject(ex);
        String email = requireNonBlank(JsonCodec.stringField(body, "email"), "Email is required");
        String password = requireNonBlank(JsonCodec.stringField(body, "password"), "Password is required");
        String fullName = requireNonBlank(JsonCodec.stringField(body, "fullName"), "Full name is required");
        String token = requireNonBlank(JsonCodec.stringField(body, "token"), "Invitation token is required");

        SupabaseResult inviteRes = supabase.acceptInvite(email, password, fullName, token);
        if (!inviteRes.isSuccess()) {
            throw translateSupabaseError(inviteRes);
        }

        String accessToken = JsonCodec.stringField(inviteRes.body(), "accessToken");
        String refreshToken = JsonCodec.stringField(inviteRes.body(), "refreshToken");
        Map<String, Object> rawUser = (Map<String, Object>) inviteRes.body().get("user");
        if (accessToken == null || rawUser == null) {
            throw new HttpApiException(502, "INVALID_SUPABASE_RESPONSE", "Supabase invite service returned no session.");
        }

        Map<String, Object> workspace = hydrateUserAndMembership(accessToken, rawUser, null, null);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("accessToken", accessToken);
        response.put("refreshToken", refreshToken);
        response.putAll(workspace);
        return ApiResponse.ok(response);
    }

    public ApiResponse handleRecover(HttpExchange ex) throws IOException {
        HttpJsonSupport.requireMethod(ex, "POST");
        Map<String, Object> body = HttpJsonSupport.readJsonObject(ex);
        String email = requireNonBlank(JsonCodec.stringField(body, "email"), "Email is required");

        SupabaseResult res = supabase.sendPasswordRecovery(email);
        if (!res.isSuccess()) {
            throw translateSupabaseError(res);
        }
        return ApiResponse.ok(Map.of(
            "sent", true,
            "email", email.trim().toLowerCase(),
            "message", "Password reset email requested via Supabase Auth."
        ));
    }

    public ApiResponse handleMe(HttpExchange ex) {
        HttpJsonSupport.requireMethod(ex, "GET");
        String token = HttpJsonSupport.extractBearerToken(ex);
        if (token == null) {
            throw new UnauthorizedException("Authorization Bearer token required.");
        }

        SupabaseResult userRes = supabase.getCurrentUser(token);
        if (!userRes.isSuccess()) {
            throw translateSupabaseError(userRes);
        }

        String pendingChamber = HttpJsonSupport.queryParam(ex, "provisionChamber");
        String pendingDistrict = HttpJsonSupport.queryParam(ex, "district");
        return ApiResponse.ok(hydrateUserAndMembership(token, userRes.body(), pendingChamber, pendingDistrict));
    }

    public ApiResponse handleStatus(HttpExchange ex) {
        HttpJsonSupport.requireMethod(ex, "GET");
        SupabaseResult settings = supabase.getAuthSettings();
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("supabaseConfigured", supabase.isConfigured());
        status.put("supabaseUrl", supabase.getProjectUrl());
        status.put("supabaseReachable", settings.isSuccess());
        if (settings.isSuccess()) {
            status.put("mailerAutoconfirm", settings.body().getOrDefault("mailer_autoconfirm", false));
            Object external = settings.body().get("external");
            if (external instanceof Map<?, ?> extMap) {
                status.put("emailAuthEnabled", extMap.get("email"));
            }
        } else {
            status.put("diagnostic", JsonCodec.stringField(settings.body(), "error"));
        }
        return ApiResponse.ok(status);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> hydrateUserAndMembership(
        String accessToken,
        Map<String, Object> rawUser,
        String fallbackChamberName,
        String fallbackDistrict
    ) {
        String userId = JsonCodec.stringField(rawUser, "id");
        String email = JsonCodec.stringField(rawUser, "email");
        Map<String, Object> userMeta = rawUser.get("user_metadata") instanceof Map<?, ?> m
            ? (Map<String, Object>) m
            : Collections.emptyMap();

        SupabaseResult profileRes = supabase.getProfile(accessToken, userId);
        Map<String, Object> profile = (!profileRes.arrayBody().isEmpty() && profileRes.arrayBody().get(0) instanceof Map<?, ?> p)
            ? (Map<String, Object>) p
            : Collections.emptyMap();

        List<Object> memberships = fetchMemberships(accessToken, userId);
        if (memberships.isEmpty()) {
            String chamberToCreate = firstNonBlank(
                fallbackChamberName,
                JsonCodec.stringField(userMeta, "pending_chamber_name")
            );
            if (chamberToCreate != null) {
                String districtToUse = firstNonBlank(
                    fallbackDistrict,
                    JsonCodec.stringField(userMeta, "pending_district"),
                    "Dhaka"
                );
                SupabaseResult rpcRes = supabase.createChamberForUser(accessToken, chamberToCreate, districtToUse);
                if (rpcRes.isSuccess()) {
                    memberships = fetchMemberships(accessToken, userId);
                }
            }
        }

        Map<String, Object> userDto = new LinkedHashMap<>();
        userDto.put("id", userId);
        userDto.put("email", firstNonBlank(JsonCodec.stringField(profile, "email"), email));
        userDto.put(
            "full_name",
            firstNonBlank(
                JsonCodec.stringField(profile, "full_name"),
                JsonCodec.stringField(userMeta, "full_name"),
                email == null ? "User" : email.split("@")[0]
            )
        );
        userDto.put("full_name_bn", profile.get("full_name_bn"));
        userDto.put("preferred_locale", firstNonBlank(JsonCodec.stringField(profile, "preferred_locale"), "bn"));

        Map<String, Object> activeOrg = null;
        String activeRole = null;
        if (!memberships.isEmpty() && memberships.get(0) instanceof Map<?, ?> first) {
            activeRole = JsonCodec.stringField((Map<String, Object>) first, "role");
            Object orgObj = first.get("organizations");
            if (orgObj instanceof Map<?, ?> orgMap) {
                activeOrg = (Map<String, Object>) orgMap;
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("user", userDto);
        result.put("memberships", memberships);
        result.put("activeOrganization", activeOrg);
        result.put("activeRole", activeRole);
        return result;
    }

    private List<Object> fetchMemberships(String accessToken, String userId) {
        SupabaseResult membershipRes = supabase.getActiveMemberships(accessToken, userId);
        return membershipRes.isSuccess() ? membershipRes.arrayBody() : Collections.emptyList();
    }

    public static HttpApiException translateSupabaseError(SupabaseResult res) {
        Map<String, Object> body = res.body();
        String errorCode = firstNonBlank(
            JsonCodec.stringField(body, "error_code"),
            JsonCodec.stringField(body, "error"),
            "SUPABASE_AUTH_ERROR"
        );
        String msg = firstNonBlank(
            JsonCodec.stringField(body, "msg"),
            JsonCodec.stringField(body, "error_description"),
            JsonCodec.stringField(body, "message"),
            JsonCodec.stringField(body, "error"),
            "Authentication failed with Supabase."
        );

        int status = res.statusCode() >= 400 ? res.statusCode() : 400;
        if ("invalid_credentials".equals(errorCode) || msg.toLowerCase().contains("invalid login credentials")) {
            status = 401;
            msg = "Invalid email or password. Ensure the account exists and is confirmed in Supabase Auth.";
        } else if ("email_not_confirmed".equals(errorCode) || msg.toLowerCase().contains("email not confirmed")) {
            status = 403;
            msg = "Email address is not confirmed yet. Check your inbox or confirm the user in Supabase Auth.";
        } else if ("email_address_invalid".equals(errorCode)) {
            status = 400;
            msg = "Supabase rejected this email address format. Use a standard deliverable domain (e.g., gmail.com) for signup.";
        }
        return new HttpApiException(status, errorCode.toUpperCase(), msg);
    }

    private static String requireNonBlank(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(message);
        }
        return value;
    }

    private static String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v;
        }
        return null;
    }
}
