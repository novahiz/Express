import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NewOrderScreen } from '../features/orders/screens/NewOrderScreen';
import { OrderDetailsScreen } from '../features/orders/screens/OrderDetailsScreen';
import { AddressesScreen } from '../features/profile/screens/AddressesScreen';
import { SupportScreen } from '../features/home/screens/SupportScreen';
import { EditProfileScreen } from '../features/profile/screens/EditProfileScreen';
import { PaymentMethodsScreen } from '../features/profile/screens/PaymentMethodsScreen';
import { SecurityScreen } from '../features/profile/screens/SecurityScreen';
import { NotificationsScreen } from '../features/home/screens/NotificationsScreen';
import { SearchModalScreen } from '../features/home/screens/SearchModalScreen';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function ClientNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="NewOrder" component={NewOrderScreen} />
      <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
      <Stack.Screen name="Addresses" component={AddressesScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
      <Stack.Screen name="Security" component={SecurityScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen 
        name="SearchModal" 
        component={SearchModalScreen} 
        options={{ presentation: 'modal', animation: 'fade_from_bottom' }}
      />
    </Stack.Navigator>
  );
}
