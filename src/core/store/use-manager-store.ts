import { create } from 'zustand';
import { createPublicSupabaseClient, supabase } from '../lib/supabase';

export interface ManagerAgent {
  id: string;
  full_name: string;
  avatar_url?: string | null;
  phone?: string | null;
  vehicle_type?: string | null;
  rating?: number | null;
  account_status: 'active' | 'busy' | 'offline' | 'suspended';
  is_online: boolean;
  orders_count: number;
}

export interface ManagerDispute {
  id: string;
  manager_id?: string | null;
  order_id?: string | null;
  title: string;
  description?: string | null;
  reporter_name: string;
  reporter_role: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'resolved';
  created_at?: string;
  resolved_at?: string | null;
}

interface ManagerState {
  agents: ManagerAgent[];
  disputes: ManagerDispute[];
  settings: {
    commissionRate: number;
    referralBonus: number;
    isServiceOpen: boolean;
    isMobileMoneyEnabled: boolean;
  };
  isLoading: boolean;
  hydrateManagerData: (managerId: string) => Promise<void>;
  createManagedUser: (payload: {
    managerId: string;
    role: 'client' | 'agent' | 'enterprise';
    fullName: string;
    email: string;
    phone: string;
    neighborhood?: string;
    gender?: 'M' | 'F';
    vehicleType?: string;
    ifu?: string;
  }) => Promise<void>;
  updateAgentStatus: (managerId: string, agentId: string, status: ManagerAgent['account_status']) => Promise<void>;
  resolveDispute: (managerId: string, disputeId: string) => Promise<void>;
  saveSettings: (managerId: string, settings: Partial<ManagerState['settings']>) => Promise<void>;
}

const defaultSettings = {
  commissionRate: 30,
  referralBonus: 500,
  isServiceOpen: true,
  isMobileMoneyEnabled: true,
};

function parseConfigValue(value: unknown, fallback: number | boolean) {
  if (typeof fallback === 'boolean') {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') return value === 'true';
    return fallback;
  }
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function generateTemporaryPassword() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(10);

  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  const randomPart = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
  return `Omx-${randomPart}A1!`;
}

async function ensureManagerSeed(managerId: string) {
  const { count } = await supabase
    .from('manager_disputes')
    .select('*', { count: 'exact', head: true })
    .eq('manager_id', managerId);

  if ((count ?? 0) > 0) {
    return;
  }

  const { data: visibleOrders } = await supabase
    .from('orders')
    .select('id, user_id, status, recipient_name')
    .order('created_at', { ascending: false })
    .limit(2);

  const seed = (visibleOrders || []).map((order, index) => ({
    manager_id: managerId,
    order_id: order.id,
    title: index === 0 ? 'Retard signalé' : 'Colis à vérifier',
    description: index === 0 ? 'Livraison hors délai, revue prioritaire.' : 'Contrôle qualité demandé avant clôture.',
    reporter_name: order.recipient_name || 'Client OM Express',
    reporter_role: 'client',
    priority: index === 0 ? 'high' : 'medium',
    status: 'pending',
  }));

  if (seed.length > 0) {
    await supabase.from('manager_disputes').insert(seed);
  }
}

