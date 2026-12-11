package bd.nothighor.domain.document;

import java.util.UUID;

/**
 * INHERITANCE + POLYMORPHISM:
 * Bangladeshi Land Document (Saf Kabala Deed, RS/BS Khatian, Namjari Mutation).
 */
public final class LandDeedDocument extends LegalDocument {
    private final String mouza;
    private final String rsKhatian;
    private final String bsKhatian;
    private final String dagNumber;
    private final double landDecimals;

    public LandDeedDocument(
            UUID id,
            UUID organizationId,
            UUID caseId,
            String documentName,
            String rawBilingualContent,
            UUID uploadedBy,
            String mouza,
            String rsKhatian,
            String bsKhatian,
            String dagNumber,
            double landDecimals) {
        super(id, organizationId, caseId, documentName, "Land Document", rawBilingualContent, false, uploadedBy);
        this.mouza = mouza;
        this.rsKhatian = rsKhatian;
        this.bsKhatian = bsKhatian;
        this.dagNumber = dagNumber;
        this.landDecimals = landDecimals;
    }

    public String getMouza() { return mouza; }
    public String getRsKhatian() { return rsKhatian; }
    public String getBsKhatian() { return bsKhatian; }
    public String getDagNumber() { return dagNumber; }
    public double getLandDecimals() { return landDecimals; }

    @Override
    public String buildStatutoryCitationBadge() {
        return String.format(
            "Registration Act 1908, s.17 · Mouza %s · RS %s / BS %s · Dag %s (%.2f dec)",
            mouza, rsKhatian, bsKhatian, dagNumber, landDecimals
        );
    }

    @Override
    public String describeDomainRole() {
        return "LandDeedDocument (" + mouza + ", Dag " + dagNumber + ")";
    }
}
