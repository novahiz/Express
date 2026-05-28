import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export interface EnterpriseTeamMember {
  id: string;
  enterprise_id: string;
  full_name: string;
  role: string;
  orders_count: number;
  is_active: boolean;
  created_at?: string;
}

export interface EnterpriseDocument {
  id: string;
  enterprise_id: string;
  title: string;
  doc_type: string;
  status: string;
  file_size: string;
  file_url?: string | null;
  created_at?: string;
}

export interface EnterprisePickupSchedule {
  id: string;
  enterprise_id: string;
  day_label: string;
  time_label: string;
  location_label: string;
  status: 'active' | 'paused';
  created_at?: string;
}

export interface EnterpriseOrderTemplate {
  id: string;
  enterprise_id: string;
  name: string;
  route_label: string;
  items_label: string;
  frequency_label: string;
  created_at?: string;
}

interface EnterpriseState {
  team: EnterpriseTeamMember[];
  documents: EnterpriseDocument[];
  pickups: EnterprisePickupSchedule[];
  templates: EnterpriseOrderTemplate[];
  isLoading: boolean;
  hydrateEnterpriseData: (enterpriseId: string) => Promise<void>;
  addTeamMember: (enterpriseId: string) => Promise<void>;
  removeTeamMember: (memberId: string) => Promise<void>;
  addDocumentPlaceholder: (enterpriseId: string) => Promise<void>;
  addPickup: (enterpriseId: string) => Promise<void>;
  togglePickup: (pickupId: string) => Promise<void>;
  removePickup: (pickupId: string) => Promise<void>;
  addTemplate: (enterpriseId: string) => Promise<void>;
  removeTemplate: (templateId: string) => Promise<void>;
}

const defaultTeam = (enterpriseId: string) => [
  { enterprise_id: enterpriseId, full_name: 'Alphonse Novahiz', role: 'Propriétaire', orders_count: 156, is_active: true },
  { enterprise_id: enterpriseId, full_name: 'Marie Care', role: 'Admin', orders_count: 42, is_active: true },
  { enterprise_id: enterpriseId, full_name: 'Thomas Fast', role: 'Collaborateur', orders_count: 12, is_active: true },
];

const defaultDocuments = (enterpriseId: string) => [
  { enterprise_id: enterpriseId, title: 'Accord de Partenariat Pro', doc_type: 'Contrat', status: 'Signé', file_size: '1.2 MB' },
  { enterprise_id: enterpriseId, title: 'SLA - Livraison Express Bénin', doc_type: 'Accord', status: 'Signé', file_size: '850 KB' },
  { enterprise_id: enterpriseId, title: 'Attestation IFU 2026', doc_type: 'Légal', status: 'Vérifié', file_size: '2.4 MB' },
];

const defaultPickups = (enterpriseId: string) => [
  { enterprise_id: enterpriseId, day_label: 'Lundi', time_label: '10:00', location_label: 'Entrepôt Central', status: 'active' },
  { enterprise_id: enterpriseId, day_label: 'Mercredi', time_label: '14:30', location_label: 'Bureau Nord', status: 'active' },
];

const defaultTemplates = (enterpriseId: string) => [
  { enterprise_id: enterpriseId, name: 'Livraison Hebdomadaire Stock', route_label: 'Bureau -> Entrepôt', items_label: '25 cartons', frequency_label: 'Lundi 08:00' },
  { enterprise_id: enterpriseId, name: 'Retour SAV Clients', route_label: 'Client -> Bureau', items_label: 'Électronique', frequency_label: 'Sur demande' },
];

async function ensureSeedData(enterpriseId: string) {
  const tables = [
    { table: 'enterprise_team_members', defaults: defaultTeam(enterpriseId) },
    { table: 'enterprise_documents', defaults: defaultDocuments(enterpriseId) },
    { table: 'enterprise_pickup_schedules', defaults: defaultPickups(enterpriseId) },
    { table: 'enterprise_order_templates', defaults: defaultTemplates(enterpriseId) },
  ];

  for (const entry of tables) {
    const { count, error } = await supabase
      .from(entry.table)
      .select('*', { count: 'exact', head: true })
      .eq('enterprise_id', enterpriseId);

    if (!error && (count ?? 0) === 0) {
      await supabase.from(entry.table).insert(entry.defaults as any);
    }
  }
}

