package bd.nothighor.domain.document;

import bd.nothighor.domain.member.ChamberParticipant;
import bd.nothighor.security.AccessDeniedException;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/**
 * ENCAPSULATION:
 * Staging record for an AI/OCR-extracted field from BLDI.
 * Enforces the mandatory AI safety guardrail: starts as PENDING and cannot be marked
 * VERIFIED except by an authorized reviewer from the same chamber.
 */
public final class ExtractedField {
    private final UUID id;
    private final String fieldName;
    private final String extractedValue;
    private final int sourcePage;
    private final double confidenceScore;
    private final String modelVersion;
    private ReviewStatus reviewStatus;
    private UUID reviewedBy;
    private Instant reviewedAt;

    public ExtractedField(
            String fieldName,
            String extractedValue,
            int sourcePage,
            double confidenceScore,
            String modelVersion) {
        if (sourcePage < 1) {
            throw new IllegalArgumentException("sourcePage must be >= 1");
        }
        if (confidenceScore < 0.0 || confidenceScore > 1.0) {
            throw new IllegalArgumentException("confidenceScore must be between 0.0 and 1.0");
        }
        this.id = UUID.randomUUID();
        this.fieldName = Objects.requireNonNull(fieldName);
        this.extractedValue = Objects.requireNonNull(extractedValue);
        this.sourcePage = sourcePage;
        this.confidenceScore = confidenceScore;
        this.modelVersion = modelVersion == null ? "bldi-ocr-v2.1" : modelVersion;
        // Guardrail: AI output is NEVER verified automatically
        this.reviewStatus = ReviewStatus.PENDING;
    }

    public void verify(ChamberParticipant reviewer, LegalDocument parentDoc) {
        parentDoc.assertSameChamber(reviewer.getOrganizationId());
        if (!reviewer.canApproveDocument(parentDoc)) {
            throw new AccessDeniedException("Role " + reviewer.getRoleType() + " cannot verify AI extractions.");
        }
        this.reviewStatus = ReviewStatus.VERIFIED;
        this.reviewedBy = reviewer.getId();
        this.reviewedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getFieldName() { return fieldName; }
    public String getExtractedValue() { return extractedValue; }
    public int getSourcePage() { return sourcePage; }
    public double getConfidenceScore() { return confidenceScore; }
    public String getModelVersion() { return modelVersion; }
    public ReviewStatus getReviewStatus() { return reviewStatus; }
    public UUID getReviewedBy() { return reviewedBy; }
    public Instant getReviewedAt() { return reviewedAt; }
}
