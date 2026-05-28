import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { useAddressStore } from '../../../core/store/use-address-store';
import { useLocationStore } from '../../../core/store/use-location-store';
import { useOrderStore } from '../../../core/store/use-order-store';
import { useConfigStore } from '../../../core/store/use-config-store';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { supabase } from '../../../core/lib/supabase';
import i18n from '../../../core/i18n';

type Step = 1 | 2 | 3;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function useOrderForm() {
  const navigation = useNavigation<NavigationProp>();
  const { addresses } = useAddressStore();
  const { pickupAddress, destinationAddress, clear } = useLocationStore();
  const { addOrder } = useOrderStore();
  const { features, fetchRemoteConfig } = useConfigStore();
  const { user } = useAuthStore();

  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState({
    pickupAddress: pickupAddress || '',
    pickupContact: '',
    deliveryAddress: destinationAddress || '',
    recipientName: '',
    recipientPhone: '',
    itemType: 'Colis',
    weight: '1',
    value: '',
    serviceLevel: 'standard', // standard, express
    paymentMethod: 'cash' as 'cash' | 'moov' | 'mtn' | 'wallet',
    paymentTime: 'at_delivery' as 'at_order' | 'at_delivery',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRemoteConfig();
  }, []);

  useEffect(() => {
    if (pickupAddress) {
      setFormData((prev) => ({ ...prev, pickupAddress }));
    }
    if (destinationAddress) {
      setFormData((prev) => ({ ...prev, deliveryAddress: destinationAddress }));
    }
  }, [destinationAddress, pickupAddress]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (!features.isServiceOpen) {
      Alert.alert(i18n.t('orders.alerts.service_closed_title'), i18n.t('orders.alerts.service_closed_message'));
      return;
    }
    if (step === 1) {
      if (!formData.deliveryAddress || !formData.recipientName || !formData.recipientPhone) {
        Alert.alert(i18n.t('orders.alerts.missing_fields_title'), i18n.t('orders.alerts.missing_fields_message'));
        return;
      }
    }
    if (step < 3) setStep((step + 1) as Step);
  };

  const prevStep = () => {
    if (step > 1) setStep((step - 1) as Step);
    else navigation.goBack();
  };

  const calculateTotal = () => {
    let base = 1500;
    if (formData.serviceLevel === 'express') base += 1000;
    const weightNum = parseFloat(formData.weight) || 1;
    if (weightNum > 5) base += (weightNum - 5) * 200;
    return base;
  };

  const handleCreateOrder = async () => {
    if (!features.isServiceOpen) return;
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    const total = calculateTotal();
    
    try {
      if (!user?.id) {
        Alert.alert(i18n.t('orders.alerts.auth_required_title'), i18n.t('orders.alerts.auth_required_message'));
        return;
      }

      const fullPayload = {
        user_id: user?.id,
        service: formData.serviceLevel === 'express' ? 'Express' : 'Standard',
        status: 'pending',
        payment_status: formData.paymentTime === 'at_order' ? 'paid' : 'pending',
        payment_method: formData.paymentMethod,
        payment_time: formData.paymentTime,
        pickup_address: formData.pickupAddress || 'Ma position actuelle',
        delivery_address: formData.deliveryAddress,
        recipient_name: formData.recipientName,
        recipient_phone: formData.recipientPhone,
        delivery_contact_name: formData.recipientName,
        delivery_contact_phone: formData.recipientPhone,
        item_type: formData.itemType,
        items_description: formData.itemType,
        weight: formData.weight,
        value: parseFloat(formData.value) || 0,
        price: total,
        price_value: total,
        progress: 0,
      };

      const legacyPayload = {
        user_id: user?.id,
        status: 'pending',
        type: formData.serviceLevel,
        payment_status: formData.paymentTime === 'at_order' ? 'paid' : 'pending',
        pickup_address: formData.pickupAddress || 'Ma position actuelle',
        delivery_address: formData.deliveryAddress,
        delivery_contact_name: formData.recipientName,
        delivery_contact_phone: formData.recipientPhone,
        items_description: formData.itemType,
        weight: formData.weight,
        price: total,
      };

      let { data, error } = await supabase
        .from('orders')
        .insert(fullPayload)
        .select()
        .single();

      if (error && ['PGRST204', 'PGRST205', '42703'].includes(error.code || '')) {
        const fallback = await supabase
          .from('orders')
          .insert(legacyPayload)
          .select()
          .single();

        data = fallback.data;
        error = fallback.error;
      }

      if (error) throw error;

      addOrder({
        ...data,
        id: data.id,
        service: data.service || (formData.serviceLevel === 'express' ? 'Express' : 'Standard'),
        status: data.status || 'pending',
        paymentStatus: data.payment_status || (formData.paymentTime === 'at_order' ? 'paid' : 'pending'),
        paymentMethod: formData.paymentMethod,
        paymentTime: formData.paymentTime,
        pickup: data.pickup_address || formData.pickupAddress || 'Ma position actuelle',
        destination: data.delivery_address || formData.deliveryAddress,
        priceValue: Number(data.price_value ?? data.price ?? total),
        price: `${Number(data.price_value ?? data.price ?? total).toLocaleString('fr-FR')} FCFA`,
        date: data.created_at,
        progress: data.progress ?? 0,
      });
      clear();
      
      navigation.replace('MainTabs');
    } catch (e) {
      console.error('[NewOrder] Error creating order:', e);
      Alert.alert(i18n.t('common.error_title'), i18n.t('orders.alerts.create_error_message'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    step,
    setStep,
    formData,
    handleInputChange,
    nextStep,
    prevStep,
    calculateTotal,
    handleCreateOrder,
    isSubmitting,
    addresses,
    user
  };
}

