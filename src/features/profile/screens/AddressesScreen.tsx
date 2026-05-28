import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Platform,
  Alert,
  Modal,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ArrowLeft, 
  Search, 
  MapPin, 
  Trash2, 
  Plus, 
  Lightbulb,
  Building2,
  Briefcase,
  Home,
  X
} from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAddressStore, Address } from '../../../core/store/use-address-store';
import i18n from '../../../core/i18n';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const AddressesScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark } = useTheme();
  const { addresses, addAddress, removeAddress } = useAddressStore();
  
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newType, setNewType] = useState<'home' | 'office' | 'warehouse' | 'delivery'>('home');

  const handleDelete = (id: string) => {
    Alert.alert(
      i18n.t('profile.addresses.delete_title'),
      i18n.t('profile.addresses.delete_message'),
      [
        { text: i18n.t('common.cancel'), style: "cancel" },
        { 
          text: i18n.t('common.delete'), 
          style: "destructive",
          onPress: () => removeAddress(id)
        }
      ]
    );
  };

  const handleAddAddress = () => {
    if (!newLabel || !newAddress) {
      Alert.alert(i18n.t('common.error_title'), i18n.t('profile.addresses.required_fields'));
      return;
    }
    const newEntry: Address = {
      id: Date.now().toString(),
      name: newLabel,
      address: newAddress,
      type: newType === 'home' ? 'client' : newType as any,
      contactName: '',
      contactPhone: ''
    };
    addAddress(newEntry);
    setAddModalVisible(false);
    setNewLabel('');
    setNewAddress('');
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'warehouse': return <Building2 size={24} color={colors.primary} />;
      case 'office': return <Briefcase size={24} color={colors.primary} />;
      case 'client':
      case 'home': return <Home size={24} color={colors.primary} />;
      default: return <MapPin size={24} color={colors.primary} />;
    }
  };

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>{i18n.t('profile.addresses.title')}</Text>
          <TouchableOpacity style={styles.headerIcon}>
            <Search size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>{i18n.t('profile.addresses.saved_places')}</Text>

          {addresses.map((item, index) => (
            <Animated.View 
              key={item.id}
              entering={FadeInDown.delay(index * 100).duration(600).springify()}
              style={[styles.addressCard, { backgroundColor: isDark ? colors.card : '#F9FAFB', borderColor: colors.border }]}
            >
              <View style={[styles.iconContainer, { backgroundColor: isDark ? colors.background : '#FFFFFF' }]}>
                {getIcon(item.type)}
              </View>
              <View style={styles.addressInfo}>
                <Text style={[styles.addressLabel, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.addressText, { color: colors.muted }]} numberOfLines={2}>{item.address}</Text>
              </View>
              <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                <Trash2 size={18} color="#EF4444" />
              </TouchableOpacity>
            </Animated.View>
          ))}

          <Animated.View 
            entering={FadeInUp.delay(400).duration(600).springify()}
            style={styles.addSection}
          >
            <TouchableOpacity 
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
              onPress={() => setAddModalVisible(true)}
            >
              <Plus size={24} color="#FFF" />
              <Text style={styles.addBtnText}>{i18n.t('profile.addresses.add_new')}</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={[styles.tipSection, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED', borderColor: isDark ? 'rgba(255,140,51,0.28)' : '#FFEDD5' }]}>
            <View style={[styles.tipIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#FFF7ED' }]}>
              <Lightbulb size={20} color={colors.primary} />
            </View>
            <Text style={[styles.tipText, { color: isDark ? '#FDBA74' : '#9A3412' }]}>
              {i18n.t('profile.addresses.tip')}
            </Text>
          </View>

        </ScrollView>
      </SafeAreaView>

      {/* Modal Ajout d'adresse */}
      <Modal visible={isAddModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{i18n.t('profile.addresses.new_address')}</Text>
              <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                <X size={24} color={colors.muted} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>{i18n.t('profile.addresses.place_type')}</Text>
              <View style={styles.typeSelector}>
                {(['home', 'office', 'warehouse'] as const).map((t) => (
                  <TouchableOpacity 
                    key={t}
                    onPress={() => setNewType(t)}
                    style={[
                      styles.typeOption, 
                      { borderColor: colors.border, backgroundColor: isDark ? colors.background : colors.card },
                      newType === t && { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED', borderColor: colors.primary }
                    ]}
                  >
                    <Text style={[
                      styles.typeOptionText, 
                      { color: newType === t ? colors.primary : colors.muted }
                    ]}>
                      {t === 'home' ? i18n.t('profile.addresses.home') : t === 'office' ? i18n.t('profile.addresses.office') : i18n.t('profile.addresses.warehouse')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.inputLabel, { color: colors.text }]}>{i18n.t('profile.addresses.label')}</Text>
              <AppTextInput 
                style={[styles.inputField, { color: colors.text, borderColor: colors.border, backgroundColor: isDark ? colors.background : colors.card }]} 
                value={newLabel}
                onChangeText={setNewLabel}
                placeholder={i18n.t('profile.addresses.label_placeholder')}
                placeholderTextColor={colors.muted}
              />

              <Text style={[styles.inputLabel, { color: colors.text }]}>{i18n.t('profile.addresses.physical_address')}</Text>
              <AppTextInput 
                style={[styles.inputField, { color: colors.text, borderColor: colors.border, backgroundColor: isDark ? colors.background : colors.card, height: 80, paddingTop: 12 }]} 
                value={newAddress}
                onChangeText={setNewAddress}
                placeholder={i18n.t('profile.addresses.address_placeholder')}
                placeholderTextColor={colors.muted}
                multiline
              />

              <TouchableOpacity 
                style={[styles.modalSave, { backgroundColor: colors.primary }]} 
                onPress={handleAddAddress}
              >
                <Text style={styles.modalSaveText}>{i18n.t('profile.addresses.save_address')}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800' as any,
  },
  headerIcon: {
    padding: 8,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800' as any,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 20,
    marginTop: 8,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  addressInfo: {
    flex: 1,
    marginLeft: 16,
    paddingRight: 8,
  },
  addressLabel: {
    fontSize: 16,
    fontWeight: '700' as any,
    marginBottom: 4,
  },
  addressText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    fontWeight: '500' as any,
  },
  deleteBtn: {
    padding: 8,
  },
  addSection: {
    marginTop: 8,
    marginBottom: 24,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 20,
    gap: 12,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700' as any,
  },
  tipSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: '#9A3412',
    lineHeight: 20,
    fontWeight: '500' as any,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    width: '100%',
    height: '70%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800' as any,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700' as any,
    marginBottom: 12,
    marginTop: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  typeOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    alignItems: 'center',
  },
  typeOptionText: {
    fontSize: 13,
    fontWeight: '700' as any,
  },
  inputField: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    fontSize: 16,
    fontWeight: '500' as any,
  },
  modalSave: {
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 40,
  },
  modalSaveText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800' as any,
  },
});







