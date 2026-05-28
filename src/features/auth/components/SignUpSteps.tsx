import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import Animated, { FadeInRight, FadeInDown } from 'react-native-reanimated';
import { User, Building2, MapPin, Phone, Mail, Lock, Eye, EyeOff, UserCircle, CheckCircle2, Globe2 } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import CountryPicker, { Flag, DARK_THEME, DEFAULT_THEME } from 'react-native-country-picker-modal';
import { FocusableInputContainer } from '../../../core/components/ui/FocusableInputContainer';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

interface StepProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  role?: 'client' | 'enterprise';
  showPassword?: boolean;
  setShowPassword?: (show: boolean) => void;
  showCountryPicker?: boolean;
  setShowCountryPicker?: (show: boolean) => void;
  countryCode?: any;
  setCountryCode?: (code: any) => void;
  callingCode?: string;
  setCallingCode?: (code: string) => void;
  onCountryPress?: () => void;
}

export const Step1: React.FC<StepProps> = ({ formData, handleInputChange, role, onCountryPress }) => {
  const { colors, isDark } = useTheme();
  const isEnterprise = role === 'enterprise';

  return (
    <Animated.View entering={FadeInRight} style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>Informations de base</Text>
      <Text style={[styles.stepSub, { color: colors.muted }]}>Dites-nous en plus sur {isEnterprise ? "votre entreprise" : "vous"}.</Text>

      <View style={styles.formSection}>
        {isEnterprise ? (
          <FocusableInputContainer
            height={60}
            borderRadius={18}
            baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
            left={<Building2 size={20} color={colors.muted} />}
            input={
              <AppTextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Nom de l'entreprise"
                placeholderTextColor={colors.muted}
                value={formData.companyName}
                onChangeText={(v) => handleInputChange('companyName', v)}
              />
            }
          />
        ) : (
          <View style={styles.row}>
            <FocusableInputContainer
              height={60}
              borderRadius={18}
              style={{ flex: 1 }}
              baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
              left={<User size={20} color={colors.muted} />}
              input={
                <AppTextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Prénom"
                  placeholderTextColor={colors.muted}
                  value={formData.firstName}
                  onChangeText={(v) => handleInputChange('firstName', v)}
                />
              }
            />
            <FocusableInputContainer
              height={60}
              borderRadius={18}
              style={{ flex: 1 }}
              baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
              input={
                <AppTextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="Nom"
                  placeholderTextColor={colors.muted}
                  value={formData.lastName}
                  onChangeText={(v) => handleInputChange('lastName', v)}
                />
              }
            />
          </View>
        )}

        {!isEnterprise && (
          <View style={styles.genderRow}>
            {[{ label: 'Homme', value: 'M' }, { label: 'Femme', value: 'F' }].map((g) => (
              <TouchableOpacity 
                key={g.value} 
                style={[styles.genderBtn, formData.gender === g.value && { backgroundColor: colors.primary + '20', borderColor: colors.primary }, { borderColor: colors.border, backgroundColor: colors.card }]} 
                onPress={() => handleInputChange('gender', g.value as any)}
              >
                <Text style={[styles.genderText, { color: formData.gender === g.value ? colors.primary : colors.muted }]}>{g.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity 
          style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={onCountryPress}
          activeOpacity={0.7}
        >
          <Globe2 size={20} color={colors.muted} />
          <View style={[styles.input, { justifyContent: 'center' }]}>
            <Text style={{ color: formData.country ? colors.text : colors.muted, fontSize: 16, fontWeight: '600' }}>
              {formData.country || "Sélectionnez votre pays"}
            </Text>
          </View>
        </TouchableOpacity>

        <FocusableInputContainer
          height={60}
          borderRadius={18}
          baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
          left={<MapPin size={20} color={colors.muted} />}
          input={
            <AppTextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Ville"
              placeholderTextColor={colors.muted}
              value={formData.city}
              onChangeText={(v) => handleInputChange('city', v)}
            />
          }
        />


        {isEnterprise && (
          <FocusableInputContainer
            height={60}
            borderRadius={18}
            baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
            left={<UserCircle size={20} color={colors.muted} />}
            input={
              <AppTextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="IFU (Identifiant Fiscal Unique)"
                placeholderTextColor={colors.muted}
                value={formData.ifu}
                onChangeText={(v) => handleInputChange('ifu', v)}
              />
            }
          />
        )}
      </View>
    </Animated.View>
  );
};

export const Step2: React.FC<StepProps> = ({ 
  formData, 
  handleInputChange, 
  showPassword, 
  setShowPassword, 
  role,
  showCountryPicker,
  setShowCountryPicker,
  countryCode,
  setCountryCode,
  callingCode,
  setCallingCode
}) => {
  const { colors, isDark } = useTheme();
  const isEnterprise = role === 'enterprise';

  return (
    <Animated.View entering={FadeInRight} style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.text }]}>Sécurité du compte</Text>
      <Text style={[styles.stepSub, { color: colors.muted }]}>Ces identifiants vous permettront de vous connecter.</Text>

      <View style={styles.formSection}>
        <FocusableInputContainer
          height={60}
          borderRadius={18}
          baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
          left={<Mail size={20} color={colors.muted} />}
          input={
            <AppTextInput
              style={[styles.input, { color: colors.text }]}
              placeholder={isEnterprise ? "Email professionnel" : "Adresse Email"}
              placeholderTextColor={colors.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.email}
              onChangeText={(v) => handleInputChange('email', v)}
            />
          }
        />

        <FocusableInputContainer
          height={60}
          borderRadius={18}
          baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
          left={
            <TouchableOpacity style={styles.countryPickerTrigger} onPress={() => setShowCountryPicker?.(true)}>
              <Flag countryCode={countryCode} flagSize={20} />
              <Text style={[styles.callingCode, { color: colors.text }]}>+{callingCode}</Text>
            </TouchableOpacity>
          }
          input={
            <AppTextInput
              style={[styles.input, { color: colors.text }]}
              placeholder={isEnterprise ? "Téléphone de l'entreprise" : "Numéro de téléphone"}
              placeholderTextColor={colors.muted}
              keyboardType="phone-pad"
              value={formData.phone}
              onChangeText={(v) => handleInputChange('phone', v)}
            />
          }
        />

        <FocusableInputContainer
          height={60}
          borderRadius={18}
          baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
          left={<Lock size={20} color={colors.muted} />}
          right={
            <TouchableOpacity onPress={() => setShowPassword?.(!showPassword)}>
              {showPassword ? <EyeOff size={20} color={colors.muted} /> : <Eye size={20} color={colors.muted} />}
            </TouchableOpacity>
          }
          input={
            <AppTextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Mot de passe"
              placeholderTextColor={colors.muted}
              secureTextEntry={!showPassword}
              value={formData.password}
              onChangeText={(v) => handleInputChange('password', v)}
            />
          }
        />

        <FocusableInputContainer
          height={60}
          borderRadius={18}
          baseStyle={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }}
          left={<CheckCircle2 size={20} color={colors.muted} />}
          input={
            <AppTextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Confirmer le mot de passe"
              placeholderTextColor={colors.muted}
              secureTextEntry={!showPassword}
              value={formData.confirmPassword}
              onChangeText={(v) => handleInputChange('confirmPassword', v)}
            />
          }
        />

        <View style={styles.infoBox}>
          <Text style={[styles.infoText, { color: colors.muted }]}>
            8+ caractères, incluant au moins une majuscule, une minuscule et un chiffre pour une sécurité maximale.
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  stepContainer: { width: width - 48 },
  stepTitle: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  stepSub: { fontSize: 15, marginBottom: 30, lineHeight: 22 },
  formSection: { gap: 16 },
  inputContainer: { height: 60, borderRadius: 18, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  input: { flex: 1, fontSize: 16, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12 },
  genderRow: { flexDirection: 'row', gap: 12 },
  genderBtn: { flex: 1, height: 50, borderRadius: 16, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  genderText: { fontSize: 14, fontWeight: '800' },
  countryPickerTrigger: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 12, borderRightWidth: 1, borderRightColor: '#E5E7EB', marginRight: 12 },
  callingCode: { fontSize: 15, fontWeight: '800' },
  infoBox: { marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.02)' },
  infoText: { fontSize: 12, textAlign: 'center' }
});


