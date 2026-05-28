import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ManagerDashboard } from '../features/manager/screens/ManagerDashboard';
import { ManagerOrdersScreen } from '../features/manager/screens/ManagerOrdersScreen';
import { LivreursScreen } from '../features/manager/screens/LivreursScreen';
import { RevenueScreen } from '../features/manager/screens/RevenueScreen';
import { DisputesScreen } from '../features/manager/screens/DisputesScreen';
import { CreateUserScreen } from '../features/manager/screens/CreateUserScreen';
import { ManagerSettingsScreen } from '../features/manager/screens/ManagerSettings';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function ManagerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="ManagerDashboard" component={ManagerDashboard} />
      <Stack.Screen name="ManagerOrders" component={ManagerOrdersScreen} />
      <Stack.Screen name="Livreurs" component={LivreursScreen} />
      <Stack.Screen name="Revenue" component={RevenueScreen} />
      <Stack.Screen name="Disputes" component={DisputesScreen} />
      <Stack.Screen name="CreateUser" component={CreateUserScreen} />
      <Stack.Screen name="ManagerSettings" component={ManagerSettingsScreen} />
    </Stack.Navigator>
  );
}

// Admin Navigator
import { AdminDashboard } from '../features/admin/screens/AdminDashboard';
import { AdminUsersScreen } from '../features/admin/screens/AdminUsersScreen';
import { AdminSystemScreen } from '../features/admin/screens/AdminSystemScreen';
import { AdminLogsScreen } from '../features/admin/screens/AdminLogsScreen';
import { AdminReportsScreen } from '../features/admin/screens/AdminReportsScreen';

export function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
      <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
      <Stack.Screen name="AdminSystem" component={AdminSystemScreen} />
      <Stack.Screen name="AdminLogs" component={AdminLogsScreen} />
      <Stack.Screen name="AdminReports" component={AdminReportsScreen} />
    </Stack.Navigator>
  );
}

