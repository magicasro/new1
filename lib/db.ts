import { MOCK_CONTACTS } from "./supabase/mock-data";
import { createServerClient, isSupabaseConfigured } from "./supabase/server";
import type {
  AgentMessage,
  Analysis,
  Contact,
  DashboardStats,
  SyncLog,
} from "./supabase/types";

const mockAnalyses: Analysis[] = [];
const mockSyncLogs: SyncLog[] = [];
const mockAgentMessages: AgentMessage[] = [];

function mockId() {
  return crypto.randomUUID();
}

export async function getContacts(): Promise<Contact[]> {
  if (!isSupabaseConfigured()) {
    return MOCK_CONTACTS;
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .order("name");

  if (error) throw error;
  return (data ?? []) as Contact[];
}

export async function getAnalyses(limit = 20): Promise<Analysis[]> {
  if (!isSupabaseConfigured()) {
    return [...mockAnalyses]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, limit);
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("analyses")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as Analysis[];
}

export async function saveAnalysis(input: {
  file_name: string;
  extracted_text: string;
  confidence: number;
  forgery_score: number;
}): Promise<Analysis> {
  const record: Analysis = {
    id: mockId(),
    file_name: input.file_name,
    extracted_text: input.extracted_text,
    confidence: input.confidence,
    forgery_score: input.forgery_score,
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured()) {
    mockAnalyses.unshift(record);
    return record;
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("analyses")
    .insert({
      file_name: input.file_name,
      extracted_text: input.extracted_text,
      confidence: input.confidence,
      forgery_score: input.forgery_score,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Analysis;
}

export async function logSync(input: {
  source: string;
  mode?: string;
  status: string;
  details?: Record<string, unknown>;
}): Promise<SyncLog> {
  const record: SyncLog = {
    id: mockId(),
    source: input.source,
    mode: input.mode ?? null,
    status: input.status,
    details: input.details ?? null,
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured()) {
    mockSyncLogs.unshift(record);
    return record;
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("sync_logs")
    .insert({
      source: input.source,
      mode: input.mode ?? null,
      status: input.status,
      details: input.details ?? null,
    })
    .select()
    .single();

  if (error) throw error;
  return data as SyncLog;
}

export async function getSyncLogs(
  source?: string,
  limit = 20
): Promise<SyncLog[]> {
  if (!isSupabaseConfigured()) {
    return mockSyncLogs
      .filter((l) => !source || l.source === source)
      .slice(0, limit);
  }

  const supabase = createServerClient();
  let query = supabase
    .from("sync_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (source) {
    query = query.eq("source", source);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as SyncLog[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabaseEnabled = isSupabaseConfigured();
  const contacts = await getContacts();
  const analyses = await getAnalyses(100);
  const wpLogs = await getSyncLogs("wordpress", 1);

  const wpSyncStatus =
    wpLogs[0]?.status === "ok" || wpLogs.length === 0 ? "OK" : "CHYBA";

  return {
    integrationsActive: 5,
    integrationsTotal: 6,
    analysisCount: analyses.length,
    contactCount: contacts.length,
    wpSyncStatus,
    supabaseEnabled,
  };
}

export async function seedContactsIfEmpty(): Promise<number> {
  if (!isSupabaseConfigured()) return 0;

  const supabase = createServerClient();
  const { count, error: countError } = await supabase
    .from("contacts")
    .select("*", { count: "exact", head: true });

  if (countError) throw countError;
  if ((count ?? 0) > 0) return 0;

  const { error } = await supabase.from("contacts").insert(
    MOCK_CONTACTS.map(({ name, email, invoices, status, source }) => ({
      name,
      email,
      invoices,
      status,
      source,
    }))
  );

  if (error) throw error;
  return MOCK_CONTACTS.length;
}

export async function getAgentMessages(
  sessionId: string,
  limit = 50
): Promise<AgentMessage[]> {
  if (!isSupabaseConfigured()) {
    return mockAgentMessages
      .filter((m) => m.session_id === sessionId)
      .slice(0, limit);
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("agent_messages")
    .select("*")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as AgentMessage[];
}

export async function saveAgentMessage(input: {
  session_id: string;
  role: AgentMessage["role"];
  content: string;
}): Promise<AgentMessage> {
  const record: AgentMessage = {
    id: mockId(),
    session_id: input.session_id,
    role: input.role,
    content: input.content,
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured()) {
    mockAgentMessages.push(record);
    return record;
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("agent_messages")
    .insert({
      session_id: input.session_id,
      role: input.role,
      content: input.content,
    })
    .select()
    .single();

  if (error) throw error;
  return data as AgentMessage;
}
