package bd.nothighor.bldi;

import bd.nothighor.domain.document.ExtractedField;
import bd.nothighor.domain.document.LegalDocument;
import java.util.List;

/**
 * ABSTRACTION:
 * Strategy interface for Nothighor's Bangla Legal Document Intelligence (BLDI) pipeline.
 * Concrete processors handle Land Deeds, Court Orders, and Statutory Pleadings polymorphically.
 */
public interface BldiDocumentProcessor {
    boolean supports(LegalDocument document);
    List<ExtractedField> extractEntities(LegalDocument document);
    String processorEngineName();
}
