import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AlertCircle, ArrowRight, Key, Mail, Phone } from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { RootStackParamList } from '../../../navigation/types';
import i18n from '../../../core/i18n';
import { useTheme } from '../../../core/theme/ThemeContext';

export const UserExistsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<any>();
  const { conflictType, email, phone } = route.params;
  const hasEmail = Boolean(email);
  const { colors, isDark } = useTheme();

  const title =
    conflictType === 'both'
      ? i18n.t('auth.user_exists.title_both')
      : conflictType === 'phone'
        ? i18n.t('auth.user_exists.title_phone')
        : i18n.t('auth.user_exists.title_email');

  const description =
    conflictType === 'both'
      ? i18n.t('auth.user_exists.description_both')
      : conflictType === 'phone'
        ? i18n.t('auth.user_exists.description_phone')
        : i18n.t('auth.user_exists.description_email');

  const handleRecover = () => {
    navigation.replace('ForgotPassword', hasEmail ? { email } : undefined);
  };

  return (
    <View style={styles.container}>
      <View style={styles.overlay} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <Animated.View entering={FadeInDown.duration(500)} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconCircle, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFEDD5' }]}>
              <AlertCircle size={42} color="#EA580C" strokeWidth={2.4} />
            </View>

            <View style={styles.textBlock}>
              <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
              <Text style={[styles.description, { color: colors.muted }]}>{description}</Text>
            </View>

            {hasEmail ? (
              <View style={[styles.identityRow, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED', borderColor: isDark ? 'rgba(255,140,51,0.28)' : '#FED7AA' }]}>
                <Mail size={18} color="#EA580C" />
                <Text style={[styles.identityText, { color: isDark ? '#FDBA74' : '#9A3412' }]}>{email}</Text>
              </View>
            ) : null}

            {phone ? (
              <View style={[styles.identityRow, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED', borderColor: isDark ? 'rgba(255,140,51,0.28)' : '#FED7AA' }]}>
                <Phone size={18} color="#EA580C" />
                <Text style={[styles.identityText, { color: isDark ? '#FDBA74' : '#9A3412' }]}>{phone}</Text>
              </View>
            ) : null}

            <Animated.View entering={FadeInUp.delay(120).duration(450)} style={[styles.infoCard, { backgroundColor: isDark ? 'rgba(250,204,21,0.10)' : '#FFFBEB', borderColor: isDark ? 'rgba(250,204,21,0.18)' : '#FDE68A' }]}>
              <View style={[styles.infoIconWrapper, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED' }]}>
                <Key size={20} color="#EA580C" />
              </View>
              <View style={styles.infoTextWrapper}>
                <Text style={[styles.infoTitle, { color: colors.text }]}>{i18n.t('auth.user_exists.forgot_title')}</Text>
                <Text style={[styles.infoSubtitle, { color: colors.muted }]}>
                  {i18n.t('auth.user_exists.forgot_description')}
                </Text>
              </View>
            </Animated.View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleRecover}>
              <Text style={styles.primaryButtonText}>{i18n.t('auth.user_exists.recover')}</Text>
              <ArrowRight size={18} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryButton, { backgroundColor: isDark ? colors.background : '#F9FAFB' }]}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.text }]}>{i18n.t('auth.user_exists.back_to_login')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    borderWidth: 1,
    elevation: 8,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
  },
  container: {
    backgroundColor: 'rgba(17,24,39,0.45)',
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
    textAlign: 'center',
  },
  iconCircle: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: 42,
    height: 84,
    justifyContent: 'center',
    marginBottom: 20,
    width: 84,
  },
  identityRow: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
    minHeight: 46,
    paddingHorizontal: 14,
  },
  identityText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  infoCard: {
    alignItems: 'flex-start',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 20,
    marginTop: 10,
    padding: 16,
  },
  infoIconWrapper: {
    alignItems: 'center',
    borderRadius: 14,
    height: 40,
    justifyContent: 'center',
    marginRight: 14,
    width: 40,
  },
  infoSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  infoTextWrapper: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(17,24,39,0.45)',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#EA580C',
    borderRadius: 18,
    flexDirection: 'row',
    gap: 10,
    height: 58,
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  safeArea: {
    flex: 1,
  },
  secondaryButton: {
    alignItems: 'center',
    borderRadius: 16,
    height: 52,
    justifyContent: 'center',
    marginTop: 12,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  textBlock: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
});
