import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  Modal, 
  FlatList, 
  Dimensions,
  Platform
} from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { X, Globe2, ChevronRight } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';

const { width, height } = Dimensions.get('window');

export interface Country {
  name: string;
  code: string;
  flag: string;
  callingCode: string;
}

const WEST_AFRICAN_COUNTRIES: Country[] = [
  { name: 'Bénin', code: 'BJ', flag: '🇧🇯', callingCode: '229' },
  { name: 'Burkina Faso', code: 'BF', flag: '🇧🇫', callingCode: '226' },
  { name: 'Côte d\'Ivoire', code: 'CI', flag: '🇨🇮', callingCode: '225' },
  { name: 'Sénégal', code: 'SN', flag: '🇸🇳', callingCode: '221' },
  { name: 'Togo', code: 'TG', flag: '🇹🇬', callingCode: '228' },
  { name: 'Mali', code: 'ML', flag: '🇲🇱', callingCode: '223' },
  { name: 'Niger', code: 'NE', flag: '🇳🇪', callingCode: '227' },
  { name: 'Guinée', code: 'GN', flag: '🇬🇳', callingCode: '224' },
  { name: 'Ghana', code: 'GH', flag: '🇬🇭', callingCode: '233' },
  { name: 'Nigeria', code: 'NG', flag: '🇳🇬', callingCode: '234' },
  { name: 'Libéria', code: 'LR', flag: '🇱🇷', callingCode: '231' },
  { name: 'Sierra Leone', code: 'SL', flag: '🇸🇱', callingCode: '232' },
  { name: 'Gambie', code: 'GM', flag: '🇬🇲', callingCode: '220' },
  { name: 'Guinée-Bissau', code: 'GW', flag: '🇬🇼', callingCode: '245' },
  { name: 'Cap-Vert', code: 'CV', flag: '🇨🇻', callingCode: '238' },
  { name: 'Mauritanie', code: 'MR', flag: '🇲🇷', callingCode: '222' },
];

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (country: Country) => void;
}

export const CountrySelectionModal: React.FC<Props> = ({ visible, onClose, onSelect }) => {
  const { colors, isDark } = useTheme();

  const renderCountry = ({ item, index }: { item: Country; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(400)}>
      <TouchableOpacity 
        style={[
          styles.countryItem, 
          { 
            backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'
          }
        ]}
        onPress={() => {
          onSelect(item);
          onClose();
        }}
      >
        <View style={styles.countryMain}>
          <Text style={styles.flag}>{item.flag}</Text>
          <View style={styles.countryInfo}>
            <Text style={[styles.countryName, { color: colors.text }]}>{item.name}</Text>
            <Text style={[styles.callingCode, { color: colors.muted }]}>+{item.callingCode}</Text>
          </View>
        </View>
        <ChevronRight size={18} color={colors.muted} />
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <BlurView intensity={20} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        
        <Animated.View 
          entering={FadeInUp.springify()} 
          style={[
            styles.modalContent, 
            { 
              backgroundColor: colors.background,
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'
            }
          ]}
        >
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <View style={[styles.iconBox, { backgroundColor: colors.primary + '15' }]}>
                <Globe2 size={22} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.title, { color: colors.text }]}>Choisir votre pays</Text>
                <Text style={[styles.subtitle, { color: colors.muted }]}>Afrique de l'Ouest</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          <FlatList
            data={WEST_AFRICAN_COUNTRIES}
            keyExtractor={(item) => item.code}
            renderItem={renderCountry}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  callingCode: {
    fontSize: 13,
    fontWeight: '600',
  },
  closeBtn: {
    alignItems: 'center',
    borderRadius: 14,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  countryInfo: {
    gap: 2,
  },
  countryItem: {
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    padding: 16,
  },
  countryMain: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  countryName: {
    fontSize: 16,
    fontWeight: '800',
  },
  flag: {
    fontSize: 24,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 24,
    paddingBottom: 20,
  },
  iconBox: {
    alignItems: 'center',
    borderRadius: 16,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  listContent: {
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  modalContent: {
    borderRadius: 32,
    borderWidth: 1,
    elevation: 10,
    maxHeight: height * 0.75,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    width: '100%',
  },
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  titleContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
});
