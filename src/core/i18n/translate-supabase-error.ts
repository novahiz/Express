import i18n from './index';

export function translateSupabaseError(message?: string) {
  if (!message) {
    return i18n.t('common.error');
  }

  const normalized = message.toLowerCase();
  if (
    normalized.includes('network request failed') ||
    normalized.includes('fetch failed') ||
    normalized.includes('eai_again') ||
    normalized.includes('getaddrinfo') ||
    normalized.includes('timeout') ||
    normalized.includes('timed out')
  ) {
    return "Problème de connexion réseau. Vérifiez Internet/DNS puis réessayez.";
  }

  if (message.includes('Invalid login credentials')) {
    return i18n.t('auth.alerts.invalid_credentials');
  }

  if (message.includes('Email not confirmed')) {
    return i18n.t('auth.alerts.email_not_confirmed');
  }

  if (message.includes('User already registered') || message.includes('already registered')) {
    return i18n.t('auth.alerts.user_already_registered');
  }

  if (message.includes('Password should be at least 6 characters')) {
    return i18n.t('auth.alerts.password_min_6');
  }

  if (message.includes('An email has already been sent')) {
    return i18n.t('auth.alerts.email_already_sent');
  }

  if (message.includes('Email rate limit exceeded')) {
    return i18n.t('auth.alerts.email_rate_limit');
  }

  if (message.includes('For security purposes')) {
    return i18n.t('auth.alerts.email_rate_limit');
  }

  if (message.includes('Token has expired') || message.includes('expired or is invalid')) {
    return 'Code expiré ou invalide';
  }

  if (message.includes('User not found')) {
    return 'Compte introuvable';
  }

  if (message.includes('Signups not allowed for otp')) {
    return 'Compte introuvable';
  }

  return i18n.t('common.error');
}
