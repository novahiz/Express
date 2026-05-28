export interface Order {
  id: string;
  service: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'picked_up' | 'delivered' | 'cancelled' | 'disputed';
  paymentStatus: 'paid' | 'pending' | 'refunded';
  paymentMethod: 'cash' | 'moov' | 'mtn' | 'wallet';
  paymentTime: 'at_order' | 'at_delivery';
  pickup: string;
  destination: string;
  price: string;
  priceValue: number;
  date: string;
  deliveredAt?: string;
  progress: number;
  currentStep?: number;
  otpCode?: string;
  signatureUrl?: string;
  signatureImage?: string;
  recipientName?: string;
  recipientPhone?: string;
  clientName?: string;
  agentId?: string;
  pickupLat?: number;
  pickupLng?: number;
  deliveryLat?: number;
  deliveryLng?: number;
  agent?: {
    name: string;
    phone: string;
    rating: number;
    avatar?: string;
  };
}

export interface PlatformSettings {
  commissionRate: number;
  referralBonus: number;
  isServiceOpen: boolean;
}
