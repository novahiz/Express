import React from 'react';
import { useAuthStore } from '../core/store/use-auth-store';
import { 
  ClientTabs, 
  AgentTabs, 
  EnterpriseTabs, 
  ManagerTabs, 
  AdminTabs 
} from './RoleTabNavigators';

export default function TabNavigator() {
  const { user } = useAuthStore();

  const role = user?.role || 'client';

  switch (role) {
    case 'admin':
      return <AdminTabs />;
    case 'manager':
      return <ManagerTabs />;
    case 'enterprise':
      return <EnterpriseTabs />;
    case 'agent':
    case 'driver':
    case 'livreur':
      return <AgentTabs />;
    default:
      return <ClientTabs />;
  }
}


