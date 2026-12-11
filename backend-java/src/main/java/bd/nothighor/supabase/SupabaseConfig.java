package bd.nothighor.supabase;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Encapsulates Supabase connection settings for the Java backend.
 * Reads environment variables first and falls back to project .env files so developers
 * can run `./run.sh` locally without manual shell exports.
 */
public final class SupabaseConfig {
    private final String supabaseUrl;
    private final String anonKey;
    private final String storageBucket;

    public SupabaseConfig(String supabaseUrl, String anonKey, String storageBucket) {
        this.supabaseUrl = trimTrailingSlash(supabaseUrl);
        this.anonKey = anonKey == null ? "" : anonKey.trim();
        this.storageBucket = (storageBucket == null || storageBucket.isBlank())
            ? "nothighor-documents"
            : storageBucket.trim();
    }

    public static SupabaseConfig loadDefault() {
        Map<String, String> envFile = new HashMap<>();
        List<Path> candidates = List.of(
            Path.of(".env"),
            Path.of("../.env"),
            Path.of("apps/web/.env.local"),
            Path.of("../apps/web/.env.local")
        );
        for (Path candidate : candidates) {
            loadDotEnv(candidate, envFile);
        }

        String url = firstNonBlank(
            System.getenv("SUPABASE_URL"),
            System.getenv("NEXT_PUBLIC_SUPABASE_URL"),
            envFile.get("SUPABASE_URL"),
            envFile.get("NEXT_PUBLIC_SUPABASE_URL")
        );
        String key = firstNonBlank(
            System.getenv("SUPABASE_ANON_KEY"),
            System.getenv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
            System.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
            envFile.get("SUPABASE_ANON_KEY"),
            envFile.get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
            envFile.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
        );
        String bucket = firstNonBlank(
            System.getenv("SUPABASE_STORAGE_BUCKET"),
            System.getenv("NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET"),
            envFile.get("SUPABASE_STORAGE_BUCKET"),
            envFile.get("NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET"),
            "nothighor-documents"
        );
        return new SupabaseConfig(url, key, bucket);
    }

    public boolean isConfigured() {
        return !supabaseUrl.isBlank() && !anonKey.isBlank();
    }

    public String getSupabaseUrl() {
        return supabaseUrl;
    }

    public String getAnonKey() {
        return anonKey;
    }

    public String getStorageBucket() {
        return storageBucket;
    }

    private static void loadDotEnv(Path path, Map<String, String> out) {
        if (!Files.isRegularFile(path)) return;
        try {
            List<String> lines = Files.readAllLines(path, StandardCharsets.UTF_8);
            for (String rawLine : lines) {
                String line = rawLine.trim();
                if (line.isEmpty() || line.startsWith("#")) continue;
                int eq = line.indexOf('=');
                if (eq <= 0) continue;
                String k = line.substring(0, eq).trim();
                String v = line.substring(eq + 1).trim();
                if ((v.startsWith("\"") && v.endsWith("\"")) || (v.startsWith("'") && v.endsWith("'"))) {
                    v = v.substring(1, v.length() - 1);
                }
                if (!v.isEmpty()) {
                    out.putIfAbsent(k, v);
                }
            }
        } catch (IOException ignored) {
            // Optional local config fallback; missing or unreadable file is safe to ignore.
        }
    }

    private static String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v.trim();
        }
        return "";
    }

    private static String trimTrailingSlash(String raw) {
        if (raw == null) return "";
        String cleaned = raw.trim();
        while (cleaned.endsWith("/")) {
            cleaned = cleaned.substring(0, cleaned.length() - 1);
        }
        return cleaned;
    }
}
