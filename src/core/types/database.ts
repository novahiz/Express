export type UserRole = 'client' | 'enterprise' | 'agent' | 'manager' | 'admin' | 'livreur' | 'driver';

export interface Profile {
  id: string;
  display_id: string;
  full_name: string;
  phone: string;
  role: UserRole;
  user_type: UserRole;
  account_status: 'active' | 'suspended' | 'pending';
  balance: number;
  city?: string;
  country: string;
  age?: number;
  avatar_url?: string;
  ifu?: string;
  gender?: 'M' | 'F' | 'O' | 'P';
  created_at: string;
  company_name?: string;
  rc_number?: string;
  credit_limit?: number;
  is_tax_exempt?: boolean;
  is_online?: boolean;
  vehicle_type?: string;
  license_number?: string;
  rating?: number;
  managed_by?: string;
  current_debt?: number;
}
