package bd.nothighor.domain.document;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Objects;
import java.util.UUID;

/**
 * ENCAPSULATION:
 * Immutable LDMS document version storing private UUID object storage key
 * and SHA-256 cryptographic checksum. Never exposes mutable state or raw filenames as keys.
 */
public final class DocumentVersion {
    private final UUID versionId;
    private final int versionNumber;
    private final String storageKey;
    private final String mimeType;
    private final long fileSizeBytes;
    private final String checksumSha256;
    private final UUID uploadedBy;
    private final Instant createdAt;

    public DocumentVersion(
            UUID organizationId,
            UUID caseId,
            UUID documentId,
            int versionNumber,
            String mimeType,
            byte[] contentBytes,
            UUID uploadedBy) {
        if (versionNumber < 1) {
            throw new IllegalArgumentException("Version number must be >= 1");
        }
        Objects.requireNonNull(organizationId);
        Objects.requireNonNull(caseId);
        Objects.requireNonNull(documentId);
        Objects.requireNonNull(contentBytes);

        this.versionId = UUID.randomUUID();
        this.versionNumber = versionNumber;
        String ext = "application/pdf".equalsIgnoreCase(mimeType) ? "pdf" : "bin";
        this.storageKey = String.format(
            "organizations/%s/cases/%s/documents/%s/versions/v%03d.%s",
            organizationId, caseId, documentId, versionNumber, ext
        );
        this.mimeType = mimeType == null ? "application/pdf" : mimeType;
        this.fileSizeBytes = contentBytes.length;
        this.checksumSha256 = sha256Hex(contentBytes);
        this.uploadedBy = Objects.requireNonNull(uploadedBy);
        this.createdAt = Instant.now();
    }

    public static String sha256Hex(byte[] bytes) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(bytes));
        } catch (Exception e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }

    public static byte[] sampleBytes(String text) {
        return text.getBytes(StandardCharsets.UTF_8);
    }

    public UUID getVersionId() { return versionId; }
    public int getVersionNumber() { return versionNumber; }
    public String getStorageKey() { return storageKey; }
    public String getMimeType() { return mimeType; }
    public long getFileSizeBytes() { return fileSizeBytes; }
    public String getChecksumSha256() { return checksumSha256; }
    public UUID getUploadedBy() { return uploadedBy; }
    public Instant getCreatedAt() { return createdAt; }
}
