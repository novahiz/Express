/**
 * Centralized password validation logic to avoid duplication across stores/hooks.
 * 
 * @param password - The password string to validate
 * @returns { valid: boolean; message?: string }
 */
export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (!password || password.length < 8) {
    return { valid: false, message: 'auth.password.too_short' };
  }

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);

  if (!hasUpper) {
    return { valid: false, message: 'auth.password.missing_uppercase' };
  }

  if (!hasLower) {
    return { valid: false, message: 'auth.password.missing_lowercase' };
  }

  if (!hasDigit) {
    return { valid: false, message: 'auth.password.missing_digit' };
  }

  return { valid: true };
}

/**
 * Generate a secure random password for manager-initiated account creation.
 * Uses crypto-secure random values if available, falls back to a strong alphanumeric approach.
 * 
 * @param length - Desired password length (default 12)
 * @returns Secure random password string
 */
export function generateSecurePassword(length: number = 12): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  const array = new Uint32Array(length);
  
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array);
  }
  
  let result = '';
  const hasCrypto = typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function';
  for (let i = 0; i < length; i++) {
    const randomIndex = hasCrypto ? array[i] % chars.length : Math.floor(Math.random() * chars.length);
    result += chars[randomIndex];
  }
  
  return result;
}
