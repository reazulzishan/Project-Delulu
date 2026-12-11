package bd.nothighor.bldi;

import bd.nothighor.domain.document.ExtractedField;
import bd.nothighor.domain.document.LegalDocument;
import bd.nothighor.domain.document.PleadingDocument;
import java.util.List;

/**
 * POLYMORPHISM:
 * Extracts Pleading Type, Statutory Section, and Suit Valuation BDT from PleadingDocument.
 */
public final class PleadingBldiProcessor implements BldiDocumentProcessor {
    @Override
    public boolean supports(LegalDocument document) {
        return document instanceof PleadingDocument;
    }

    @Override
    public List<ExtractedField> extractEntities(LegalDocument document) {
        PleadingDocument pleading = (PleadingDocument) document;
        return List.of(
            new ExtractedField("pleading_type", pleading.getPleadingType(), 1, 0.97, processorEngineName()),
            new ExtractedField("statutory_section", pleading.getStatutorySection(), 1, 0.95, processorEngineName()),
            new ExtractedField("valuation_bdt", pleading.getSuitValuationBdt().toPlainString(), 2, 0.93, processorEngineName())
        );
    }

    @Override
    public String processorEngineName() {
        return "bldi-pleading-parser-v2.1";
    }
}
