import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FleetTrackingScreen } from '../features/enterprise/screens/FleetTrackingScreen';
import { AnalyticsScreen } from '../features/enterprise/screens/AnalyticsScreen';
import { TeamScreen } from '../features/enterprise/screens/TeamScreen';
import { DocumentsScreen } from '../features/enterprise/screens/DocumentsScreen';
import { BulkOrdersScreen } from '../features/enterprise/screens/BulkOrdersScreen';
import { OrderTemplatesScreen } from '../features/enterprise/screens/OrderTemplatesScreen';
import { PickupsScreen } from '../features/enterprise/screens/PickupsScreen';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function EnterpriseNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="FleetTracking" component={FleetTrackingScreen} />
      <Stack.Screen name="Analytics" component={AnalyticsScreen} />
      <Stack.Screen name="Team" component={TeamScreen} />
      <Stack.Screen name="Documents" component={DocumentsScreen} />
      <Stack.Screen name="BulkOrders" component={BulkOrdersScreen} />
      <Stack.Screen name="OrderTemplates" component={OrderTemplatesScreen} />
      <Stack.Screen name="Pickups" component={PickupsScreen} />
    </Stack.Navigator>
  );
}