export const useEnterpriseStore = create<EnterpriseState>((set, get) => ({
  team: [],
  documents: [],
  pickups: [],
  templates: [],
  isLoading: false,

  hydrateEnterpriseData: async (enterpriseId) => {
    set({ isLoading: true });
    await ensureSeedData(enterpriseId);

    const [teamRes, docsRes, pickupsRes, templatesRes] = await Promise.all([
      supabase.from('enterprise_team_members').select('*').eq('enterprise_id', enterpriseId).order('created_at', { ascending: true }),
      supabase.from('enterprise_documents').select('*').eq('enterprise_id', enterpriseId).order('created_at', { ascending: false }),
      supabase.from('enterprise_pickup_schedules').select('*').eq('enterprise_id', enterpriseId).order('created_at', { ascending: false }),
      supabase.from('enterprise_order_templates').select('*').eq('enterprise_id', enterpriseId).order('created_at', { ascending: false }),
    ]);

    set({
      team: teamRes.data || [],
      documents: docsRes.data || [],
      pickups: pickupsRes.data || [],
      templates: templatesRes.data || [],
      isLoading: false,
    });
  },

  addTeamMember: async (enterpriseId) => {
    await supabase.from('enterprise_team_members').insert({
      enterprise_id: enterpriseId,
      full_name: 'Nouveau collaborateur',
      role: 'Collaborateur',
      orders_count: 0,
      is_active: true,
    });
    await get().hydrateEnterpriseData(enterpriseId);
  },

  removeTeamMember: async (memberId) => {
    const existing = get().team.find((item) => item.id === memberId);
    await supabase.from('enterprise_team_members').delete().eq('id', memberId);
    if (existing) {
      await get().hydrateEnterpriseData(existing.enterprise_id);
    }
  },

  addDocumentPlaceholder: async (enterpriseId) => {
    await supabase.from('enterprise_documents').insert({
      enterprise_id: enterpriseId,
      title: 'Nouveau document en vérification',
      doc_type: 'Contrat',
      status: 'En attente',
      file_size: '0.4 MB',
    });
    await get().hydrateEnterpriseData(enterpriseId);
  },

  addPickup: async (enterpriseId) => {
    await supabase.from('enterprise_pickup_schedules').insert({
      enterprise_id: enterpriseId,
      day_label: 'Mardi',
      time_label: '09:00',
      location_label: 'Nouveau site',
      status: 'active',
    });
    await get().hydrateEnterpriseData(enterpriseId);
  },

  togglePickup: async (pickupId) => {
    const existing = get().pickups.find((item) => item.id === pickupId);
    if (!existing) return;
    await supabase
      .from('enterprise_pickup_schedules')
      .update({ status: existing.status === 'active' ? 'paused' : 'active' })
      .eq('id', pickupId);
    await get().hydrateEnterpriseData(existing.enterprise_id);
  },

  removePickup: async (pickupId) => {
    const existing = get().pickups.find((item) => item.id === pickupId);
    await supabase.from('enterprise_pickup_schedules').delete().eq('id', pickupId);
    if (existing) {
      await get().hydrateEnterpriseData(existing.enterprise_id);
    }
  },

  addTemplate: async (enterpriseId) => {
    await supabase.from('enterprise_order_templates').insert({
      enterprise_id: enterpriseId,
      name: 'Nouveau modèle express',
      route_label: 'Bureau -> Client',
      items_label: 'Colis standard',
      frequency_label: 'Sur demande',
    });
    await get().hydrateEnterpriseData(enterpriseId);
  },

  removeTemplate: async (templateId) => {
    const existing = get().templates.find((item) => item.id === templateId);
    await supabase.from('enterprise_order_templates').delete().eq('id', templateId);
    if (existing) {
      await get().hydrateEnterpriseData(existing.enterprise_id);
    }
  },
}));
