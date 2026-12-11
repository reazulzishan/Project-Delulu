import { supabaseClient } from "@/lib/supabase/client";

export const casesDatabaseService = {
  async listByOrganization(organizationId: string) {
    const { data, error } = await supabaseClient
      .from("cases")
      .select("*, clients(full_name)")
      .eq("organization_id", organizationId)
      .is("deleted_at", null)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  },

  async assignMember(payload: {
    organizationId: string;
    caseId: string;
    userId: string;
    assignmentRole: "LEAD_LAWYER" | "JUNIOR_LAWYER" | "MUHURI" | "STAFF";
    assignedBy: string;
  }) {
    const { data, error } = await supabaseClient
      .from("case_assignments")
      .upsert(
        {
          organization_id: payload.organizationId,
          case_id: payload.caseId,
          user_id: payload.userId,
          assignment_role: payload.assignmentRole,
          is_active: true,
          assigned_by: payload.assignedBy,
        },
        { onConflict: "case_id,user_id,assignment_role" }
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  },
};
