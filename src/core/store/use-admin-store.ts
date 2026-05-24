import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export interface AdminUserRecord {
  id: string;
  full_name: string;
  avatar_url?: string | null;
  user_type: 'manager' | 'agent' | 'driver' | 'livreur' | 'admin' | 'client' | 'enterprise';
  city?: string | null;
  phone?: string | null;
  rating?: number | null;
  is_online: boolean;
  account_status?: string | null;
}

export interface AdminAuditLog {
  id: string;
  log_type: 'security' | 'system' | 'warning' | 'error' | 'user';
  action: string;
  actor_name: string;
  target_name?: string | null;
  created_at?: string;
}

interface AdminState {
  users: AdminUserRecord[];
  logs: AdminAuditLog[];
  settings: {
    commissionRate: number;
    referralBonus: number;
    isServiceOpen: boolean;
    isMobileMoneyEnabled: boolean;
    isCashEnabled: boolean;
  };
  hubCount: number;
  ordersCount: number;
  deliveredRevenue: number;
  disputeCount: number;
  isLoading: boolean;
  hydrateAdminData: (adminId: string) => Promise<void>;
  revokeUserAccess: (adminId: string, targetUserId: string) => Promise<void>;
  saveSystemConfig: (adminId: string, updates: Partial<AdminState['settings']>) => Promise<void>;
}

const defaults = {
  commissionRate: 30,
  referralBonus: 500,
  isServiceOpen: true,
  isMobileMoneyEnabled: true,
  isCashEnabled: true,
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

async function ensureAdminSeed(adminId: string) {
  const { count } = await supabase
    .from('admin_audit_logs')
    .select('*', { count: 'exact', head: true })
    .eq('admin_id', adminId);

  if ((count ?? 0) > 0) return;

  await supabase.from('admin_audit_logs').insert([
    { admin_id: adminId, log_type: 'security', action: 'Session admin démarrée', actor_name: 'Système' },
    { admin_id: adminId, log_type: 'system', action: 'Synchronisation configuration', actor_name: 'Système' },
    { admin_id: adminId, log_type: 'user', action: 'Contrôle flotte lancé', actor_name: 'Système' },
  ]);
}

export const useAdminStore = create<AdminState>((set, get) => ({
  users: [],
  logs: [],
  settings: defaults,
  hubCount: 0,
  ordersCount: 0,
  deliveredRevenue: 0,
  disputeCount: 0,
  isLoading: false,

  hydrateAdminData: async (adminId) => {
    set({ isLoading: true });
    await ensureAdminSeed(adminId);

    const [usersRes, logsRes, configRes, hubsRes, ordersRes, disputesRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, avatar_url, user_type, city, phone, rating, is_online, account_status')
        .in('user_type', ['manager', 'agent', 'driver', 'livreur'])
        .order('created_at', { ascending: false }),
      supabase
        .from('admin_audit_logs')
        .select('*')
        .eq('admin_id', adminId)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('system_config')
        .select('key, value')
        .in('key', ['commission_rate', 'referral_bonus', 'is_service_open', 'is_mobile_money_enabled', 'is_cash_enabled']),
      supabase.from('hubs').select('id', { count: 'exact' }).eq('is_active', true),
      supabase.from('orders').select('id, status, price_value', { count: 'exact' }),
      supabase.from('manager_disputes').select('id', { count: 'exact' }).eq('status', 'pending'),
    ]);

    const settingsMap = new Map<string, unknown>();
    (configRes.data || []).forEach((item) => settingsMap.set(item.key, item.value));
    const deliveredRevenue = (ordersRes.data || [])
      .filter((order) => order.status === 'delivered')
      .reduce((sum, order) => sum + Number(order.price_value || 0), 0);

    set({
      users: (usersRes.data || []) as AdminUserRecord[],
      logs: (logsRes.data || []) as AdminAuditLog[],
      settings: {
        commissionRate: parseConfigValue(settingsMap.get('commission_rate'), defaults.commissionRate) as number,
        referralBonus: parseConfigValue(settingsMap.get('referral_bonus'), defaults.referralBonus) as number,
        isServiceOpen: parseConfigValue(settingsMap.get('is_service_open'), defaults.isServiceOpen) as boolean,
        isMobileMoneyEnabled: parseConfigValue(settingsMap.get('is_mobile_money_enabled'), defaults.isMobileMoneyEnabled) as boolean,
        isCashEnabled: parseConfigValue(settingsMap.get('is_cash_enabled'), defaults.isCashEnabled) as boolean,
      },
      hubCount: hubsRes.count || 0,
      ordersCount: ordersRes.count || 0,
      deliveredRevenue,
      disputeCount: disputesRes.count || 0,
      isLoading: false,
    });
  },

  revokeUserAccess: async (adminId, targetUserId) => {
    const { data, error } = await supabase.rpc('admin_revoke_user_access', {
      target_user_id: targetUserId,
    });

    if (error || data?.success === false) {
      throw error || new Error(data?.message || 'Révocation impossible');
    }

    await get().hydrateAdminData(adminId);
  },

  saveSystemConfig: async (adminId, updates) => {
    for (const [key, value] of Object.entries(updates)) {
      const configKey =
        key === 'commissionRate'
          ? 'commission_rate'
          : key === 'referralBonus'
            ? 'referral_bonus'
            : key === 'isServiceOpen'
              ? 'is_service_open'
              : key === 'isMobileMoneyEnabled'
                ? 'is_mobile_money_enabled'
                : 'is_cash_enabled';

      const { data, error } = await supabase.rpc('admin_save_system_config', {
        config_key: configKey,
        config_value: value,
      });

      if (error || data?.success === false) {
        throw error || new Error(data?.message || 'Sauvegarde admin impossible');
      }
    }

    await get().hydrateAdminData(adminId);
  },
}));
