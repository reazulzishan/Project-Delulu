import { supabaseClient } from "@/lib/supabase/client";

export const documentsDatabaseService = {
  async listCaseDocuments(organizationId: string, caseId: string) {
    const { data, error } = await supabaseClient
      .from("documents")
      .select("*, document_versions(*), document_tags(tag)")
      .eq("organization_id", organizationId)
      .eq("case_id", caseId)
      .is("deleted_at", null)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  },

  async getSignedDownloadUrl(storageKey: string, expiresInSeconds = 300) {
    const { data, error } = await supabaseClient.storage
      .from((process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "nothighor-documents"))
      .createSignedUrl(storageKey, expiresInSeconds);
    if (error) throw new Error(error.message);
    return data.signedUrl;
  },
};
