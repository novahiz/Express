import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export interface AgentNotification {
  id: string;
  agent_id: string;
  title: string;
  body: string;
  type: string;
  is_read: boolean;
  created_at?: string;
}

export interface AgentChatMessage {
  id: string;
  order_id: string;
  sender_role: 'agent' | 'client';
  content: string;
  created_at?: string;
}

interface AgentState {
  notifications: AgentNotification[];
  walletTransactions: any[];
  isOnline: boolean;
  chatMessages: Record<string, AgentChatMessage[]>;
  hydrateAgentData: (agentId: string) => Promise<void>;
  setOnlineStatus: (agentId: string, isOnline: boolean) => Promise<void>;
  markAllNotificationsRead: (agentId: string) => Promise<void>;
  requestWithdrawal: (agentId: string, amount: number) => Promise<void>;
  hydrateChat: (orderId: string) => Promise<void>;
  sendChatMessage: (orderId: string, content: string) => Promise<void>;
}

async function ensureAgentSeed(agentId: string) {
  const notifCount = await supabase
    .from('agent_notifications')
    .select('*', { count: 'exact', head: true })
    .eq('agent_id', agentId);

  if (!notifCount.error && (notifCount.count ?? 0) === 0) {
    await supabase.from('agent_notifications').insert([
      { agent_id: agentId, title: 'Nouvelle mission disponible!', body: 'Un colis est à récupérer à Titirou.', type: 'job', is_read: false },
      { agent_id: agentId, title: 'Paiement reçu', body: 'Votre retrait a été validé.', type: 'payment', is_read: true },
    ]);
  }

  const txCount = await supabase
    .from('wallet_transactions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', agentId);

  if (!txCount.error && (txCount.count ?? 0) === 0) {
    await supabase.from('wallet_transactions').insert([
      { user_id: agentId, amount: 1500, type: 'payment', status: 'completed', description: 'Course #28472' },
      { user_id: agentId, amount: 2000, type: 'bonus', status: 'completed', description: 'Bonus Performance' },
    ]);
  }

  const statusCount = await supabase
    .from('agent_status')
    .select('*', { count: 'exact', head: true })
    .eq('agent_id', agentId);

  if (!statusCount.error && (statusCount.count ?? 0) === 0) {
    await supabase.from('agent_status').insert({ agent_id: agentId, is_online: false });
  }
}

export const useAgentStore = create<AgentState>((set, get) => ({
  notifications: [],
  walletTransactions: [],
  isOnline: false,
  chatMessages: {},

  hydrateAgentData: async (agentId) => {
    await ensureAgentSeed(agentId);

    const [notificationsRes, walletRes, statusRes] = await Promise.all([
      supabase.from('agent_notifications').select('*').eq('agent_id', agentId).order('created_at', { ascending: false }),
      supabase.from('wallet_transactions').select('*').eq('user_id', agentId).order('created_at', { ascending: false }),
      supabase.from('agent_status').select('*').eq('agent_id', agentId).single(),
    ]);

    set({
      notifications: notificationsRes.data || [],
      walletTransactions: walletRes.data || [],
      isOnline: Boolean(statusRes.data?.is_online),
    });
  },

  setOnlineStatus: async (agentId, isOnline) => {
    await supabase.from('agent_status').upsert({ agent_id: agentId, is_online: isOnline });
    set({ isOnline });
  },

  markAllNotificationsRead: async (agentId) => {
    await supabase.from('agent_notifications').update({ is_read: true }).eq('agent_id', agentId);
    await get().hydrateAgentData(agentId);
  },

  requestWithdrawal: async (agentId, amount) => {
    await supabase.from('wallet_transactions').insert({
      user_id: agentId,
      amount,
      type: 'withdrawal',
      status: 'pending',
      description: 'Retrait Mobile Money',
    });
    await get().hydrateAgentData(agentId);
  },

  hydrateChat: async (orderId) => {
    const countRes = await supabase
      .from('agent_chat_messages')
      .select('*', { count: 'exact', head: true })
      .eq('order_id', orderId);

    if (!countRes.error && (countRes.count ?? 0) === 0) {
      await supabase.from('agent_chat_messages').insert([
        { order_id: orderId, sender_role: 'agent', content: 'Bonjour, je suis en route pour récupérer votre colis.' },
        { order_id: orderId, sender_role: 'client', content: 'Parfait, merci ! Je serai devant l immeuble.' },
      ]);
    }

    const { data } = await supabase.from('agent_chat_messages').select('*').eq('order_id', orderId).order('created_at', { ascending: true });
    set((state) => ({
      chatMessages: {
        ...state.chatMessages,
        [orderId]: data || [],
      },
    }));
  },

  sendChatMessage: async (orderId, content) => {
    await supabase.from('agent_chat_messages').insert({
      order_id: orderId,
      sender_role: 'agent',
      content,
    });
    await get().hydrateChat(orderId);
  },
}));
