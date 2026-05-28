import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Address {
  id: string;
  name: string;
  address: string;
  contactName: string;
  contactPhone: string;
  type: 'warehouse' | 'delivery' | 'office' | 'client';
  instructions?: string;
}

interface AddressState {
  addresses: Address[];
  addAddress: (address: Address) => void;
  removeAddress: (id: string) => void;
  updateAddress: (id: string, updates: Partial<Address>) => void;
}

export const useAddressStore = create<AddressState>()(
  persist(
    (set) => ({
      addresses: [
        {
          id: '1',
          name: 'Entrepôt Central - Cotonou',
          address: 'Zone Industrielle, Akpakpa',
          contactName: 'M. Ibrahim',
          contactPhone: '+229 97 00 00 01',
          type: 'warehouse',
        },
        {
          id: '2',
          name: 'Boutique Parakou',
          address: 'Marché central, Stand 42',
          contactName: 'Mme Safia',
          contactPhone: '+229 95 00 00 02',
          type: 'delivery',
        }
      ],
      addAddress: (address) => set((state) => ({ 
        addresses: [address, ...state.addresses] 
      })),
      removeAddress: (id) => set((state) => ({ 
        addresses: state.addresses.filter(a => a.id !== id) 
      })),
      updateAddress: (id, updates) => set((state) => ({
        addresses: state.addresses.map(a => a.id === id ? { ...a, ...updates } : a)
      })),
    }),
    {
      name: 'express-addresses',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
