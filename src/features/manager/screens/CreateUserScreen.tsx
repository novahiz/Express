import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  Alert,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import Animated, { 
  FadeInDown, 
  FadeInUp, 
  Layout, 
  SlideInRight,
  useAnimatedStyle,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { 
  UserPlus, 
  ChevronLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Truck, 
  Building2, 
  Lock,
  User,
  Check
} from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import AppBackground from '../../../core/components/AppBackground';
import { FocusableInputContainer } from '../../../core/components/ui/FocusableInputContainer';
import i18n from '../../../core/i18n';
import { translateSupabaseError } from '../../../core/i18n/translate-supabase-error';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useManagerStore } from '../../../core/store/use-manager-store';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

type UserRole = 'client' | 'agent' | 'enterprise';

export const CreateUserScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const managerId = useAuthStore((state) => state.user?.id);
  const createManagedUser = useManagerStore((state) => state.createManagedUser);
  
  const [role, setRole] = useState<UserRole>('client');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [neighborhood, setNeighborhood] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [password, setPassword] = useState('Welcome123!'); // Default password for management creation
  const [ifu, setIfu] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCreate = async () => {
    if (!managerId || !email || !name || !phone) {
      Alert.alert(
        i18n.t('manager.create_user.missing_title'),
        i18n.t('manager.create_user.missing_message')
      );
      return;
    }

    setIsLoading(true);
    try {
      await createManagedUser({
        managerId,
        role,
        fullName: name,
        email,
        phone,
        neighborhood,
        gender,
        vehicleType,
        ifu,
      });
      
      Alert.alert(i18n.t('manager.create_user.created_title'), i18n.t('manager.create_user.created_message', { role, name }), [
        { text: i18n.t('manager.create_user.created_button'), onPress: () => navigation.goBack() },
      ]);
      
      // Reset form
      setName('');
      setEmail('');
      setPhone('');
      setNeighborhood('');
      setVehicleType('');
      setIfu('');
      setRole('client');
      
    } catch (error: any) {
      Alert.alert(i18n.t('manager.create_user.error_title'), translateSupabaseError(error?.message) || i18n.t('manager.create_user.error_message'));
    } finally {
      setIsLoading(false);
    }
  };

  const renderInputField = (
    label: string, 
    value: string, 
    onChange: (t: string) => void, 
    placeholder: string, 
    icon: any,
    options: any = {}
  ) => {
    const Icon = icon;
    return (
      <Animated.View 
        layout={Layout.springify()} 
        entering={FadeInDown.duration(500).springify()}
        style={styles.inputWrapper}
      >
        <Text style={[styles.inputLabel, { color: colors.text }]}>{label}</Text>
        <FocusableInputContainer
          height={60}
          borderRadius={20}
          baseStyle={{
            backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
            borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
            borderWidth: 1,
          }}
          left={<Icon size={20} color={colors.primary} />}
          input={
            <AppTextInput
              style={[styles.input, { color: colors.text }]}
              value={value}
              onChangeText={onChange}
              placeholder={placeholder}
              placeholderTextColor={colors.muted}
              {...options}
            />
          }
        />
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <KeyboardAvoidingView 
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.header}>
            <TouchableOpacity 
              style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
              onPress={() => navigation.goBack()}
            >
              <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.title, { color: colors.text }]}>{i18n.t('manager.create_user.new_account')}</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView 
            contentContainerStyle={styles.scrollContent} 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Animated.View entering={FadeInUp.delay(100).duration(600).springify()}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{i18n.t('manager.create_user.profile_type')}</Text>
              <View style={styles.roleGrid}>
                {(['client', 'agent', 'enterprise'] as UserRole[]).map((r) => {
                  const isActive = role === r;
                  const RoleIcon = r === 'client' ? User : r === 'agent' ? Truck : Building2;
                  return (
                    <TouchableOpacity 
                      key={r}
                      style={[
                        styles.roleCard,
                        { 
                          backgroundColor: isActive ? colors.primary : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'),
                          borderColor: isActive ? colors.primary : 'transparent'
                        }
                      ]}
                      onPress={() => setRole(r)}
                    >
                      <RoleIcon size={24} color={isActive ? 'white' : colors.muted} />
                      <Text style={[styles.roleLabel, { color: isActive ? 'white' : colors.text }]}>
                        {r === 'agent'
                          ? i18n.t('manager.create_user.role_agent')
                          : r === 'enterprise'
                            ? i18n.t('manager.create_user.role_enterprise')
                            : i18n.t('manager.create_user.role_client')}
                      </Text>
                      {isActive && (
                        <Animated.View entering={SlideInRight} style={styles.checkIcon}>
                          <Check size={12} color="white" />
                        </Animated.View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Animated.View>

            <View style={styles.formContainer}>
              <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 10 }]}>{i18n.t('manager.create_user.general_info')}</Text>
              
              {renderInputField(
                i18n.t('manager.create_user.full_name'),
                name, 
                setName, 
                i18n.t('manager.create_user.full_name_placeholder'),
                User,
                { autoCapitalize: 'words' }
              )}

              {renderInputField(
                i18n.t('manager.create_user.email'),
                email, 
                setEmail, 
                i18n.t('manager.create_user.email_placeholder'),
                Mail,
                { keyboardType: 'email-address', autoCapitalize: 'none' }
              )}

              {renderInputField(
                i18n.t('manager.create_user.phone'),
                phone, 
                setPhone, 
                i18n.t('manager.create_user.phone_placeholder'),
                Phone,
                { keyboardType: 'phone-pad' }
              )}

              {renderInputField(
                i18n.t('manager.create_user.district'),
                neighborhood, 
                setNeighborhood, 
                i18n.t('manager.create_user.district_placeholder'),
                MapPin
              )}

              {role === 'client' && (
                <View style={styles.genderRow}>
                  <Text style={[styles.genderLabel, { color: colors.muted }]}>{i18n.t('manager.create_user.gender')}</Text>
                  <TouchableOpacity 
                    style={[styles.genderBtn, gender === 'M' && { backgroundColor: colors.primary + '20', borderColor: colors.primary }]} 
                    onPress={() => setGender('M')}
                  >
                    <Text style={[styles.genderText, { color: gender === 'M' ? colors.primary : colors.muted }]}>{i18n.t('manager.create_user.male')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.genderBtn, gender === 'F' && { backgroundColor: colors.primary + '20', borderColor: colors.primary }]} 
                    onPress={() => setGender('F')}
                  >
                    <Text style={[styles.genderText, { color: gender === 'F' ? colors.primary : colors.muted }]}>{i18n.t('manager.create_user.female')}</Text>
                  </TouchableOpacity>
                </View>
              )}

              {role === 'agent' && renderInputField(
                i18n.t('manager.create_user.vehicle_type'),
                vehicleType, 
                setVehicleType, 
                i18n.t('manager.create_user.vehicle_type_placeholder'),
                Truck
              )}

              {role === 'enterprise' && renderInputField(
                i18n.t('manager.create_user.ifu'),
                ifu, 
                setIfu, 
                "1234567890", 
                Building2,
                { keyboardType: 'numeric' }
              )}

              <View style={styles.passwordNotice}>
                <Lock size={14} color={colors.muted} />
                <Text style={[styles.noticeText, { color: colors.muted }]}>
                  {i18n.t('manager.create_user.temporary_password_notice')}
                </Text>
              </View>

              <TouchableOpacity 
                style={[styles.submitBtn, { backgroundColor: colors.primary }]}
                onPress={handleCreate}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <UserPlus size={20} color="white" />
                    <Text style={styles.submitText}>{i18n.t('manager.create_user.submit')}</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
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
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  genderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
    marginLeft: 5,
  },
  genderLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginRight: 5,
  },
  genderBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(155,161,166,0.15)',
  },
  genderText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.5,
    opacity: 0.5,
    marginBottom: 16,
  },
  roleGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 32,
  },
  roleCard: {
    flex: 1,
    height: 100,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    position: 'relative',
    gap: 8,
  },
  roleLabel: {
    fontSize: 13,
    fontWeight: '800',
  },
  checkIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 10,
    padding: 4,
  },
  formContainer: {
    gap: 16,
  },
  inputWrapper: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  passwordNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  noticeText: {
    fontSize: 12,
    fontWeight: '600',
    fontStyle: 'italic',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 64,
    borderRadius: 24,
    marginTop: 32,
    gap: 12,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  submitText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '900',
  },
});



