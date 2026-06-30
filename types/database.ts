// Tipos gerados manualmente a partir de supabase/migrations/001_initial_schema.sql

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      workspaces: {
        Row: {
          id: string;
          clerk_user_id: string;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          clerk_user_id: string;
          name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          clerk_user_id?: string;
          name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          category: string | null;
          phone: string | null;
          normalized_phone: string | null;
          whatsapp_quality: string;
          address: string | null;
          city: string | null;
          rating: number | null;
          reviews_count: number | null;
          website: string | null;
          instagram_url: string | null;
          maps_url: string | null;
          source: string;
          collection_status: string;
          collection_message: string | null;
          instagram: Json;
          website_audit: Json;
          analysis: Json;
          commercial_status: string;
          next_action: string;
          tags: string[];
          confidence_score: number;
          temperature: string | null;
          enrichment_state: string | null;
          last_contact_at: string | null;
          next_follow_up_at: string | null;
          proposal_value: number | null;
          is_duplicate: boolean;
          duplicate_reason: string | null;
          evidence: Json;
          created_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          name: string;
          category?: string | null;
          phone?: string | null;
          normalized_phone?: string | null;
          whatsapp_quality?: string;
          address?: string | null;
          city?: string | null;
          rating?: number | null;
          reviews_count?: number | null;
          website?: string | null;
          instagram_url?: string | null;
          maps_url?: string | null;
          source?: string;
          collection_status?: string;
          collection_message?: string | null;
          instagram?: Json;
          website_audit?: Json;
          analysis?: Json;
          commercial_status?: string;
          next_action?: string;
          tags?: string[];
          confidence_score?: number;
          temperature?: string | null;
          enrichment_state?: string | null;
          last_contact_at?: string | null;
          next_follow_up_at?: string | null;
          proposal_value?: number | null;
          is_duplicate?: boolean;
          duplicate_reason?: string | null;
          evidence?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["leads"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "leads_workspace_id_fkey";
            columns: ["workspace_id"];
            isOneToOne: false;
            referencedRelation: "workspaces";
            referencedColumns: ["id"];
          },
        ];
      };
      search_history: {
        Row: {
          id: string;
          workspace_id: string;
          niche: string;
          city: string;
          total: number;
          without_site: number;
          valid_whatsapp: number;
          high_opportunity: number;
          created_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          niche: string;
          city: string;
          total?: number;
          without_site?: number;
          valid_whatsapp?: number;
          high_opportunity?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["search_history"]["Insert"]>;
        Relationships: [];
      };
      campaigns: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          objective: string;
          offer: string;
          lead_ids: string[];
          status: string;
          created_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          name: string;
          objective?: string;
          offer?: string;
          lead_ids?: string[];
          status?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["campaigns"]["Insert"]>;
        Relationships: [];
      };
      offer_settings: {
        Row: {
          workspace_id: string;
          services: string[];
          base_prices: Json;
          default_tone: string;
          updated_at: string;
        };
        Insert: {
          workspace_id: string;
          services?: string[];
          base_prices?: Json;
          default_tone?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["offer_settings"]["Insert"]>;
        Relationships: [];
      };
      sales_entries: {
        Row: {
          id: string;
          workspace_id: string;
          date: string;
          website_sales: number;
          net_revenue: number;
          note: string | null;
        };
        Insert: {
          id: string;
          workspace_id: string;
          date: string;
          website_sales?: number;
          net_revenue?: number;
          note?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["sales_entries"]["Insert"]>;
        Relationships: [];
      };
      site_projects: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          category: string;
          status: string;
          stack: string;
          project_kind: string | null;
          client: string | null;
          project_value: number | null;
          deadline: string | null;
          started_at: string | null;
          delivery_date: string | null;
          financial_status: string | null;
          local_url: string | null;
          production_url: string | null;
          folder_path: string | null;
          github_url: string | null;
          vercel_url: string | null;
          chatgpt_url: string | null;
          claude_url: string | null;
          gemini_url: string | null;
          prompt: string | null;
          notes: string | null;
          favorite: boolean;
          checklist: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          name: string;
          category?: string;
          status?: string;
          stack?: string;
          project_kind?: string | null;
          client?: string | null;
          project_value?: number | null;
          deadline?: string | null;
          started_at?: string | null;
          delivery_date?: string | null;
          financial_status?: string | null;
          local_url?: string | null;
          production_url?: string | null;
          folder_path?: string | null;
          github_url?: string | null;
          vercel_url?: string | null;
          chatgpt_url?: string | null;
          claude_url?: string | null;
          gemini_url?: string | null;
          prompt?: string | null;
          notes?: string | null;
          favorite?: boolean;
          checklist?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["site_projects"]["Insert"]>;
        Relationships: [];
      };
      lead_interactions: {
        Row: {
          id: string;
          workspace_id: string;
          lead_id: string;
          type: string;
          title: string;
          note: string;
          created_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          lead_id: string;
          type: string;
          title: string;
          note?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lead_interactions"]["Insert"]>;
        Relationships: [];
      };
      follow_up_tasks: {
        Row: {
          id: string;
          workspace_id: string;
          lead_id: string;
          title: string;
          due_date: string;
          completed: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          lead_id: string;
          title: string;
          due_date: string;
          completed?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["follow_up_tasks"]["Insert"]>;
        Relationships: [];
      };
      saved_searches: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          niche: string;
          state: string;
          city: string;
          search_limit: number;
          depth: string;
          created_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          name: string;
          niche: string;
          state?: string;
          city: string;
          search_limit?: number;
          depth?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["saved_searches"]["Insert"]>;
        Relationships: [];
      };
      proposal_drafts: {
        Row: {
          id: string;
          workspace_id: string;
          lead_id: string;
          title: string;
          offer: string;
          price: number;
          deadline: string;
          message_short: string;
          message_long: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          lead_id: string;
          title: string;
          offer?: string;
          price?: number;
          deadline: string;
          message_short?: string;
          message_long?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["proposal_drafts"]["Insert"]>;
        Relationships: [];
      };
      workspace_notes: {
        Row: {
          id: string;
          workspace_id: string;
          kind: string;
          name: string;
          note: string;
          niche: string;
          status: string;
          date: string | null;
          client_name: string | null;
          project_name: string | null;
          contact: string | null;
          client_request: string | null;
          references: string | null;
          deadline: string | null;
          value: number | null;
          lead_name: string | null;
          city: string | null;
          phone: string | null;
          opportunity: string | null;
          next_step: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          kind?: string;
          name: string;
          note?: string;
          niche?: string;
          status?: string;
          date?: string | null;
          client_name?: string | null;
          project_name?: string | null;
          contact?: string | null;
          client_request?: string | null;
          references?: string | null;
          deadline?: string | null;
          value?: number | null;
          lead_name?: string | null;
          city?: string | null;
          phone?: string | null;
          opportunity?: string | null;
          next_step?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["workspace_notes"]["Insert"]>;
        Relationships: [];
      };
      workspace_tools: {
        Row: {
          id: string;
          workspace_id: string;
          kind: string;
          name: string;
          url: string;
          description: string;
          logo_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          workspace_id: string;
          kind?: string;
          name: string;
          url: string;
          description?: string;
          logo_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["workspace_tools"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_workspace_id: {
        Args: Record<string, never>;
        Returns: string | null;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
