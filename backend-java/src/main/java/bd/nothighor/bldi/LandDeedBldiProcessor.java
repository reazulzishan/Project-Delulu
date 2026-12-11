package bd.nothighor.bldi;

import bd.nothighor.domain.document.ExtractedField;
import bd.nothighor.domain.document.LandDeedDocument;
import bd.nothighor.domain.document.LegalDocument;
import java.util.List;

/**
 * POLYMORPHISM:
 * Extracts Bangla/English land schedule fields (Mouza, RS/BS Khatian, Dag, Area) from LandDeedDocument.
 */
public final class LandDeedBldiProcessor implements BldiDocumentProcessor {
    @Override
    public boolean supports(LegalDocument document) {
        return document instanceof LandDeedDocument;
    }

    @Override
    public List<ExtractedField> extractEntities(LegalDocument document) {
        LandDeedDocument deed = (LandDeedDocument) document;
        return List.of(
            new ExtractedField("document_type", "Saf Kabala Sale Deed", 1, 0.98, processorEngineName()),
            new ExtractedField("mouza", deed.getMouza(), 3, 0.97, processorEngineName()),
            new ExtractedField("rs_khatian", deed.getRsKhatian(), 3, 0.96, processorEngineName()),
            new ExtractedField("bs_khatian", deed.getBsKhatian(), 3, 0.95, processorEngineName()),
            new ExtractedField("dag_number", deed.getDagNumber(), 3, 0.97, processorEngineName())
        );
    }

    @Override
    public String processorEngineName() {
        return "bldi-bangla-land-ocr-v2.1";
    }
}