export const useManagerStore = create<ManagerState>((set, get) => ({
  agents: [],
  disputes: [],
  settings: defaultSettings,
  isLoading: false,

  hydrateManagerData: async (managerId) => {
    set({ isLoading: true });
    await ensureManagerSeed(managerId);

    const [agentsRes, disputesRes, statusRes, configRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, avatar_url, phone, vehicle_type, rating, is_online, account_status')
        .eq('managed_by', managerId)
        .in('user_type', ['agent', 'driver', 'livreur'])
        .order('created_at', { ascending: false }),
      supabase
        .from('manager_disputes')
        .select('*')
        .eq('manager_id', managerId)
        .order('created_at', { ascending: false }),
      supabase
        .from('orders')
        .select('agent_id, status')
        .not('agent_id', 'is', null),
      supabase
        .from('system_config')
        .select('key, value')
        .in('key', ['commission_rate', 'referral_bonus', 'is_service_open', 'is_mobile_money_enabled']),
    ]);

    const orderCounts = new Map<string, number>();
    (statusRes.data || []).forEach((row) => {
      if (!row.agent_id) return;
      orderCounts.set(row.agent_id, (orderCounts.get(row.agent_id) || 0) + 1);
    });

    const settingsMap = new Map<string, unknown>();
    (configRes.data || []).forEach((entry) => settingsMap.set(entry.key, entry.value));

    set({
      agents: (agentsRes.data || []).map((agent) => ({
        id: agent.id,
        full_name: agent.full_name || 'Livreur',
        avatar_url: agent.avatar_url,
        phone: agent.phone,
        vehicle_type: agent.vehicle_type,
        rating: agent.rating,
        is_online: Boolean(agent.is_online),
        account_status: (agent.account_status as ManagerAgent['account_status']) || 'active',
        orders_count: orderCounts.get(agent.id) || 0,
      })),
      disputes: (disputesRes.data || []) as ManagerDispute[],
      settings: {
        commissionRate: parseConfigValue(settingsMap.get('commission_rate'), defaultSettings.commissionRate) as number,
        referralBonus: parseConfigValue(settingsMap.get('referral_bonus'), defaultSettings.referralBonus) as number,
        isServiceOpen: parseConfigValue(settingsMap.get('is_service_open'), defaultSettings.isServiceOpen) as boolean,
        isMobileMoneyEnabled: parseConfigValue(settingsMap.get('is_mobile_money_enabled'), defaultSettings.isMobileMoneyEnabled) as boolean,
      },
      isLoading: false,
    });
  },

  createManagedUser: async ({
    managerId,
    role,
    fullName,
    email,
    phone,
    neighborhood,
    gender,
    vehicleType,
    ifu,
  }) => {
    const authClient = createPublicSupabaseClient();
    const password = generateTemporaryPassword();

    const { data, error } = await authClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          name: fullName,
          phone,
          role,
          user_type: role,
          gender,
          ifu,
          city: neighborhood,
        },
      },
    });

    if (error || !data.user?.id) {
      throw error || new Error('Création utilisateur impossible');
    }

    const { data: finalizeRes, error: finalizeError } = await supabase.rpc('manager_finalize_user_creation', {
      target_user_id: data.user.id,
      target_full_name: fullName,
      target_phone: phone,
      target_role: role,
      target_city: neighborhood || null,
      target_gender: gender || null,
      target_vehicle_type: vehicleType || null,
      target_ifu: ifu || null,
    });

    if (finalizeError || finalizeRes?.success === false) {
      throw finalizeError || new Error(finalizeRes?.message || 'Finalisation profil impossible');
    }

    await get().hydrateManagerData(managerId);
  },

  updateAgentStatus: async (managerId, agentId, status) => {
    const { data, error } = await supabase.rpc('manager_set_agent_status', {
      target_agent_id: agentId,
      next_status: status,
    });

    if (error || data?.success === false) {
      throw error || new Error(data?.message || 'Mise à jour statut impossible');
    }

    await get().hydrateManagerData(managerId);
  },

  resolveDispute: async (managerId, disputeId) => {
    await supabase
      .from('manager_disputes')
      .update({ status: 'resolved', resolved_at: new Date().toISOString() })
      .eq('id', disputeId);

    await get().hydrateManagerData(managerId);
  },

  saveSettings: async (managerId, settings) => {
    const entries = Object.entries(settings).map(([key, value]) => ({
      config_key:
        key === 'commissionRate'
          ? 'commission_rate'
          : key === 'referralBonus'
            ? 'referral_bonus'
            : key === 'isServiceOpen'
              ? 'is_service_open'
              : 'is_mobile_money_enabled',
      config_value: value,
    }));

    for (const entry of entries) {
      const { data, error } = await supabase.rpc('manager_save_system_config', entry);
      if (error || data?.success === false) {
        throw error || new Error(data?.message || 'Sauvegarde configuration impossible');
      }
    }

    await get().hydrateManagerData(managerId);
  },
}));
