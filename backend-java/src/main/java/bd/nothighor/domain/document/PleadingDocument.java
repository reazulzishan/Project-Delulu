package bd.nothighor.domain.document;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * INHERITANCE + POLYMORPHISM:
 * Advocate Pleading / Statutory Legal Notice (Plaint, Written Statement, s.138 NI Act Notice).
 * Supports Advocate-restricted confidentiality gates.
 */
public final class PleadingDocument extends LegalDocument {
    private final String pleadingType;
    private final String statutorySection;
    private final BigDecimal suitValuationBdt;

    public PleadingDocument(
            UUID id,
            UUID organizationId,
            UUID caseId,
            String documentName,
            String rawBilingualContent,
            boolean advocateRestricted,
            UUID uploadedBy,
            String pleadingType,
            String statutorySection,
            BigDecimal suitValuationBdt) {
        super(id, organizationId, caseId, documentName, "Case Pleading", rawBilingualContent, advocateRestricted, uploadedBy);
        this.pleadingType = pleadingType;
        this.statutorySection = statutorySection;
        this.suitValuationBdt = suitValuationBdt == null ? BigDecimal.ZERO : suitValuationBdt;
    }

    public String getPleadingType() { return pleadingType; }
    public String getStatutorySection() { return statutorySection; }
    public BigDecimal getSuitValuationBdt() { return suitValuationBdt; }

    @Override
    public String buildStatutoryCitationBadge() {
        return pleadingType + " · " + statutorySection + " · BDT " + suitValuationBdt.toPlainString();
    }

    @Override
    public String describeDomainRole() {
        return "PleadingDocument (" + pleadingType + ", restricted=" + isAdvocateRestricted() + ")";
    }
}
