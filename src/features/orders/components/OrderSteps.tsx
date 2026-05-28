import React from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { MapPin, Navigation as NavigationIcon, User, Phone, Package, FileText, Utensils, ShieldAlert, Shirt, Bike, Zap, Clock, Info } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { FocusableInputContainer } from '../../../core/components/ui/FocusableInputContainer';

const { width } = Dimensions.get('window');

interface OrderStepProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  addresses?: any[];
}

export const OrderStep1: React.FC<OrderStepProps> = ({ formData, handleInputChange, addresses }) => {
  const { colors, isDark } = useTheme();
  return (
    <Animated.View entering={FadeInRight} style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>Itinéraire</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: colors.muted }]}>Point de retrait</Text>
        <FocusableInputContainer
          height={56}
          borderRadius={16}
          baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
          left={<MapPin size={20} color={colors.primary} />}
          input={
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Ma position actuelle"
              placeholderTextColor={colors.muted}
              value={formData.pickupAddress}
              onChangeText={(v) => handleInputChange('pickupAddress', v)}
            />
          }
        />
        {addresses && addresses.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickAddressList}>
            {addresses.slice(0, 3).map((addr, i) => (
              <TouchableOpacity key={i} onPress={() => handleInputChange('pickupAddress', addr.address)} style={[styles.quickAddressChip, { backgroundColor: colors.primary + '15' }]}>
                <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '600' }}>{addr.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: colors.muted }]}>Destination *</Text>
        <FocusableInputContainer
          height={56}
          borderRadius={16}
          baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
          left={<NavigationIcon size={20} color="#FF5252" />}
          input={
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Où livrer ?"
              placeholderTextColor={colors.muted}
              value={formData.deliveryAddress}
              onChangeText={(v) => handleInputChange('deliveryAddress', v)}
            />
          }
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={[styles.label, { color: colors.muted }]}>Destinataire *</Text>
          <FocusableInputContainer
            height={56}
            borderRadius={16}
            baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
            left={<User size={18} color={colors.muted} />}
            input={
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Nom"
                placeholderTextColor={colors.muted}
                value={formData.recipientName}
                onChangeText={(v) => handleInputChange('recipientName', v)}
              />
            }
          />
        </View>
        <View style={[styles.inputGroup, { flex: 1.2 }]}>
          <Text style={[styles.label, { color: colors.muted }]}>Téléphone *</Text>
          <FocusableInputContainer
            height={56}
            borderRadius={16}
            baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
            left={<Phone size={18} color={colors.muted} />}
            input={
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="97..."
                placeholderTextColor={colors.muted}
                keyboardType="phone-pad"
                value={formData.recipientPhone}
                onChangeText={(v) => handleInputChange('recipientPhone', v)}
              />
            }
          />
        </View>
      </View>
    </Animated.View>
  );
};

