import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { supabase } from '../lib/supabase';
import { Order, PlatformSettings } from '../types/order';
import { withRetry, isOfflineError } from '../utils/retry';

interface OrderState {
  orders: Order[];
  activeOrder: Order | null;
  agentLocation: { latitude: number; longitude: number; heading?: number } | null;
  hubs: any[];
  isLoading: boolean;
  paymentSettings: {
    isMobileMoneyEnabled: boolean;
  };
  platformSettings: PlatformSettings;
  fetchOrders: (userId: string, options?: { isAgent?: boolean, isAdmin?: boolean }) => Promise<void>;
  fetchHubs: () => Promise<void>;
  acceptOrder: (orderId: string, agentId: string) => Promise<void>;
  updateOrderStep: (orderId: string, step: number, label: string) => Promise<void>;
  publishLocation: (latitude: number, longitude: number, heading?: number) => Promise<void>;
  addOrder: (order: Order) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  settleAllDebts: () => void;
  setMobileMoneyEnabled: (enabled: boolean) => void;
  setPlatformSettings: (settings: Partial<PlatformSettings>) => void;
  subscribeToAgentLocation: (agentId: string) => () => void;
  subscribeToOrders: (userId: string) => () => void;
  cancelOrder: (orderId: string) => Promise<void>;
}

