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
  addBtn: {
    alignItems: 'center',
    borderRadius: 20,
    elevation: 4,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    padding: 18,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700' as any,
  },
  addSection: {
    marginBottom: 24,
    marginTop: 8,
  },
  addressCard: {
    alignItems: 'center',
    borderColor: '#F3F4F6',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 16,
    padding: 16,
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
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500' as any,
    lineHeight: 18,
  },
  backButton: {
    padding: 8,
  },
  container: {
    flex: 1,
  },
  deleteBtn: {
    padding: 8,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerIcon: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800' as any,
  },
  iconContainer: {
    alignItems: 'center',
    borderRadius: 14,
    elevation: 2,
    height: 48,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    width: 48,
  },
  inputField: {
    borderRadius: 16,
    borderWidth: 1,
    fontSize: 16,
    fontWeight: '500' as any,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700' as any,
    marginBottom: 12,
    marginTop: 16,
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: '70%',
    padding: 24,
    width: '100%',
  },
  modalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  modalOverlay: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSave: {
    alignItems: 'center',
    borderRadius: 20,
    marginBottom: 40,
    marginTop: 32,
    paddingVertical: 18,
  },
  modalSaveText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800' as any,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800' as any,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800' as any,
    letterSpacing: 1.2,
    marginBottom: 20,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  tipIcon: {
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    marginRight: 16,
    width: 40,
  },
  tipSection: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 20,
  },
  tipText: {
    color: '#9A3412',
    flex: 1,
    fontSize: 13,
    fontWeight: '500' as any,
    lineHeight: 20,
  },
  typeOption: {
    alignItems: 'center',
    borderColor: '#F3F4F6',
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  typeOptionText: {
    fontSize: 13,
    fontWeight: '700' as any,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
});







