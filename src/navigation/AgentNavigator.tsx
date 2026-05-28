import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LivreurDashboard } from '../features/agent/screens/LivreurDashboard';
import { LivreurJobsScreen } from '../features/agent/screens/LivreurJobsScreen';
import { LivreurWalletScreen } from '../features/agent/screens/LivreurWalletScreen';
import { LivreurHistoryScreen } from '../features/agent/screens/LivreurHistoryScreen';
import { LivreurProfileScreen } from '../features/agent/screens/LivreurProfileScreen';
import { LivreurNotificationsScreen } from '../features/agent/screens/LivreurNotificationsScreen';
import { LivreurSupportScreen } from '../features/agent/screens/LivreurSupportScreen';
import { LivreurChatDetailScreen } from '../features/agent/screens/LivreurChatDetailScreen';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AgentNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="LivreurDashboard" component={LivreurDashboard} />
      <Stack.Screen name="LivreurJobs" component={LivreurJobsScreen} />
      <Stack.Screen name="LivreurWallet" component={LivreurWalletScreen} />
      <Stack.Screen name="LivreurHistory" component={LivreurHistoryScreen} />
      <Stack.Screen name="LivreurProfile" component={LivreurProfileScreen} />
      <Stack.Screen name="LivreurNotifications" component={LivreurNotificationsScreen} />
      <Stack.Screen name="LivreurSupport" component={LivreurSupportScreen} />
      <Stack.Screen name="LivreurChatDetail" component={LivreurChatDetailScreen} />
    </Stack.Navigator>
  );
}

