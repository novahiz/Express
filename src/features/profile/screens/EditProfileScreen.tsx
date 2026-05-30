import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform,
  Alert,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ChevronLeft, 
  User, 
  Calendar, 
  MapPin, 
  Globe, 
  CheckCircle2,
  ChevronDown,
  ChevronUp
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInUp, FadeInDown, FadeInRight } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import ModernToast, { ToastRef } from '../../../core/components/ModernToast';
import { useRef } from 'react';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { supabase } from '../../../core/lib/supabase';
import i18n from '../../../core/i18n';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

const WEST_AFRICAN_COUNTRIES = [
  "Bénin", "Burkina Faso", "Cap-Vert", "Côte d'Ivoire", "Gambie", 
  "Ghana", "Guinée", "Guinée-Bissau", "Libéria", "Mali", 
  "Niger", "Nigéria", "Sénégal", "Sierra Leone", "Togo"
];

export const EditProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const { user, syncUserWithSupabase } = useAuthStore();
  const toastRef = useRef<ToastRef>(null);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' | 'warning' = 'error') => {
    toastRef.current?.show(msg, type);
  };

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    age: user?.age?.toString() || '',
    city: user?.city || '',
    country: user?.country || 'Bénin',
    gender: user?.gender || 'M',
  });

  const [showCountryDropdown, setShowCountryDropdown] = useState(false);

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.city.trim() || !formData.country) {
      showToast(i18n.t('profile.alerts.required_fields'), 'warning');
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.name,
          age: formData.age ? parseInt(formData.age) : null,
          city: formData.city,
          country: formData.country,
          gender: formData.gender,
        })
        .eq('id', user?.id);

      if (error) throw error;

      await syncUserWithSupabase();
      
      showToast(i18n.t('profile.alerts.updated_success'), 'success');
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error) {
      console.error('[EditProfile] Save error:', error);
      showToast(i18n.t('profile.alerts.update_error'), 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={[styles.backButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
          >
            <ChevronLeft size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Modifier le Profil</Text>
          <View style={{ width: 44 }} />
        </View>

        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {Platform.OS === 'android' ? (
              /* Android Material 3 Design */
              <View style={styles.androidContent}>
                <Animated.View entering={FadeInRight} style={[styles.androidCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={[styles.androidSectionTitle, { color: colors.primary }]}>INFORMATIONS PERSONNELLES</Text>

                  <View style={styles.androidInputGroup}>
                    <Text style={[styles.androidLabel, { color: colors.muted }]}>NOM COMPLET</Text>
                    <AppTextInput
                      style={[styles.androidInput, { color: colors.text, borderBottomColor: colors.border }]}
                      value={formData.name}
                      onChangeText={(v) => setFormData(prev => ({...prev, name: v }))}
                      placeholder="Votre nom"
                      placeholderTextColor={colors.muted}
                    />
                  </View>

                  <View style={styles.androidInputGroup}>
                    <Text style={[styles.androidLabel, { color: colors.muted, marginBottom: 12 }]}>GENRE</Text>
                    <View style={styles.androidGenderGrid}>
                      {[
                        { label: 'HOMME', value: 'M' },
                        { label: 'FEMME', value: 'F' },
                        { label: 'AUTRE', value: 'O' },
                        { label: 'PRIVÉ', value: 'P' }
                      ].map((item) => (
                        <TouchableOpacity 
                          key={item.value}
                          onPress={() => setFormData({...formData, gender: item.value as any})}
                          style={[
                            styles.androidGenderBtn,
                            { 
                              backgroundColor: formData.gender === item.value ? colors.primary : colors.background,
                              borderColor: formData.gender === item.value ? colors.primary : colors.border
                            }
                          ]}
                        >
                          <Text style={[
                            styles.androidGenderText,
                            { color: formData.gender === item.value ? '#FFF' : colors.text }
                          ]}>
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={[styles.androidInputGroup, { flex: 1, marginRight: 8 }]}>
                      <Text style={[styles.androidLabel, { color: colors.muted }]}>ÂGE</Text>
                      <AppTextInput
                        style={[styles.androidInput, { color: colors.text, borderBottomColor: colors.border }]}
                        value={formData.age}
                        onChangeText={(v) => setFormData(prev => ({...prev, age: v.replace(/[^0-9]/g, '') }))}
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={[styles.androidInputGroup, { flex: 1, marginLeft: 8 }]}>
                      <Text style={[styles.androidLabel, { color: colors.muted }]}>VILLE</Text>
                      <AppTextInput
                        style={[styles.androidInput, { color: colors.text, borderBottomColor: colors.border }]}
                        value={formData.city}
                        onChangeText={(v) => setFormData(prev => ({...prev, city: v }))}
                      />
                    </View>
                  </View>

                  <View style={styles.androidInputGroup}>
                    <Text style={[styles.androidLabel, { color: colors.muted }]}>PAYS</Text>
                    <TouchableOpacity 
                      onPress={() => setShowCountryDropdown(!showCountryDropdown)}
                      style={[styles.androidInput, { borderBottomColor: colors.border, justifyContent: 'center' }]}
                    >
                      <Text style={{ color: colors.text, fontSize: 16 }}>{formData.country}</Text>
                    </TouchableOpacity>
                  </View>

                  {showCountryDropdown && (
                    <View style={[styles.androidDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
                      <ScrollView style={{ maxHeight: 150 }} nestedScrollEnabled>
                        {WEST_AFRICAN_COUNTRIES.map((c) => (
                          <TouchableOpacity 
                            key={c} 
                            style={styles.dropdownItem}
                            onPress={() => {
                              setFormData(prev => ({...prev, country: c }));
                              setShowCountryDropdown(false);
                            }}
                          >
                            <Text style={[styles.dropdownText, { color: formData.country === c ? colors.primary : colors.text }]}>{c}</Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}

                  <TouchableOpacity 
                    style={[styles.androidSaveBtn, { backgroundColor: colors.primary }]}
                    onPress={handleSave}
                    disabled={isLoading}
                  >
                    {isLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.androidSaveBtnText}>ENREGISTRER</Text>}
                  </TouchableOpacity>
                </Animated.View>
              </View>
            ) : (
              /* iOS Glassmorphism Design */
              <>
                <Animated.View entering={FadeInUp.duration(600).springify()}>
                  <BlurView 
                    intensity={isDark ? 20 : 40} 
                    tint={isDark ? 'dark' : 'light'}
                    style={[
                      styles.card, 
                      { 
                        borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                        backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.4)'
                      }
                    ]}
                  >
                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>INFORMATIONS PERSONNELLES</Text>

                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: colors.muted }]}>Nom complet *</Text>
                      <View style={[styles.inputContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#FFFFFF', borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB' }]}>
                        <User size={20} color={colors.muted} style={styles.inputIcon} />
                        <AppTextInput
                          style={[styles.input, { color: colors.text }]}
                          value={formData.name}
                          onChangeText={(v) => setFormData(prev => ({...prev, name: v }))}
                          placeholder="Votre nom complet"
                          placeholderTextColor={colors.muted}
                        />
                      </View>
                    </View>

                    {/* Genre Selection */}
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: colors.muted }]}>Genre *</Text>
                      <View style={styles.genderRow}>
                        {[
                          { label: 'Homme', value: 'M' },
                          { label: 'Femme', value: 'F' },
                          { label: 'Autre', value: 'O' },
                          { label: 'Privé', value: 'P' }
                        ].map((item) => (
                          <TouchableOpacity 
                            key={item.value}
                            style={[
                              styles.genderBtn, 
                              formData.gender === item.value && { backgroundColor: colors.primary + '20', borderColor: colors.primary },
                              { borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB' }
                            ]} 
                            onPress={() => setFormData({...formData, gender: item.value as any})}
                          >
                            <Text style={[styles.genderText, { color: formData.gender === item.value ? colors.primary : colors.muted }]}>{item.label}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>

                    <View style={styles.row}>
                      <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                        <Text style={[styles.label, { color: colors.muted }]}>Âge</Text>
                        <View style={[styles.inputContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#FFFFFF', borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB' }]}>
                          <Calendar size={20} color={colors.muted} style={styles.inputIcon} />
                          <AppTextInput
                            style={[styles.input, { color: colors.text }]}
                            value={formData.age}
                            onChangeText={(v) => setFormData(prev => ({...prev, age: v.replace(/[^0-9]/g, '') }))}
                            placeholder="Âge"
                            placeholderTextColor={colors.muted}
                            keyboardType="numeric"
                          />
                        </View>
                      </View>

                      <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                        <Text style={[styles.label, { color: colors.muted }]}>Ville *</Text>
                        <View style={[styles.inputContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#FFFFFF', borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB' }]}>
                          <MapPin size={20} color={colors.muted} style={styles.inputIcon} />
                          <AppTextInput
                            style={[styles.input, { color: colors.text }]}
                            value={formData.city}
                            onChangeText={(v) => setFormData(prev => ({...prev, city: v }))}
                            placeholder="Ville"
                            placeholderTextColor={colors.muted}
                          />
                        </View>
                      </View>
                    </View>

                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: colors.muted }]}>Pays *</Text>
                      <TouchableOpacity 
                        style={[styles.inputContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#FFFFFF', borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB' }]}
                        onPress={() => setShowCountryDropdown(!showCountryDropdown)}
                      >
                        <Globe size={20} color={colors.muted} style={styles.inputIcon} />
                        <Text style={[styles.input, { color: colors.text, paddingTop: Platform.OS === 'ios' ? 14 : 0 }]}>
                          {formData.country}
                        </Text>
                        {showCountryDropdown ? <ChevronUp size={20} color={colors.muted} /> : <ChevronDown size={20} color={colors.muted} />}
                      </TouchableOpacity>
                    </View>

                    {showCountryDropdown && (
                      <Animated.View 
                        entering={FadeInUp.duration(300)}
                        style={[styles.dropdown, { backgroundColor: isDark ? '#1F2937' : '#FFFFFF', borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB' }]}
                      >
                        <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                          {WEST_AFRICAN_COUNTRIES.map((c) => (
                            <TouchableOpacity 
                              key={c} 
                              style={styles.dropdownItem}
                              onPress={() => {
                                setFormData(prev => ({...prev, country: c }));
                                setShowCountryDropdown(false);
                              }}
                            >
                              <Text style={[styles.dropdownText, { color: formData.country === c ? colors.primary : colors.text }]}>{c}</Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      </Animated.View>
                    )}
                  </BlurView>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(400).duration(600)} style={{ marginTop: 24 }}>
                  <TouchableOpacity 
                    style={[styles.saveButton, { backgroundColor: colors.primary, opacity: isLoading ? 0.7 : 1 }]}
                    onPress={handleSave}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <>
                        <CheckCircle2 size={24} color="#FFF" />
                        <Text style={styles.saveButtonText}>Enregistrer les modifications</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </Animated.View>
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
        <ModernToast ref={toastRef} />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    alignItems: 'center',
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 32,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 24,
    opacity: 0.8,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  inputContainer: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    flexDirection: 'row',
    height: 56,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
  },
  genderRow: {
    flexDirection: 'row',
    gap: 12,
  },
  genderBtn: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    flex: 1,
    height: 50,
    justifyContent: 'center',
  },
  genderText: {
    fontSize: 14,
    fontWeight: '800',
  },
  dropdown: {
    borderRadius: 20,
    borderWidth: 1.5,
    elevation: 10,
    marginBottom: 20,
    marginTop: -10,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  dropdownItem: {
    borderRadius: 12,
    padding: 14,
  },
  dropdownText: {
    fontSize: 15,
    fontWeight: '700',
  },
  saveButton: {
    alignItems: 'center',
    borderRadius: 24,
    elevation: 8,
    flexDirection: 'row',
    gap: 12,
    height: 64,
    justifyContent: 'center',
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
  },
  // Android Styles
  androidContent: {
    width: '100%',
  },
  androidCard: {
    borderRadius: 24,
    borderWidth: 1,
    elevation: 4,
    padding: 24,
  },
  androidSectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 24,
  },
  androidInputGroup: {
    marginBottom: 20,
  },
  androidLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  androidInput: {
    borderBottomWidth: 1,
    fontSize: 16,
    fontWeight: 'bold',
    height: 50,
  },
  androidGenderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  androidGenderBtn: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    height: 48,
    justifyContent: 'center',
    minWidth: '45%',
  },
  androidGenderText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  androidDropdown: {
    borderRadius: 12,
    borderWidth: 1,
    elevation: 8,
    marginBottom: 20,
    marginTop: -10,
    padding: 8,
  },
  androidSaveBtn: {
    alignItems: 'center',
    borderRadius: 12,
    elevation: 4,
    height: 56,
    justifyContent: 'center',
    marginTop: 20,
  },
  androidSaveBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});






