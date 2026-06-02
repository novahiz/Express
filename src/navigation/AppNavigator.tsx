import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../core/store/use-auth-store';

import AuthNavigator from './AuthNavigator';
import TabNavigator from './TabNavigator';
import { NewOrderScreen } from '../features/orders/screens/NewOrderScreen';
import { OrderDetailsScreen } from '../features/orders/screens/OrderDetailsScreen';
import { AddressesScreen } from '../features/profile/screens/AddressesScreen';
import { SupportScreen } from '../features/home/screens/SupportScreen';
import { EditProfileScreen } from '../features/profile/screens/EditProfileScreen';
import { PaymentMethodsScreen } from '../features/profile/screens/PaymentMethodsScreen';
import { SecurityScreen } from '../features/profile/screens/SecurityScreen';
import { NotificationsScreen } from '../features/home/screens/NotificationsScreen';
import { SearchModalScreen } from '../features/home/screens/SearchModalScreen';
import { FleetTrackingScreen } from '../features/enterprise/screens/FleetTrackingScreen';
import { AnalyticsScreen } from '../features/enterprise/screens/AnalyticsScreen';
import { TeamScreen } from '../features/enterprise/screens/TeamScreen';
import { DocumentsScreen } from '../features/enterprise/screens/DocumentsScreen';
import { BulkOrdersScreen } from '../features/enterprise/screens/BulkOrdersScreen';
import { OrderTemplatesScreen } from '../features/enterprise/screens/OrderTemplatesScreen';
import { PickupsScreen } from '../features/enterprise/screens/PickupsScreen';
import { LivreurHistoryScreen } from '../features/agent/screens/LivreurHistoryScreen';
import { LivreurNotificationsScreen } from '../features/agent/screens/LivreurNotificationsScreen';
import { LivreurSupportScreen } from '../features/agent/screens/LivreurSupportScreen';
import { LivreurChatDetailScreen } from '../features/agent/screens/LivreurChatDetailScreen';
import { LivreursScreen } from '../features/manager/screens/LivreursScreen';
import { RevenueScreen } from '../features/manager/screens/RevenueScreen';
import { DisputesScreen } from '../features/manager/screens/DisputesScreen';
import { CreateUserScreen } from '../features/manager/screens/CreateUserScreen';
import { ManagerSettingsScreen } from '../features/manager/screens/ManagerSettings';
import { ManagerOrdersScreen } from '../features/manager/screens/ManagerOrdersScreen';
import { AdminUsersScreen } from '../features/admin/screens/AdminUsersScreen';
import { AdminSystemScreen } from '../features/admin/screens/AdminSystemScreen';
import { AdminLogsScreen } from '../features/admin/screens/AdminLogsScreen';
import { AdminReportsScreen } from '../features/admin/screens/AdminReportsScreen';

import { RootStackParamList } from './types';

// Note: ManagerNavigator, AdminNavigator, AgentNavigator, EnterpriseNavigator, ClientNavigator
// are kept as standalone navigators for potential nested navigation or deep-linking.
// The screens below are registered directly in the root stack for role-based access.

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { isAuthenticated, isLoading, user, initializeAuth } = useAuthStore();

  React.useEffect(() => {
    const unsubscribe = initializeAuth();
    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return null;
  }

  const role = user?.role || 'client';

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={TabNavigator} />
            
            {/* Common Screens accessible to all roles */}
            <Stack.Group screenOptions={{ animation: 'slide_from_right' }}>
              <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
              <Stack.Screen name="Support" component={SupportScreen} />
              <Stack.Screen name="EditProfile" component={EditProfileScreen} />
              <Stack.Screen name="Security" component={SecurityScreen} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} />
              <Stack.Screen name="Addresses" component={AddressesScreen} />
              <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
              <Stack.Screen
                name="SearchModal"
                component={SearchModalScreen}
                options={{ presentation: 'modal', animation: 'fade_from_bottom' }}
              />
            </Stack.Group>

            {/* Role-Specific Fragments */}
            {role === 'client' && (
              <Stack.Group>
                <Stack.Screen name="NewOrder" component={NewOrderScreen} />
              </Stack.Group>
            )}

            {(role === 'enterprise') && (
              <Stack.Group>
                <Stack.Screen name="FleetTracking" component={FleetTrackingScreen} />
                <Stack.Screen name="Analytics" component={AnalyticsScreen} />
                <Stack.Screen name="Team" component={TeamScreen} />
                <Stack.Screen name="Documents" component={DocumentsScreen} />
                <Stack.Screen name="BulkOrders" component={BulkOrdersScreen} />
                <Stack.Screen name="OrderTemplates" component={OrderTemplatesScreen} />
                <Stack.Screen name="Pickups" component={PickupsScreen} />
              </Stack.Group>
            )}

            {(role === 'agent' || role === 'driver' || role === 'livreur') && (
              <Stack.Group>
                <Stack.Screen name="LivreurHistory" component={LivreurHistoryScreen} />
                <Stack.Screen name="LivreurNotifications" component={LivreurNotificationsScreen} />
                <Stack.Screen name="LivreurSupport" component={LivreurSupportScreen} />
                <Stack.Screen name="LivreurChatDetail" component={LivreurChatDetailScreen} />
              </Stack.Group>
            )}

            {role === 'manager' && (
              <Stack.Group>
                <Stack.Screen name="Livreurs" component={LivreursScreen} />
                <Stack.Screen name="Revenue" component={RevenueScreen} />
                <Stack.Screen name="Disputes" component={DisputesScreen} />
                <Stack.Screen name="CreateUser" component={CreateUserScreen} />
                <Stack.Screen name="ManagerSettings" component={ManagerSettingsScreen} />
                <Stack.Screen name="ManagerOrders" component={ManagerOrdersScreen} />
              </Stack.Group>
            )}

            {role === 'admin' && (
              <Stack.Group>
                <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
                <Stack.Screen name="AdminSystem" component={AdminSystemScreen} />
                <Stack.Screen name="AdminLogs" component={AdminLogsScreen} />
                <Stack.Screen name="AdminReports" component={AdminReportsScreen} />
              </Stack.Group>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}


