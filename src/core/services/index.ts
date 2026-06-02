import { supabase } from '../lib/supabase';
import { withRetry } from '../utils/retry';

// Types
export interface ServiceResponse<T> {
  data: T | null;
  error: string | null;
}

// ─── Orders Service ───────────────────────────────────────────────

export const orderService = {
  async fetchOrders(userId: string, role: string): Promise<ServiceResponse<any[]>> {
    return withRetry(async () => {
      let query = supabase.from('orders').select('*');
      
      if (role === 'agent' || role === 'livreur') {
        query = query.eq('agent_id', userId);
      } else if (role === 'enterprise') {
        query = query.eq('enterprise_id', userId);
      } else {
        query = query.eq('client_id', userId);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    }, 3);
  },

  async createOrder(order: Record<string, any>): Promise<ServiceResponse<any>> {
    return withRetry(async () => {
      const { data, error } = await supabase.from('orders').insert(order).select().single();
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    }, 3);
  },

  async updateOrder(orderId: string, updates: Record<string, any>): Promise<ServiceResponse<any>> {
    return withRetry(async () => {
      const { data, error } = await supabase.from('orders').update(updates).eq('id', orderId).select().single();
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    }, 3);
  },

  async cancelOrder(orderId: string): Promise<ServiceResponse<boolean>> {
    return withRetry(async () => {
      const { error } = await supabase.from('orders').update({ status: 'cancelled' }).eq('id', orderId);
      if (error) return { data: false, error: error.message };
      return { data: true, error: null };
    }, 3);
  },

  async acceptOrder(orderId: string, agentId: string): Promise<ServiceResponse<any>> {
    return withRetry(async () => {
      const { data, error } = await supabase.rpc('accept_order_v2', {
        target_order_id: orderId,
        target_agent_id: agentId,
      });
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    }, 3);
  },

  async fetchOrderTracking(orderId: string): Promise<ServiceResponse<any[]>> {
    return withRetry(async () => {
      const { data, error } = await supabase
        .from('order_tracking')
        .select('*')
        .eq('order_id', orderId)
        .order('created_at', { ascending: true });
      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    }, 3);
  },
};

// ─── Profile Service ──────────────────────────────────────────────

export const profileService = {
  async getProfile(): Promise<ServiceResponse<any>> {
    return withRetry(async () => {
      const { data, error } = await supabase.rpc('get_current_profile');
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    }, 3);
  },

  async updateProfile(userId: string, updates: Record<string, any>): Promise<ServiceResponse<any>> {
    return withRetry(async () => {
      const { data, error } = await supabase.from('profiles').update(updates).eq('id', userId).select().single();
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    }, 3);
  },
};

// ─── Agent Service ────────────────────────────────────────────────

export const agentService = {
  async updateLocation(agentId: string, lat: number, lng: number): Promise<ServiceResponse<boolean>> {
    return withRetry(async () => {
      const { error } = await supabase.from('agent_locations').upsert({
        agent_id: agentId,
        latitude: lat,
        longitude: lng,
        updated_at: new Date().toISOString(),
      });
      if (error) return { data: false, error: error.message };
      return { data: true, error: null };
    }, 3);
  },

  async setAgentStatus(agentId: string, status: 'active' | 'busy' | 'offline'): Promise<ServiceResponse<boolean>> {
    return withRetry(async () => {
      const { error } = await supabase.from('agent_status').upsert({
        agent_id: agentId,
        status,
        updated_at: new Date().toISOString(),
      });
      if (error) return { data: false, error: error.message };
      return { data: true, error: null };
    }, 3);
  },

  async getAgentNotifications(agentId: string): Promise<ServiceResponse<any[]>> {
    return withRetry(async () => {
      const { data, error } = await supabase
        .from('agent_notifications')
        .select('*')
        .eq('agent_id', agentId)
        .order('created_at', { ascending: false });
      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    }, 3);
  },

  async getWalletBalance(agentId: string): Promise<ServiceResponse<number>> {
    return withRetry(async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('balance')
        .eq('id', agentId)
        .single();
      if (error) return { data: 0, error: error.message };
      return { data: data?.balance || 0, error: null };
    }, 3);
  },
};

// ─── Admin Service ────────────────────────────────────────────────

export const adminService = {
  async getUsers(page = 1, limit = 50): Promise<ServiceResponse<any[]>> {
    return withRetry(async () => {
      const from = (page - 1) * limit;
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .range(from, from + limit - 1)
        .order('created_at', { ascending: false });
      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    }, 3);
  },

  async revokeUserAccess(userId: string): Promise<ServiceResponse<any>> {
    return withRetry(async () => {
      const { data, error } = await supabase.rpc('admin_revoke_user_access', {
        target_user_id: userId,
      });
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    }, 3);
  },

  async saveConfig(key: string, value: string): Promise<ServiceResponse<boolean>> {
    return withRetry(async () => {
      const { data, error } = await supabase.rpc('admin_save_system_config', {
        config_key: key,
        config_value: value,
      });
      if (error) return { data: false, error: error.message };
      return { data: true, error: null };
    }, 3);
  },

  async getLogs(page = 1, limit = 50): Promise<ServiceResponse<any[]>> {
    return withRetry(async () => {
      const from = (page - 1) * limit;
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .range(from, from + limit - 1)
        .order('created_at', { ascending: false });
      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    }, 3);
  },
};

// ─── Manager Service ──────────────────────────────────────────────

export const managerService = {
  async finalizeUserCreation(params: {
    userId: string;
    fullName: string;
    phone: string;
    role: string;
    city: string;
    gender: string;
    vehicleType?: string;
    ifu?: string;
  }): Promise<ServiceResponse<any>> {
    return withRetry(async () => {
      const { data, error } = await supabase.rpc('manager_finalize_user_creation', {
        target_user_id: params.userId,
        target_full_name: params.fullName,
        target_phone: params.phone,
        target_role: params.role,
        target_city: params.city,
        target_gender: params.gender,
        target_vehicle_type: params.vehicleType || '',
        target_ifu: params.ifu || '',
      });
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    }, 3);
  },

  async setAgentStatus(agentId: string, status: string): Promise<ServiceResponse<any>> {
    return withRetry(async () => {
      const { data, error } = await supabase.rpc('manager_set_agent_status', {
        target_agent_id: agentId,
        next_status: status,
      });
      if (error) return { data: null, error: error.message };
      return { data, error: null };
    }, 3);
  },

  async getManagedAgents(managerId: string): Promise<ServiceResponse<any[]>> {
    return withRetry(async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('managed_by', managerId);
      if (error) return { data: null, error: error.message };
      return { data: data || [], error: null };
    }, 3);
  },
};

// ─── Config Service ───────────────────────────────────────────────

export const configService = {
  async getRemoteConfig(): Promise<ServiceResponse<Record<string, string>>> {
    return withRetry(async () => {
      const { data, error } = await supabase.from('system_config').select('*');
      if (error) return { data: null, error: error.message };
      const config: Record<string, string> = {};
      data?.forEach((row: any) => {
        config[row.config_key] = row.config_value;
      });
      return { data: config, error: null };
    }, 3);
  },
};
