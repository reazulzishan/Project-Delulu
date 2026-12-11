package bd.nothighor.supabase;

import java.util.List;
import java.util.Map;

/**
 * Abstraction layer (Java OOP Pillar: Abstraction) separating Nothighor controllers
 * from Supabase GoTrue Auth and PostgREST HTTP mechanics.
 */
public interface SupabaseGateway {
    boolean isConfigured();

    String getProjectUrl();

    SupabaseResult signInWithPassword(String email, String password);

    SupabaseResult signUp(String email, String password, String fullName, String chamberName, String district);

    SupabaseResult acceptInvite(String email, String password, String fullName, String token);

    SupabaseResult sendPasswordRecovery(String email);

    SupabaseResult getCurrentUser(String accessToken);

    SupabaseResult getProfile(String accessToken, String userId);

    SupabaseResult getActiveMemberships(String accessToken, String userId);

    SupabaseResult createChamberForUser(String accessToken, String chamberName, String district);

    SupabaseResult getAuthSettings();

    record SupabaseResult(int statusCode, Map<String, Object> body, List<Object> arrayBody, String rawBody) {
        public boolean isSuccess() {
            return statusCode >= 200 && statusCode < 300;
        }
    }
}
