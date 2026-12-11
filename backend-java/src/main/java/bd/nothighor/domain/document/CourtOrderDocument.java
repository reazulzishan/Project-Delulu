package bd.nothighor.domain.document;

import java.time.LocalDate;
import java.util.UUID;

/**
 * INHERITANCE + POLYMORPHISM:
 * Court Order Sheet / Judgment carrying court forum, order number, and next fixed hearing date.
 */
public final class CourtOrderDocument extends LegalDocument {
    private final String courtName;
    private final String orderNumber;
    private final LocalDate nextHearingDate;

    public CourtOrderDocument(
            UUID id,
            UUID organizationId,
            UUID caseId,
            String documentName,
            String rawBilingualContent,
            UUID uploadedBy,
            String courtName,
            String orderNumber,
            LocalDate nextHearingDate) {
        super(id, organizationId, caseId, documentName, "Court Order", rawBilingualContent, false, uploadedBy);
        this.courtName = courtName;
        this.orderNumber = orderNumber;
        this.nextHearingDate = nextHearingDate;
    }

    public String getCourtName() { return courtName; }
    public String getOrderNumber() { return orderNumber; }
    public LocalDate getNextHearingDate() { return nextHearingDate; }

    @Override
    public String buildStatutoryCitationBadge() {
        return courtName + " · Order #" + orderNumber + " · Next Date: " + nextHearingDate;
    }

    @Override
    public String describeDomainRole() {
        return "CourtOrderDocument (Order #" + orderNumber + ")";
    }
}
