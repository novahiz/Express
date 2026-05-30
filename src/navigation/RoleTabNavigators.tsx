import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { StyleSheet, Platform } from 'react-native';
import { Colors } from '../core/constants/Colors';
import { useColorScheme } from '../core/hooks/use-color-scheme';

// Screens
import DashboardScreen from '../features/home/screens/DashboardScreen';
import { OrdersScreen as ClientOrdersScreen } from '../features/orders/screens/OrdersScreen';
import { WalletScreen as ClientWalletScreen } from '../features/profile/screens/WalletScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';

import { LivreurDashboard } from '../features/agent/screens/LivreurDashboard';
import { LivreurJobsScreen } from '../features/agent/screens/LivreurJobsScreen';
import { LivreurWalletScreen } from '../features/agent/screens/LivreurWalletScreen';
import { LivreurProfileScreen } from '../features/agent/screens/LivreurProfileScreen';

import { EnterpriseDashboard } from '../features/enterprise/screens/dashboard/EnterpriseDashboard';
import { EnterpriseOrdersScreen } from '../features/enterprise/screens/OrdersScreen';
import { EnterpriseWalletScreen } from '../features/enterprise/screens/WalletScreen';

import { ManagerDashboard } from '../features/manager/screens/ManagerDashboard';
import { ManagerOrdersScreen } from '../features/manager/screens/ManagerOrdersScreen';
import { RevenueScreen } from '../features/manager/screens/RevenueScreen';

import { AdminDashboard } from '../features/admin/screens/AdminDashboard';
import { AdminSystemScreen } from '../features/admin/screens/AdminSystemScreen';

import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const getTabOptions = (isDark: boolean, colors: any) => ({
  headerShown: false,
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.icon,
  tabBarStyle: styles.tabBar,
  tabBarBackground: () => (
    <BlurView
      tint={isDark ? 'dark' : 'light'}
      intensity={isDark ? 30 : 80}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
  ),
});

export const ClientTabs = () => {
  const isDark = useColorScheme() === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  
  return (
    <Tab.Navigator screenOptions={getTabOptions(isDark, colors)}>
      <Tab.Screen 
        name="Home" 
        component={DashboardScreen} 
        options={{ 
          tabBarLabel: 'Accueil',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Orders" 
        component={ClientOrdersScreen} 
        options={{ 
          tabBarLabel: 'Commandes',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'receipt' : 'receipt-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Wallet" 
        component={ClientWalletScreen} 
        options={{ 
          tabBarLabel: 'Portefeuille',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
        }} 
      />
    </Tab.Navigator>
  );
};

export const AgentTabs = () => {
  const isDark = useColorScheme() === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  
  return (
    <Tab.Navigator screenOptions={getTabOptions(isDark, colors)}>
      <Tab.Screen 
        name="Home" 
        component={LivreurDashboard} 
        options={{ 
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'speedometer' : 'speedometer-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Orders" 
        component={LivreurJobsScreen} 
        options={{ 
          tabBarLabel: 'Missions',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'bicycle' : 'bicycle-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Wallet" 
        component={LivreurWalletScreen} 
        options={{ 
          tabBarLabel: 'Gains',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'cash' : 'cash-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={LivreurProfileScreen} 
        options={{ 
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'person-circle' : 'person-circle-outline'} size={size} color={color} />
        }} 
      />
    </Tab.Navigator>
  );
};

export const EnterpriseTabs = () => {
  const isDark = useColorScheme() === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  
  return (
    <Tab.Navigator screenOptions={getTabOptions(isDark, colors)}>
      <Tab.Screen 
        name="Home" 
        component={EnterpriseDashboard} 
        options={{ 
          tabBarLabel: 'Business',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'business' : 'business-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Orders" 
        component={EnterpriseOrdersScreen} 
        options={{ 
          tabBarLabel: 'Commandes',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'receipt' : 'receipt-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Wallet" 
        component={EnterpriseWalletScreen} 
        options={{ 
          tabBarLabel: 'Compte',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
        }} 
      />
    </Tab.Navigator>
  );
};

export const ManagerTabs = () => {
  const isDark = useColorScheme() === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  
  return (
    <Tab.Navigator screenOptions={getTabOptions(isDark, colors)}>
      <Tab.Screen 
        name="Home" 
        component={ManagerDashboard} 
        options={{ 
          tabBarLabel: 'Console',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Orders" 
        component={ManagerOrdersScreen} 
        options={{ 
          tabBarLabel: 'Commandes',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'receipt' : 'receipt-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Wallet" 
        component={RevenueScreen} 
        options={{ 
          tabBarLabel: 'Finances',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'pie-chart' : 'pie-chart-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
        }} 
      />
    </Tab.Navigator>
  );
};

export const AdminTabs = () => {
  const isDark = useColorScheme() === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  
  return (
    <Tab.Navigator screenOptions={getTabOptions(isDark, colors)}>
      <Tab.Screen 
        name="Home" 
        component={AdminDashboard} 
        options={{ 
          tabBarLabel: 'Supervision',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Wallet" 
        component={AdminSystemScreen} 
        options={{ 
          tabBarLabel: 'Système',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'settings' : 'settings-outline'} size={size} color={color} />
        }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          tabBarLabel: 'Admin',
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
        }} 
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    elevation: 0,
    height: Platform.OS === 'ios' ? 88 : 68,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    position: 'absolute',
  },
});