export const OrderStep2: React.FC<OrderStepProps> = ({ formData, handleInputChange }) => {
  const { colors } = useTheme();
  
  const itemTypes = [
    { label: 'Colis', icon: Package },
    { label: 'Doc', icon: FileText },
    { label: 'Repas', icon: Utensils },
    { label: 'Fragile', icon: ShieldAlert },
    { label: 'Habits', icon: Shirt },
  ];

  return (
    <Animated.View entering={FadeInRight} style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>Détails du colis</Text>
      
      <Text style={[styles.label, { color: colors.muted, marginBottom: 12 }]}>Type d'article</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.itemTypeScroll}>
        {itemTypes.map((type, i) => {
          const Icon = type.icon;
          const isSelected = formData.itemType === type.label;
          return (
            <TouchableOpacity 
              key={i} 
              onPress={() => handleInputChange('itemType', type.label)}
              style={[styles.typeCard, { backgroundColor: isSelected ? colors.primary : colors.card, borderColor: isSelected ? colors.primary : colors.border }]}
            >
              <Icon size={24} color={isSelected ? '#FFF' : colors.text} />
              <Text style={[styles.typeLabel, { color: isSelected ? '#FFF' : colors.text }]}>{type.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={[styles.label, { color: colors.muted }]}>Poids (kg)</Text>
          <FocusableInputContainer
            height={56}
            borderRadius={16}
            baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
            input={
              <TextInput
                style={[styles.input, { color: colors.text }]}
                keyboardType="numeric"
                value={formData.weight}
                onChangeText={(v) => handleInputChange('weight', v)}
              />
            }
          />
        </View>
        <View style={[styles.inputGroup, { flex: 1.5 }]}>
          <Text style={[styles.label, { color: colors.muted }]}>Valeur approx. (FCFA)</Text>
          <FocusableInputContainer
            height={56}
            borderRadius={16}
            baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
            input={
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Ex: 5000"
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
                value={formData.value}
                onChangeText={(v) => handleInputChange('value', v)}
              />
            }
          />
        </View>
      </View>

      <View style={[styles.infoBox, { backgroundColor: colors.primary + '10' }]}>
        <Info size={16} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.primary }]}>
          Pour les colis {'>'} 5kg, un supplément de 200 FCFA par kg s'applique.
        </Text>
      </View>
    </Animated.View>
  );
};

export const OrderStep3: React.FC<OrderStepProps & { calculateTotal: () => number }> = ({ formData, handleInputChange, calculateTotal }) => {
  const { colors } = useTheme();
  const total = calculateTotal();

  return (
    <Animated.View entering={FadeInRight} style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>Service & Paiement</Text>

      <View style={styles.serviceRow}>
        <TouchableOpacity 
          style={[styles.serviceCard, formData.serviceLevel === 'standard' && { borderColor: colors.primary, backgroundColor: colors.primary + '08' }, { borderColor: colors.border }]}
          onPress={() => handleInputChange('serviceLevel', 'standard')}
        >
          <Bike size={24} color={formData.serviceLevel === 'standard' ? colors.primary : colors.muted} />
          <Text style={[styles.serviceName, { color: colors.text }]}>Standard</Text>
          <Text style={[styles.servicePrice, { color: colors.muted }]}>1 500 FCFA</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.serviceCard, formData.serviceLevel === 'express' && { borderColor: colors.primary, backgroundColor: colors.primary + '08' }, { borderColor: colors.border }]}
          onPress={() => handleInputChange('serviceLevel', 'express')}
        >
          <Zap size={24} color={formData.serviceLevel === 'express' ? colors.primary : colors.muted} />
          <Text style={[styles.serviceName, { color: colors.text }]}>Express</Text>
          <Text style={[styles.servicePrice, { color: colors.muted }]}>+ 1 000 FCFA</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.summaryRow}>
          <Text style={{ color: colors.muted }}>Service choisi</Text>
          <Text style={{ color: colors.text, fontWeight: '700' }}>{formData.serviceLevel.toUpperCase()}</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryRow}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600' }}>Total à payer</Text>
          <Text style={{ color: colors.primary, fontSize: 22, fontWeight: '800' }}>{total.toLocaleString()} FCFA</Text>
        </View>
      </View>

      <View style={styles.paymentTimeBox}>
        <TouchableOpacity 
          style={[styles.pTimeBtn, formData.paymentTime === 'at_delivery' && { backgroundColor: colors.primary }]}
          onPress={() => handleInputChange('paymentTime', 'at_delivery')}
        >
          <Clock size={18} color={formData.paymentTime === 'at_delivery' ? '#FFF' : colors.muted} />
          <Text style={[styles.pTimeText, { color: formData.paymentTime === 'at_delivery' ? '#FFF' : colors.text }]}>Payer à la livraison</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  stepContainer: { width: width - 48 },
  stepTitle: { fontSize: 24, fontWeight: '800', marginBottom: 24 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 8, marginLeft: 4 },
  inputWrapper: { height: 56, borderRadius: 16, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  input: { flex: 1, fontSize: 16, fontWeight: '600' },
  quickAddressList: { marginTop: 8, flexDirection: 'row' },
  quickAddressChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginRight: 8 },
  row: { flexDirection: 'row', gap: 12 },
  itemTypeScroll: { flexDirection: 'row', marginBottom: 20 },
  typeCard: { width: 85, height: 85, borderRadius: 20, borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginRight: 12, gap: 8 },
  typeLabel: { fontSize: 13, fontWeight: '700' },
  infoBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, marginTop: 10 },
  infoText: { fontSize: 12, fontWeight: '600', flex: 1 },
  serviceRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  serviceCard: { flex: 1, padding: 20, borderRadius: 24, borderWidth: 2, alignItems: 'center', gap: 8 },
  serviceName: { fontSize: 16, fontWeight: '800' },
  servicePrice: { fontSize: 13, fontWeight: '600' },
  summaryCard: { padding: 20, borderRadius: 24, borderWidth: 1, gap: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  divider: { height: 1, width: '100%' },
  paymentTimeBox: { marginTop: 24 },
  pTimeBtn: { height: 56, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  pTimeText: { fontSize: 16, fontWeight: '700' }
});


