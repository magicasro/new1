export type ContactStatus = "active" | "pending" | "inactive";

export interface Contact {
  id: string;
  name: string;
  email: string;
  invoices: number;
  status: ContactStatus;
  source?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Analysis {
  id: string;
  file_name: string;
  extracted_text: string | null;
  confidence: number;
  forgery_score: number;
  created_at: string;
}

export interface SyncLog {
  id: string;
  source: string;
  mode: string | null;
  status: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface DashboardStats {
  integrationsActive: number;
  integrationsTotal: number;
  analysisCount: number;
  contactCount: number;
  wpSyncStatus: string;
  supabaseEnabled: boolean;
}

export type AgentRole = "user" | "assistant" | "system";

export interface AgentMessage {
  id: string;
  session_id: string;
  role: AgentRole;
  content: string;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      contacts: {
        Row: Contact;
        Insert: {
          id?: string;
          name: string;
          email: string;
          invoices?: number;
          status?: ContactStatus;
          source?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Contact>;
        Relationships: [];
      };
      analyses: {
        Row: Analysis;
        Insert: {
          id?: string;
          file_name: string;
          extracted_text?: string | null;
          confidence?: number;
          forgery_score?: number;
          created_at?: string;
        };
        Update: Partial<Analysis>;
        Relationships: [];
      };
      sync_logs: {
        Row: SyncLog;
        Insert: {
          id?: string;
          source: string;
          mode?: string | null;
          status: string;
          details?: Record<string, unknown> | null;
          created_at?: string;
        };
        Update: Partial<SyncLog>;
        Relationships: [];
      };
      agent_messages: {
        Row: AgentMessage;
        Insert: {
          id?: string;
          session_id: string;
          role: AgentRole;
          content: string;
          created_at?: string;
        };
        Update: Partial<AgentMessage>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
