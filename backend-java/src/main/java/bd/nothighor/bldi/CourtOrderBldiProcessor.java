package bd.nothighor.bldi;

import bd.nothighor.domain.document.CourtOrderDocument;
import bd.nothighor.domain.document.ExtractedField;
import bd.nothighor.domain.document.LegalDocument;
import java.util.List;

/**
 * POLYMORPHISM:
 * Extracts Court Name, Order Number, and Next Fixed Hearing Date from CourtOrderDocument.
 */
public final class CourtOrderBldiProcessor implements BldiDocumentProcessor {
    @Override
    public boolean supports(LegalDocument document) {
        return document instanceof CourtOrderDocument;
    }

    @Override
    public List<ExtractedField> extractEntities(LegalDocument document) {
        CourtOrderDocument order = (CourtOrderDocument) document;
        return List.of(
            new ExtractedField("court_name", order.getCourtName(), 1, 0.99, processorEngineName()),
            new ExtractedField("order_number", order.getOrderNumber(), 2, 0.96, processorEngineName()),
            new ExtractedField("next_hearing_date", order.getNextHearingDate().toString(), 2, 0.94, processorEngineName())
        );
    }

    @Override
    public String processorEngineName() {
        return "bldi-order-sheet-ocr-v2.1";
    }
}
