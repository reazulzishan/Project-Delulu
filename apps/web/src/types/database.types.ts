export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          actor_id: string | null
          case_id: string | null
          created_at: string
          details: Json | null
          entity_id: string
          entity_type: string
          id: string
          organization_id: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          case_id?: string | null
          created_at?: string
          details?: Json | null
          entity_id: string
          entity_type: string
          id?: string
          organization_id: string
          summary: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          case_id?: string | null
          created_at?: string
          details?: Json | null
          entity_id?: string
          entity_type?: string
          id?: string
          organization_id?: string
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_model_versions: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          provider: string
          purpose: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          provider: string
          purpose: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          provider?: string
          purpose?: string
        }
        Relationships: []
      }
      ai_processing_logs: {
        Row: {
          created_at: string
          details: Json | null
          duration_ms: number | null
          id: string
          job_id: string | null
          model_version_id: string | null
          organization_id: string
          stage: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: Json | null
          duration_ms?: number | null
          id?: string
          job_id?: string | null
          model_version_id?: string | null
          organization_id: string
          stage: string
          status: string
        }
        Update: {
          created_at?: string
          details?: Json | null
          duration_ms?: number | null
          id?: string
          job_id?: string | null
          model_version_id?: string | null
          organization_id?: string
          stage?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_processing_logs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "document_processing_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_processing_logs_model_version_id_fkey"
            columns: ["model_version_id"]
            isOneToOne: false
            referencedRelation: "ai_model_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_processing_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          organization_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          organization_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          organization_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      case_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          assignment_role: string
          case_id: string
          id: string
          is_active: boolean
          organization_id: string
          unassigned_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          assignment_role: string
          case_id: string
          id?: string
          is_active?: boolean
          organization_id: string
          unassigned_at?: string | null
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          assignment_role?: string
          case_id?: string
          id?: string
          is_active?: boolean
          organization_id?: string
          unassigned_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_assignments_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_assignments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      case_events: {
        Row: {
          case_id: string
          created_at: string
          created_by: string | null
          description: string | null
          event_date: string
          event_type: string
          id: string
          organization_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date?: string
          event_type: string
          id?: string
          organization_id: string
          title: string
        }
        Update: {
          case_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date?: string
          event_type?: string
          id?: string
          organization_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_events_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      case_notes: {
        Row: {
          author_id: string
          body: string
          case_id: string
          created_at: string
          id: string
          is_pinned: boolean
          organization_id: string
          title: string | null
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          case_id: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          organization_id: string
          title?: string | null
          updated_at?: string
          visibility?: string
        }
        Update: {
          author_id?: string
          body?: string
          case_id?: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          organization_id?: string
          title?: string | null
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_notes_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_notes_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      case_parties: {
        Row: {
          address: string | null
          case_id: string
          contact_info: string | null
          created_at: string
          deleted_at: string | null
          id: string
          is_our_client: boolean
          linked_client_id: string | null
          name: string
          name_bn: string | null
          notes: string | null
          organization_id: string
          party_type: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          case_id: string
          contact_info?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_our_client?: boolean
          linked_client_id?: string | null
          name: string
          name_bn?: string | null
          notes?: string | null
          organization_id: string
          party_type?: string
          role: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          case_id?: string
          contact_info?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_our_client?: boolean
          linked_client_id?: string | null
          name?: string
          name_bn?: string | null
          notes?: string | null
          organization_id?: string
          party_type?: string
          role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_parties_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_parties_linked_client_id_fkey"
            columns: ["linked_client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_parties_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      case_status_history: {
        Row: {
          case_id: string
          changed_at: string
          changed_by: string | null
          id: string
          new_status: string
          organization_id: string
          previous_status: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          case_id: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_status: string
          organization_id: string
          previous_status?: string | null
          reason?: string | null
        }
        Update: {
          case_id?: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_status?: string
          organization_id?: string
          previous_status?: string | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "case_status_history_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_status_history_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      case_statuses: {
        Row: {
          code: string
          id: string
          is_terminal: boolean
          name: string
          name_bn: string | null
          organization_id: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          code: string
          id?: string
          is_terminal?: boolean
          name: string
          name_bn?: string | null
          organization_id?: string | null
          sort_order?: number
        }
        Update: {
          code?: string
          id?: string
          is_terminal?: boolean
          name?: string
          name_bn?: string | null
          organization_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "case_statuses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      cases: {
        Row: {
          additional_reference: string | null
          applicable_acts: string | null
          archived_at: string | null
          assigned_lawyer_id: string | null
          assigned_muhuri_id: string | null
          case_category: string | null
          case_nature: string | null
          case_number: string
          case_type: string
          client_id: string
          court_district: string | null
          court_id: string | null
          court_location_id: string | null
          court_name: string
          court_tier: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          filing_date: string | null
          id: string
          internal_reference: string | null
          is_private: boolean
          next_hearing_date: string | null
          opposing_counsel: string | null
          opposing_party: string | null
          organization_id: string
          practice_area_id: string | null
          priority: string
          stage: string
          status: string
          tags: string[]
          title: string
          title_bn: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additional_reference?: string | null
          applicable_acts?: string | null
          archived_at?: string | null
          assigned_lawyer_id?: string | null
          assigned_muhuri_id?: string | null
          case_category?: string | null
          case_nature?: string | null
          case_number: string
          case_type?: string
          client_id: string
          court_district?: string | null
          court_id?: string | null
          court_location_id?: string | null
          court_name: string
          court_tier?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          filing_date?: string | null
          id?: string
          internal_reference?: string | null
          is_private?: boolean
          next_hearing_date?: string | null
          opposing_counsel?: string | null
          opposing_party?: string | null
          organization_id: string
          practice_area_id?: string | null
          priority?: string
          stage?: string
          status?: string
          tags?: string[]
          title: string
          title_bn?: string | null
          updated_at?: string
        }
        Update: {
          additional_reference?: string | null
          applicable_acts?: string | null
          archived_at?: string | null
          assigned_lawyer_id?: string | null
          assigned_muhuri_id?: string | null
          case_category?: string | null
          case_nature?: string | null
          case_number?: string
          case_type?: string
          client_id?: string
          court_district?: string | null
          court_id?: string | null
          court_location_id?: string | null
          court_name?: string
          court_tier?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          filing_date?: string | null
          id?: string
          internal_reference?: string | null
          is_private?: boolean
          next_hearing_date?: string | null
          opposing_counsel?: string | null
          opposing_party?: string | null
          organization_id?: string
          practice_area_id?: string | null
          priority?: string
          stage?: string
          status?: string
          tags?: string[]
          title?: string
          title_bn?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cases_assigned_lawyer_id_fkey"
            columns: ["assigned_lawyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_assigned_muhuri_id_fkey"
            columns: ["assigned_muhuri_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_court_id_fkey"
            columns: ["court_id"]
            isOneToOne: false
            referencedRelation: "courts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_court_location_id_fkey"
            columns: ["court_location_id"]
            isOneToOne: false
            referencedRelation: "court_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cases_practice_area_id_fkey"
            columns: ["practice_area_id"]
            isOneToOne: false
            referencedRelation: "practice_areas"
            referencedColumns: ["id"]
          },
        ]
      }
      client_addresses: {
        Row: {
          address_line: string
          address_type: string
          client_id: string
          created_at: string
          district: string | null
          id: string
          is_primary: boolean
          organization_id: string
          postal_code: string | null
          thana: string | null
        }
        ComputedFields: never
        Insert: {
          address_line: string
          address_type?: string
          client_id: string
          created_at?: string
          district?: string | null
          id?: string
          is_primary?: boolean
          organization_id: string
          postal_code?: string | null
          thana?: string | null
        }
        Update: {
          address_line?: string
          address_type?: string
          client_id?: string
          created_at?: string
          district?: string | null
          id?: string
          is_primary?: boolean
          organization_id?: string
          postal_code?: string | null
          thana?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_addresses_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_addresses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      client_communications: {
        Row: {
          channel: string
          client_id: string
          communicated_at: string
          created_at: string
          id: string
          organization_id: string
          recorded_by: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          client_id: string
          communicated_at?: string
          created_at?: string
          id?: string
          organization_id: string
          recorded_by: string
          summary: string
        }
        Update: {
          channel?: string
          client_id?: string
          communicated_at?: string
          created_at?: string
          id?: string
          organization_id?: string
          recorded_by?: string
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_communications_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_communications_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_communications_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_contacts: {
        Row: {
          client_id: string
          contact_type: string
          contact_value: string
          created_at: string
          id: string
          is_primary: boolean
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          contact_type: string
          contact_value: string
          created_at?: string
          id?: string
          is_primary?: boolean
          organization_id: string
        }
        Update: {
          client_id?: string
          contact_type?: string
          contact_value?: string
          created_at?: string
          id?: string
          is_primary?: boolean
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_contacts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      client_documents: {
        Row: {
          client_id: string
          created_at: string
          document_id: string
          id: string
          organization_id: string
          relationship_type: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          document_id: string
          id?: string
          organization_id: string
          relationship_type?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          document_id?: string
          id?: string
          organization_id?: string
          relationship_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_documents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_documents_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      client_notes: {
        Row: {
          author_id: string
          client_id: string
          created_at: string
          id: string
          is_private: boolean
          note: string
          organization_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          client_id: string
          created_at?: string
          id?: string
          is_private?: boolean
          note: string
          organization_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          client_id?: string
          created_at?: string
          id?: string
          is_private?: boolean
          note?: string
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_notes_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          address: string | null
          client_type: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          email: string | null
          full_name: string
          full_name_bn: string | null
          id: string
          nid_number: string | null
          notes: string | null
          organization_id: string
          phone: string | null
          portal_user_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          client_type?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          full_name: string
          full_name_bn?: string | null
          id?: string
          nid_number?: string | null
          notes?: string | null
          organization_id: string
          phone?: string | null
          portal_user_id?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          client_type?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          full_name?: string
          full_name_bn?: string | null
          id?: string
          nid_number?: string | null
          notes?: string | null
          organization_id?: string
          phone?: string | null
          portal_user_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clients_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clients_portal_user_id_fkey"
            columns: ["portal_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_members: {
        Row: {
          conversation_id: string
          id: string
          joined_at: string
          organization_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          id?: string
          joined_at?: string
          organization_id: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          id?: string
          joined_at?: string
          organization_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_members_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          case_id: string | null
          created_at: string
          created_by: string
          id: string
          is_direct: boolean
          organization_id: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          case_id?: string | null
          created_at?: string
          created_by: string
          id?: string
          is_direct?: boolean
          organization_id: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          case_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          is_direct?: boolean
          organization_id?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      court_locations: {
        Row: {
          building: string | null
          court_id: string
          created_at: string
          floor: string | null
          id: string
          room_or_bench: string
        }
        ComputedFields: never
        Insert: {
          building?: string | null
          court_id: string
          created_at?: string
          floor?: string | null
          id?: string
          room_or_bench: string
        }
        Update: {
          building?: string | null
          court_id?: string
          created_at?: string
          floor?: string | null
          id?: string
          room_or_bench?: string
        }
        Relationships: [
          {
            foreignKeyName: "court_locations_court_id_fkey"
            columns: ["court_id"]
            isOneToOne: false
            referencedRelation: "courts"
            referencedColumns: ["id"]
          },
        ]
      }
      court_types: {
        Row: {
          code: string
          hierarchy_level: number
          id: string
          name: string
          name_bn: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          hierarchy_level?: number
          id?: string
          name: string
          name_bn?: string | null
        }
        Update: {
          code?: string
          hierarchy_level?: number
          id?: string
          name?: string
          name_bn?: string | null
        }
        Relationships: []
      }
      courts: {
        Row: {
          court_type_id: string | null
          created_at: string
          district: string | null
          id: string
          is_system: boolean
          name: string
          name_bn: string | null
          organization_id: string | null
        }
        ComputedFields: never
        Insert: {
          court_type_id?: string | null
          created_at?: string
          district?: string | null
          id?: string
          is_system?: boolean
          name: string
          name_bn?: string | null
          organization_id?: string | null
        }
        Update: {
          court_type_id?: string | null
          created_at?: string
          district?: string | null
          id?: string
          is_system?: boolean
          name?: string
          name_bn?: string | null
          organization_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courts_court_type_id_fkey"
            columns: ["court_type_id"]
            isOneToOne: false
            referencedRelation: "court_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          document_id: string
          id: string
          ip_address: string | null
          metadata_json: Json | null
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          document_id: string
          id?: string
          ip_address?: string | null
          metadata_json?: Json | null
          organization_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          document_id?: string
          id?: string
          ip_address?: string | null
          metadata_json?: Json | null
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_audit_logs_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_categories: {
        Row: {
          code: string
          created_at: string
          id: string
          is_system: boolean
          name: string
          name_bn: string | null
          organization_id: string | null
          subtypes: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_system?: boolean
          name: string
          name_bn?: string | null
          organization_id?: string | null
          subtypes?: NonNullable<Json>
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_system?: boolean
          name?: string
          name_bn?: string | null
          organization_id?: string | null
          subtypes?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "document_categories_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_embeddings: {
        Row: {
          chunk_index: number
          chunk_text: string
          created_at: string
          document_id: string
          document_version_id: string
          embedding: string
          id: string
          model_version: string
          organization_id: string
          page_number: number
        }
        ComputedFields: never
        Insert: {
          chunk_index?: number
          chunk_text: string
          created_at?: string
          document_id: string
          document_version_id: string
          embedding: string
          id?: string
          model_version?: string
          organization_id: string
          page_number?: number
        }
        Update: {
          chunk_index?: number
          chunk_text?: string
          created_at?: string
          document_id?: string
          document_version_id?: string
          embedding?: string
          id?: string
          model_version?: string
          organization_id?: string
          page_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "document_embeddings_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_embeddings_document_version_id_fkey"
            columns: ["document_version_id"]
            isOneToOne: false
            referencedRelation: "document_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_embeddings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_extractions: {
        Row: {
          bounding_box: Json | null
          confidence_score: number
          created_at: string
          document_id: string
          document_version_id: string
          extracted_value: string
          field_name: string
          id: string
          model_version: string
          organization_id: string
          page_number: number
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
        }
        ComputedFields: never
        Insert: {
          bounding_box?: Json | null
          confidence_score?: number
          created_at?: string
          document_id: string
          document_version_id: string
          extracted_value: string
          field_name: string
          id?: string
          model_version?: string
          organization_id: string
          page_number?: number
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Update: {
          bounding_box?: Json | null
          confidence_score?: number
          created_at?: string
          document_id?: string
          document_version_id?: string
          extracted_value?: string
          field_name?: string
          id?: string
          model_version?: string
          organization_id?: string
          page_number?: number
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_extractions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_extractions_document_version_id_fkey"
            columns: ["document_version_id"]
            isOneToOne: false
            referencedRelation: "document_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_extractions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_extractions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      document_files: {
        Row: {
          checksum_sha256: string
          created_at: string
          document_id: string
          document_version_id: string
          file_role: string
          file_size: number
          id: string
          malware_scan_status: string
          mime_type: string
          organization_id: string
          storage_key: string
        }
        ComputedFields: never
        Insert: {
          checksum_sha256: string
          created_at?: string
          document_id: string
          document_version_id: string
          file_role?: string
          file_size: number
          id?: string
          malware_scan_status?: string
          mime_type: string
          organization_id: string
          storage_key: string
        }
        Update: {
          checksum_sha256?: string
          created_at?: string
          document_id?: string
          document_version_id?: string
          file_role?: string
          file_size?: number
          id?: string
          malware_scan_status?: string
          mime_type?: string
          organization_id?: string
          storage_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_files_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_files_document_version_id_fkey"
            columns: ["document_version_id"]
            isOneToOne: false
            referencedRelation: "document_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_files_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_pages: {
        Row: {
          confidence_score: number
          corrected_text: string | null
          created_at: string
          document_id: string
          document_version_id: string
          embedding: string | null
          extracted_text: string
          id: string
          language_detected: string
          organization_id: string
          page_number: number
          preview_storage_key: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confidence_score?: number
          corrected_text?: string | null
          created_at?: string
          document_id: string
          document_version_id: string
          embedding?: string | null
          extracted_text?: string
          id?: string
          language_detected?: string
          organization_id: string
          page_number: number
          preview_storage_key?: string | null
          updated_at?: string
        }
        Update: {
          confidence_score?: number
          corrected_text?: string | null
          created_at?: string
          document_id?: string
          document_version_id?: string
          embedding?: string | null
          extracted_text?: string
          id?: string
          language_detected?: string
          organization_id?: string
          page_number?: number
          preview_storage_key?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_pages_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_pages_document_version_id_fkey"
            columns: ["document_version_id"]
            isOneToOne: false
            referencedRelation: "document_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_pages_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_permissions: {
        Row: {
          can_approve: boolean
          can_delete: boolean
          can_download: boolean
          can_edit: boolean
          can_view: boolean
          created_at: string
          document_id: string
          granted_by: string
          id: string
          organization_id: string
          role: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          can_approve?: boolean
          can_delete?: boolean
          can_download?: boolean
          can_edit?: boolean
          can_view?: boolean
          created_at?: string
          document_id: string
          granted_by: string
          id?: string
          organization_id: string
          role?: string | null
          user_id?: string | null
        }
        Update: {
          can_approve?: boolean
          can_delete?: boolean
          can_download?: boolean
          can_edit?: boolean
          can_view?: boolean
          created_at?: string
          document_id?: string
          granted_by?: string
          id?: string
          organization_id?: string
          role?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_permissions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_permissions_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_permissions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      document_processing_jobs: {
        Row: {
          completed_at: string | null
          created_at: string
          document_id: string
          document_version_id: string
          error_message: string | null
          id: string
          job_type: string
          organization_id: string
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          document_id: string
          document_version_id: string
          error_message?: string | null
          id?: string
          job_type?: string
          organization_id: string
          started_at?: string | null
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          document_id?: string
          document_version_id?: string
          error_message?: string | null
          id?: string
          job_type?: string
          organization_id?: string
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_processing_jobs_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_processing_jobs_document_version_id_fkey"
            columns: ["document_version_id"]
            isOneToOne: false
            referencedRelation: "document_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_processing_jobs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_reviews: {
        Row: {
          comments: string | null
          created_at: string
          decision: string
          document_id: string
          document_version_id: string
          id: string
          organization_id: string
          reviewer_id: string
        }
        ComputedFields: never
        Insert: {
          comments?: string | null
          created_at?: string
          decision: string
          document_id: string
          document_version_id: string
          id?: string
          organization_id: string
          reviewer_id: string
        }
        Update: {
          comments?: string | null
          created_at?: string
          decision?: string
          document_id?: string
          document_version_id?: string
          id?: string
          organization_id?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_reviews_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_reviews_document_version_id_fkey"
            columns: ["document_version_id"]
            isOneToOne: false
            referencedRelation: "document_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_reviews_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      document_shares: {
        Row: {
          can_download: boolean
          created_at: string
          created_by: string
          document_id: string
          expires_at: string | null
          id: string
          organization_id: string
          revoked_at: string | null
          share_token_hash: string | null
          shared_with_email: string | null
          shared_with_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          can_download?: boolean
          created_at?: string
          created_by: string
          document_id: string
          expires_at?: string | null
          id?: string
          organization_id: string
          revoked_at?: string | null
          share_token_hash?: string | null
          shared_with_email?: string | null
          shared_with_user_id?: string | null
        }
        Update: {
          can_download?: boolean
          created_at?: string
          created_by?: string
          document_id?: string
          expires_at?: string | null
          id?: string
          organization_id?: string
          revoked_at?: string | null
          share_token_hash?: string | null
          shared_with_email?: string | null
          shared_with_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_shares_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_shares_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_shares_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_shares_shared_with_user_id_fkey"
            columns: ["shared_with_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      document_summaries: {
        Row: {
          case_id: string
          citations: NonNullable<Json>
          compared_document_id: string | null
          created_at: string
          created_by: string
          document_id: string
          id: string
          locale: string
          model_version: string
          organization_id: string
          summary_payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          case_id: string
          citations?: NonNullable<Json>
          compared_document_id?: string | null
          created_at?: string
          created_by: string
          document_id: string
          id?: string
          locale?: string
          model_version?: string
          organization_id: string
          summary_payload: NonNullable<Json>
        }
        Update: {
          case_id?: string
          citations?: NonNullable<Json>
          compared_document_id?: string | null
          created_at?: string
          created_by?: string
          document_id?: string
          id?: string
          locale?: string
          model_version?: string
          organization_id?: string
          summary_payload?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "document_summaries_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_summaries_compared_document_id_fkey"
            columns: ["compared_document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_summaries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_summaries_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_summaries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_tag_assignments: {
        Row: {
          created_at: string
          document_id: string
          id: string
          organization_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_id: string
          id?: string
          organization_id: string
          tag_id: string
        }
        Update: {
          created_at?: string
          document_id?: string
          id?: string
          organization_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_tag_assignments_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_tag_assignments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_tag_assignments_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "document_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      document_tags: {
        Row: {
          created_at: string
          document_id: string
          id: string
          organization_id: string
          tag: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_id: string
          id?: string
          organization_id: string
          tag: string
        }
        Update: {
          created_at?: string
          document_id?: string
          id?: string
          organization_id?: string
          tag?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_tags_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_tags_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_templates: {
        Row: {
          body_template: string
          category: string
          code: string
          created_at: string
          id: string
          is_system: boolean
          locale: string
          name: string
          name_bn: string | null
          organization_id: string | null
          required_fields: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          body_template: string
          category: string
          code: string
          created_at?: string
          id?: string
          is_system?: boolean
          locale?: string
          name: string
          name_bn?: string | null
          organization_id?: string | null
          required_fields?: NonNullable<Json>
        }
        Update: {
          body_template?: string
          category?: string
          code?: string
          created_at?: string
          id?: string
          is_system?: boolean
          locale?: string
          name?: string
          name_bn?: string | null
          organization_id?: string | null
          required_fields?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "document_templates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_versions: {
        Row: {
          checksum_sha256: string
          created_at: string
          document_id: string
          file_size: number
          id: string
          mime_type: string
          notes: string | null
          organization_id: string
          storage_key: string
          uploaded_by: string
          version_label: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          checksum_sha256: string
          created_at?: string
          document_id: string
          file_size: number
          id?: string
          mime_type: string
          notes?: string | null
          organization_id: string
          storage_key: string
          uploaded_by: string
          version_label?: string
          version_number: number
        }
        Update: {
          checksum_sha256?: string
          created_at?: string
          document_id?: string
          file_size?: number
          id?: string
          mime_type?: string
          notes?: string | null
          organization_id?: string
          storage_key?: string
          uploaded_by?: string
          version_label?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_versions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_versions_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          archived_at: string | null
          case_id: string
          category: string
          client_id: string | null
          created_at: string
          created_by: string
          current_version_id: string | null
          current_version_number: number
          deleted_at: string | null
          description: string | null
          document_name: string
          document_type: string
          id: string
          is_restricted: boolean
          lifecycle_status: string
          organization_id: string
          processing_status: string
          review_status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          case_id: string
          category?: string
          client_id?: string | null
          created_at?: string
          created_by: string
          current_version_id?: string | null
          current_version_number?: number
          deleted_at?: string | null
          description?: string | null
          document_name: string
          document_type?: string
          id?: string
          is_restricted?: boolean
          lifecycle_status?: string
          organization_id: string
          processing_status?: string
          review_status?: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          case_id?: string
          category?: string
          client_id?: string | null
          created_at?: string
          created_by?: string
          current_version_id?: string | null
          current_version_number?: number
          deleted_at?: string | null
          description?: string | null
          document_name?: string
          document_type?: string
          id?: string
          is_restricted?: boolean
          lifecycle_status?: string
          organization_id?: string
          processing_status?: string
          review_status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_entries: {
        Row: {
          category: string
          created_at: string
          id: string
          message: string
          organization_id: string
          page_url: string | null
          rating: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          message: string
          organization_id: string
          page_url?: string | null
          rating?: number
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          message?: string
          organization_id?: string
          page_url?: string | null
          rating?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_entries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      generated_documents: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          case_id: string
          created_at: string
          created_by: string
          draft_content: string
          id: string
          missing_fields: NonNullable<Json>
          organization_id: string
          template_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          case_id: string
          created_at?: string
          created_by: string
          draft_content: string
          id?: string
          missing_fields?: NonNullable<Json>
          organization_id: string
          template_id: string
          title: string
          updated_at?: string
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          case_id?: string
          created_at?: string
          created_by?: string
          draft_content?: string
          id?: string
          missing_fields?: NonNullable<Json>
          organization_id?: string
          template_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "generated_documents_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_documents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_documents_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_documents_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      hearings: {
        Row: {
          case_id: string
          court_room: string | null
          created_at: string
          hearing_date: string
          id: string
          next_date: string | null
          organization_id: string
          outcome_notes: string | null
          purpose: string
          recorded_by: string | null
          reminder_sent: boolean
          serial_number: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          court_room?: string | null
          created_at?: string
          hearing_date: string
          id?: string
          next_date?: string | null
          organization_id: string
          outcome_notes?: string | null
          purpose: string
          recorded_by?: string | null
          reminder_sent?: boolean
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          case_id?: string
          court_room?: string | null
          created_at?: string
          hearing_date?: string
          id?: string
          next_date?: string | null
          organization_id?: string
          outcome_notes?: string | null
          purpose?: string
          recorded_by?: string | null
          reminder_sent?: boolean
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hearings_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hearings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hearings_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          organization_id: string
          phone: string | null
          role: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by: string
          organization_id: string
          phone?: string | null
          role: string
          token_hash: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          organization_id?: string
          phone?: string | null
          role?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_bdt: number
          created_at: string
          currency: string
          gateway_reference: string | null
          id: string
          invoice_number: string
          organization_id: string
          paid_at: string | null
          status: string
          subscription_id: string
        }
        ComputedFields: never
        Insert: {
          amount_bdt: number
          created_at?: string
          currency?: string
          gateway_reference?: string | null
          id?: string
          invoice_number: string
          organization_id: string
          paid_at?: string | null
          status?: string
          subscription_id: string
        }
        Update: {
          amount_bdt?: number
          created_at?: string
          currency?: string
          gateway_reference?: string | null
          id?: string
          invoice_number?: string
          organization_id?: string
          paid_at?: string | null
          status?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_document_types: {
        Row: {
          category_code: string | null
          code: string
          id: string
          is_system: boolean
          name: string
          name_bn: string | null
          organization_id: string | null
        }
        ComputedFields: never
        Insert: {
          category_code?: string | null
          code: string
          id?: string
          is_system?: boolean
          name: string
          name_bn?: string | null
          organization_id?: string | null
        }
        Update: {
          category_code?: string | null
          code?: string
          id?: string
          is_system?: boolean
          name?: string
          name_bn?: string | null
          organization_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "legal_document_types_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string
          id: string
          joined_at: string
          organization_id: string
          role: string
          status: string
          suspended_at: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          joined_at?: string
          organization_id: string
          role: string
          status?: string
          suspended_at?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          joined_at?: string
          organization_id?: string
          role?: string
          status?: string
          suspended_at?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          organization_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          organization_id: string
          sender_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          organization_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_delivery_logs: {
        Row: {
          attempted_at: string
          channel: string
          id: string
          notification_id: string
          organization_id: string
          provider_response: Json | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          channel: string
          id?: string
          notification_id: string
          organization_id: string
          provider_response?: Json | null
          status?: string
        }
        Update: {
          attempted_at?: string
          channel?: string
          id?: string
          notification_id?: string
          organization_id?: string
          provider_response?: Json | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_delivery_logs_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_delivery_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          email_enabled: boolean
          hearing_reminder_hours: number
          in_app_enabled: boolean
          sms_enabled: boolean
          updated_at: string
          user_id: string
          whatsapp_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          email_enabled?: boolean
          hearing_reminder_hours?: number
          in_app_enabled?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id: string
          whatsapp_enabled?: boolean
        }
        Update: {
          email_enabled?: boolean
          hearing_reminder_hours?: number
          in_app_enabled?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id?: string
          whatsapp_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          category: string
          channel: string
          created_at: string
          delivery_status: string
          entity_id: string | null
          entity_type: string | null
          id: string
          is_read: boolean
          organization_id: string
          scheduled_for: string | null
          sent_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          category: string
          channel?: string
          created_at?: string
          delivery_status?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean
          organization_id: string
          scheduled_for?: string | null
          sent_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          category?: string
          channel?: string
          created_at?: string
          delivery_status?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean
          organization_id?: string
          scheduled_for?: string | null
          sent_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_roles: {
        Row: {
          code: string
          created_at: string
          id: string
          is_system: boolean
          name: string
          name_bn: string | null
          organization_id: string | null
          permissions: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_system?: boolean
          name: string
          name_bn?: string | null
          organization_id?: string | null
          permissions?: NonNullable<Json>
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_system?: boolean
          name?: string
          name_bn?: string | null
          organization_id?: string | null
          permissions?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "organization_roles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          bar_association: string | null
          created_at: string
          default_locale: string
          district: string | null
          id: string
          is_active: boolean
          name: string
          name_bn: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bar_association?: string | null
          created_at?: string
          default_locale?: string
          district?: string | null
          id?: string
          is_active?: boolean
          name: string
          name_bn?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          bar_association?: string | null
          created_at?: string
          default_locale?: string
          district?: string | null
          id?: string
          is_active?: boolean
          name?: string
          name_bn?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          invoice_id: string | null
          metadata: Json | null
          organization_id: string
          provider: string
          provider_txn_id: string | null
          status: string
          subscription_id: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          invoice_id?: string | null
          metadata?: Json | null
          organization_id: string
          provider: string
          provider_txn_id?: string | null
          status?: string
          subscription_id?: string | null
          verified_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          invoice_id?: string | null
          metadata?: Json | null
          organization_id?: string
          provider?: string
          provider_txn_id?: string | null
          status?: string
          subscription_id?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          code: string
          features: NonNullable<Json>
          id: string
          is_active: boolean
          max_seats: number
          max_storage_mb: number
          monthly_ai_credits: number
          monthly_ocr_pages: number
          name: string
          price_bdt_monthly: number
        }
        ComputedFields: never
        Insert: {
          code: string
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          max_seats?: number
          max_storage_mb?: number
          monthly_ai_credits?: number
          monthly_ocr_pages?: number
          name: string
          price_bdt_monthly?: number
        }
        Update: {
          code?: string
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean
          max_seats?: number
          max_storage_mb?: number
          monthly_ai_credits?: number
          monthly_ocr_pages?: number
          name?: string
          price_bdt_monthly?: number
        }
        Relationships: []
      }
      practice_areas: {
        Row: {
          code: string
          created_at: string
          id: string
          is_system: boolean
          name: string
          name_bn: string | null
          organization_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_system?: boolean
          name: string
          name_bn?: string | null
          organization_id?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_system?: boolean
          name?: string
          name_bn?: string | null
          organization_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "practice_areas_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          full_name_bn: string | null
          id: string
          is_active: boolean
          mfa_enabled: boolean
          phone: string | null
          preferred_locale: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          full_name_bn?: string | null
          id: string
          is_active?: boolean
          mfa_enabled?: boolean
          phone?: string | null
          preferred_locale?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          full_name_bn?: string | null
          id?: string
          is_active?: boolean
          mfa_enabled?: boolean
          phone?: string | null
          preferred_locale?: string
          updated_at?: string
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string
          details: Json | null
          event_type: string
          id: string
          organization_id: string | null
          severity: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: Json | null
          event_type: string
          id?: string
          organization_id?: string | null
          severity?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          details?: Json | null
          event_type?: string
          id?: string
          organization_id?: string | null
          severity?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "security_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "security_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          ai_addon_credits: number
          created_at: string
          current_period_end: string | null
          current_period_start: string
          id: string
          organization_id: string
          payment_provider: string
          plan_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_addon_credits?: number
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string
          id?: string
          organization_id: string
          payment_provider?: string
          plan_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          ai_addon_credits?: number
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string
          id?: string
          organization_id?: string
          payment_provider?: string
          plan_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          id: string
          organization_id: string | null
          setting_key: string
          setting_value: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          organization_id?: string | null
          setting_key: string
          setting_value?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          setting_key?: string
          setting_value?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "system_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      task_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          id: string
          organization_id: string
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          organization_id: string
          task_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          id?: string
          organization_id?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_attachments: {
        Row: {
          created_at: string
          document_id: string | null
          file_name: string
          id: string
          organization_id: string
          storage_key: string | null
          task_id: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_id?: string | null
          file_name: string
          id?: string
          organization_id: string
          storage_key?: string | null
          task_id: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          document_id?: string | null
          file_name?: string
          id?: string
          organization_id?: string
          storage_key?: string | null
          task_id?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_attachments_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_attachments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_attachments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_attachments_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      task_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          organization_id: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          organization_id: string
          task_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          organization_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_comments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assigned_to_id: string | null
          case_id: string
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          document_id: string | null
          due_date: string | null
          hearing_id: string | null
          id: string
          organization_id: string
          priority: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to_id?: string | null
          case_id: string
          completed_at?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          document_id?: string | null
          due_date?: string | null
          hearing_id?: string | null
          id?: string
          organization_id: string
          priority?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to_id?: string | null
          case_id?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          document_id?: string | null
          due_date?: string | null
          hearing_id?: string | null
          id?: string
          organization_id?: string
          priority?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_to_id_fkey"
            columns: ["assigned_to_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_hearing_id_fkey"
            columns: ["hearing_id"]
            isOneToOne: false
            referencedRelation: "hearings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      telemetry_events: {
        Row: {
          created_at: string
          duration_ms: number | null
          event_name: string
          id: string
          metadata_json: Json | null
          organization_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_ms?: number | null
          event_name: string
          id?: string
          metadata_json?: Json | null
          organization_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          duration_ms?: number | null
          event_name?: string
          id?: string
          metadata_json?: Json | null
          organization_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "telemetry_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "telemetry_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_metrics: {
        Row: {
          active_seats: number
          ai_credits_used: number
          id: string
          ocr_pages_used: number
          organization_id: string
          period_month: string
          storage_bytes_used: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_seats?: number
          ai_credits_used?: number
          id?: string
          ocr_pages_used?: number
          organization_id: string
          period_month: string
          storage_bytes_used?: number
          updated_at?: string
        }
        Update: {
          active_seats?: number
          ai_credits_used?: number
          id?: string
          ocr_pages_used?: number
          organization_id?: string
          period_month?: string
          storage_bytes_used?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_metrics_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          cause_list_default_bucket: string
          email_digest: boolean
          locale: string
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cause_list_default_bucket?: string
          email_digest?: boolean
          locale?: string
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cause_list_default_bucket?: string
          email_digest?: boolean
          locale?: string
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_events: {
        Row: {
          actor_id: string | null
          case_id: string | null
          created_at: string
          event_name: string
          id: string
          organization_id: string
          payload: NonNullable<Json>
          task_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          case_id?: string | null
          created_at?: string
          event_name: string
          id?: string
          organization_id: string
          payload?: NonNullable<Json>
          task_id?: string | null
        }
        Update: {
          actor_id?: string | null
          case_id?: string | null
          created_at?: string
          event_name?: string
          id?: string
          organization_id?: string
          payload?: NonNullable<Json>
          task_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workflow_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_events_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_chamber_invitation: { Args: { p_token: string }; Returns: Json }
      create_chamber_for_user: {
        Args: {
          p_bar_association?: string
          p_district?: string
          p_name: string
          p_name_bn?: string
        }
        Returns: Json
      }
      create_chamber_invitation: {
        Args: {
          p_email: string
          p_org_id: string
          p_phone?: string
          p_role: string
        }
        Returns: Json
      }
      record_hearing_outcome: {
        Args: {
          p_hearing_id: string
          p_next_court_room?: string
          p_next_date?: string
          p_next_purpose?: string
          p_outcome_notes: string
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
