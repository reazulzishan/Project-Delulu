package bd.nothighor.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * ENCAPSULATION:
 * Encapsulates HMAC-SHA256 JWT token signing, tamper detection, and
 * short-lived presigned LDMS download URL verification.
 * Private secret key material is never exposed outside this class.
 */
public final class JwtAuthGuard {
    private final byte[] secretBytes;

    public JwtAuthGuard(String rawSecret) {
        if (rawSecret == null || rawSecret.length() < 16) {
            throw new IllegalArgumentException("JWT secret must be at least 16 characters");
        }
        this.secretBytes = rawSecret.getBytes(StandardCharsets.UTF_8);
    }

    public record TokenClaims(UUID participantId, UUID organizationId, String role, long expiresEpochSec) {}

    public String issueToken(UUID participantId, UUID organizationId, String role, long ttlSeconds) {
        long exp = Instant.now().getEpochSecond() + ttlSeconds;
        String header = b64Url("{\"alg\":\"HS256\",\"typ\":\"JWT\"}");
        String payload = b64Url(
            participantId + "|" + organizationId + "|" + role + "|" + exp
        );
        String sig = signHmac(header + "." + payload);
        return header + "." + payload + "." + sig;
    }

    public TokenClaims verifyBearerHeader(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new UnauthorizedException("Missing Bearer authentication token (401)");
        }
        return verifyToken(authorizationHeader.substring("Bearer ".length()).trim());
    }

    public TokenClaims verifyToken(String token) {
        if (token == null || token.isBlank()) {
            throw new UnauthorizedException("Empty authentication token");
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            throw new UnauthorizedException("Malformed JWT structure");
        }
        String expectedSig = signHmac(parts[0] + "." + parts[1]);
        if (!MessageDigest.isEqual(
                expectedSig.getBytes(StandardCharsets.UTF_8),
                parts[2].getBytes(StandardCharsets.UTF_8))) {
            throw new UnauthorizedException("Tampered JWT signature rejected (401)");
        }
        String decoded = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        String[] fields = decoded.split("\\|");
        if (fields.length != 4) {
            throw new UnauthorizedException("Invalid JWT claims payload");
        }
        long exp = Long.parseLong(fields[3]);
        if (Instant.now().getEpochSecond() > exp) {
            throw new UnauthorizedException("Expired JWT token");
        }
        return new TokenClaims(
            UUID.fromString(fields[0]),
            UUID.fromString(fields[1]),
            fields[2],
            exp
        );
    }

    public String issuePresignedDownloadToken(UUID organizationId, UUID documentId, String storageKey, long ttlSeconds) {
        long exp = Instant.now().getEpochSecond() + ttlSeconds;
        String payload = b64Url(organizationId + "|" + documentId + "|" + storageKey + "|" + exp);
        return payload + "." + signHmac(payload);
    }

    public String verifyPresignedDownloadToken(String signedToken, UUID requesterOrganizationId) {
        if (signedToken == null || !signedToken.contains(".")) {
            throw new AccessDeniedException("Invalid presigned URL signature");
        }
        String[] parts = signedToken.split("\\.");
        if (parts.length != 2) {
            throw new AccessDeniedException("Malformed presigned URL token");
        }
        String expected = signHmac(parts[0]);
        if (!MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                parts[1].getBytes(StandardCharsets.UTF_8))) {
            throw new AccessDeniedException("Tampered presigned download signature");
        }
        String raw = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
        String[] fields = raw.split("\\|");
        UUID tokenOrg = UUID.fromString(fields[0]);
        long exp = Long.parseLong(fields[3]);
        if (Instant.now().getEpochSecond() > exp) {
            throw new AccessDeniedException("Expired presigned download URL cannot serve file");
        }
        if (!tokenOrg.equals(requesterOrganizationId)) {
            throw new AccessDeniedException("Cross-tenant presigned URL access blocked");
        }
        return fields[2];
    }

    private String b64Url(String text) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(text.getBytes(StandardCharsets.UTF_8));
    }

    private String signHmac(String input) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secretBytes, "HmacSHA256"));
            byte[] digest = mac.doFinal(input.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(digest);
        } catch (Exception e) {
            throw new IllegalStateException("HmacSHA256 unavailable", e);
        }
    }
}