const mapRow = (row: any): Order => ({
  id: row.id,
  service: row.service || 'Standard',
  status: row.status || 'pending',
  paymentStatus: row.payment_status || 'pending',
  paymentMethod: row.payment_method || 'cash',
  paymentTime: 'at_delivery',
  pickup: row.pickup_address || '',
  destination: row.delivery_address || '',
  price: (row.price_value ?? row.price) ? `${Number(row.price_value ?? row.price).toLocaleString('fr-FR')} FCFA` : '0 FCFA',
  priceValue: Number(row.price_value ?? row.price ?? 0),
  date: row.created_at,
  deliveredAt: row.delivered_at,
  progress: row.progress ?? 0,
  currentStep: row.current_step || 1,
  otpCode: row.otp_code,
  signatureUrl: row.signature_url,
  recipientName: row.recipient_name,
  recipientPhone: row.recipient_phone,
  agentId: row.agent_id,
  pickupLat: row.pickup_lat,
  pickupLng: row.pickup_lng,
  deliveryLat: row.delivery_lat,
  deliveryLng: row.delivery_lng,
  agent: row.agent
    ? {
        name: row.agent.name || 'Coursier',
        phone: row.agent.phone || '',
        rating: 4.5,
        avatar: row.agent.avatar_url,
      }
    : undefined,
});

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      activeOrder: null,
      agentLocation: null,
      hubs: [],
      isLoading: false,
      paymentSettings: {
        isMobileMoneyEnabled: true,
      },
      platformSettings: {
        commissionRate: 15,
        referralBonus: 100,
        isServiceOpen: true,
      },

      fetchOrders: async (userId: string, options: { isAgent?: boolean, isAdmin?: boolean } = {}) => {
        set({ isLoading: true });
        try {
          // Check network state first — keep cached data if offline
          const netState = await NetInfo.fetch();
          if (!netState.isConnected) {
            set({ isLoading: false });
            return;
          }

          const { isAgent, isAdmin } = options;
          let query = supabase
            .from('orders')
            .select(`
              *,
              client:user_id (
                full_name
              ),
              agent:agent_id (
                full_name,
                phone,
                avatar_url
              )
            `);

          if (!isAdmin) {
            if (isAgent) {
              query = query.or(`agent_id.eq.${userId},status.eq.pending`);
            } else {
              query = query.eq('user_id', userId);
            }
          }

          const { data, error } = await query
            .order('created_at', { ascending: false })
            .limit(isAdmin ? 100 : 50);

          if (error) {
            console.warn('[OrderStore] Fetch error:', error.message);
            set({ isLoading: false });
            return;
          }

          const mapped = (data || []).map(row => ({
            ...mapRow(row),
            clientName: row.client?.full_name || 'Client OM Express',
            agent: row.agent ? {
              name: row.agent.full_name || 'Coursier',
              phone: row.agent.phone || '',
              rating: 4.5,
              avatar: row.agent.avatar_url,
            } : undefined
          }));
          
          const active = mapped.find(
            (o) => (isAgent ? o.agentId === userId : true) && 
                   ['assigned', 'in_progress', 'picked_up'].includes(o.status)
          ) || null;

          set({ orders: mapped, activeOrder: active, isLoading: false });
        } catch (e) {
          console.error('[OrderStore] Network error:', e);
          set({ isLoading: false });
        }
      },

      fetchHubs: async () => {
        try {
          const { data, error } = await supabase
            .from('hubs')
            .select('*')
            .eq('is_active', true);
          
          if (!error && data) {
            set({ hubs: data });
          }
        } catch (e) {
          console.error('[OrderStore] Error fetching hubs:', e);
        }
      },

      acceptOrder: async (orderId: string, agentId: string) => {
        try {
          const { data, error } = await withRetry(() =>
            supabase.rpc('accept_order_v2', {
              target_order_id: orderId,
              target_agent_id: agentId,
            })
          );

          if (error) throw error;

          if (!data?.success) {
            throw new Error(data?.message || 'Impossible d\'accepter cette commande.');
          }

          const { orders } = get();
          set({
            orders: orders.map(o => o.id === orderId ? { ...o, status: 'assigned', agentId } : o),
          });
        } catch (e) {
          console.error('[OrderStore] Error accepting order:', e);
          throw e;
        }
      },

      updateOrderStep: async (orderId: string, step: number, label: string) => {
        try {
          const progress = (step / 5);
          const { error: updateError } = await supabase
            .from('orders')
            .update({ 
              current_step: step,
              progress,
              updated_at: new Date().toISOString()
            })
            .eq('id', orderId);

          if (updateError) throw updateError;

          await supabase
            .from('order_tracking')
            .insert({
              order_id: orderId,
              step,
              label,
              created_at: new Date().toISOString()
            });

          const { updateOrder } = get();
          updateOrder(orderId, { status: step >= 5 ? 'delivered' : undefined, progress });
        } catch (e) {
          console.error('[OrderStore] Error updating mission step:', e);
        }
      },

      publishLocation: async (latitude: number, longitude: number, heading?: number) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user?.id) return;

        try {
          await supabase
            .from('agent_locations')
            .upsert({
              agent_id: user.id,
              latitude,
              longitude,
              heading,
              updated_at: new Date().toISOString()
            });
        } catch (e) {
          console.error('[OrderStore] Error publishing location:', e);
        }
      },

      cancelOrder: async (orderId: string) => {
        try {
          const { error } = await supabase
            .from('orders')
            .update({ status: 'cancelled' })
            .eq('id', orderId);

          if (error) throw error;

          set((state) => ({
            orders: state.orders.map((o) =>
              o.id === orderId ? { ...o, status: 'cancelled' } : o
            ),
            activeOrder: state.activeOrder?.id === orderId 
              ? { ...state.activeOrder, status: 'cancelled' } 
              : state.activeOrder
          }));
        } catch (e) {
          console.error('[OrderStore] Error cancelling order:', e);
          throw e;
        }
      },

      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
          activeOrder:
            ['in_progress', 'assigned', 'picked_up'].includes(order.status)
              ? order
              : state.activeOrder,
        })),

      updateOrder: (id, updates) =>
        set((state) => {
          const newOrders = state.orders.map((o) =>
            o.id === id ? { ...o, ...updates } : o
          );
          const newActive =
            state.activeOrder?.id === id
              ? { ...state.activeOrder, ...updates }
              : state.activeOrder;
          return { orders: newOrders, activeOrder: newActive };
        }),

      settleAllDebts: () =>
        set((state) => ({
          orders: state.orders.map((o) => ({ ...o, paymentStatus: 'paid' })),
        })),

      setMobileMoneyEnabled: (enabled) =>
        set((state) => ({
          paymentSettings: { ...state.paymentSettings, isMobileMoneyEnabled: enabled },
        })),

      setPlatformSettings: (updates) =>
        set((state) => ({
          platformSettings: { ...state.platformSettings, ...updates },
        })),

      subscribeToAgentLocation: (agentId: string) => {
        supabase
          .from('agent_locations')
          .select('*')
          .eq('agent_id', agentId)
          .single()
          .then(({ data }) => {
            if (data) {
              set({ agentLocation: { 
                latitude: data.latitude, 
                longitude: data.longitude, 
                heading: data.heading 
              }});
            }
          });

        const channel = supabase
          .channel(`agent-location-${agentId}`)
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'agent_locations',
              filter: `agent_id=eq.${agentId}`,
            },
            (payload) => {
              const { latitude, longitude, heading } = payload.new;
              set({ agentLocation: { latitude, longitude, heading } });
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
          set({ agentLocation: null });
        };
      },

      subscribeToOrders: (userId: string) => {
        const channel = supabase
          .channel(`user-orders-${userId}`)
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'orders',
              filter: `user_id=eq.${userId}`,
            },
            async (payload) => {
              const { fetchOrders } = get();
              fetchOrders(userId);
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      },
    }),
    {
      name: 'express-orders',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        paymentSettings: state.paymentSettings,
        platformSettings: state.platformSettings,
      }),
    }
  )
);
