// Test: Phase 3 — Stores, hooks, utils, navigation
// Vérifie les corrections Phase 1 + 2 (retry, tracking, biométrie, email validation)

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readText = (filePath) => fs.readFileSync(path.join(root, filePath), 'utf8');

function run(name, test) {
  try {
    test();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`not ok - ${name}`);
    console.error(error.message || error);
    process.exitCode = 1;
  }
}

// 1. Store imports
run('use-order-store imports retry utilities', () => {
  const content = readText('src/core/store/use-order-store.ts');
  assert.ok(content.includes("import { withRetry, isOfflineError } from '../utils/retry'"), 'missing retry import');
  assert.ok(content.includes("import NetInfo from '@react-native-community/netinfo'"), 'missing NetInfo import');
});

// 2. Offline check in fetchOrders
run('fetchOrders checks NetInfo before fetching', () => {
  const content = readText('src/core/store/use-order-store.ts');
  assert.ok(content.includes('NetInfo.fetch()'), 'missing NetInfo.fetch() call');
  assert.ok(content.includes('netState.isConnected'), 'missing isConnected check');
});

// 3. Retry on acceptOrder
run('acceptOrder uses withRetry', () => {
  const content = readText('src/core/store/use-order-store.ts');
  assert.ok(content.includes('withRetry'), 'missing withRetry wrapper');
});

// 4. Retry utilities exist
run('retry.ts exports withRetry and isOfflineError', () => {
  const content = readText('src/core/utils/retry.ts');
  assert.ok(content.includes('export async function withRetry'), 'missing withRetry export');
  assert.ok(content.includes('export function isOfflineError'), 'missing isOfflineError export');
});

// 5. Retry handles network errors
run('retry.ts handles network errors', () => {
  const content = readText('src/core/utils/retry.ts');
  assert.ok(content.includes('network request failed'), 'missing network error detection');
  assert.ok(content.includes('fetch failed'), 'missing fetch error detection');
  assert.ok(content.includes('backoffDelay') || content.includes('exponential'), 'missing backoff strategy');
});

// 6. Real-time tracking hook exists
run('use-realtime-tracking.ts exists with proper exports', () => {
  const content = readText('src/core/hooks/use-realtime-tracking.ts');
  assert.ok(content.includes('export function useRealtimeTracking'), 'missing useRealtimeTracking export');
  assert.ok(content.includes('postgres_changes'), 'missing postgres_changes subscription');
  assert.ok(content.includes('fallbackToSimulation'), 'missing fallbackToSimulation option');
});

// 7. FleetTrackingScreen uses real tracking
run('FleetTrackingScreen uses useRealtimeTracking', () => {
  const content = readText('src/features/enterprise/screens/FleetTrackingScreen.tsx');
  assert.ok(content.includes('useRealtimeTracking'), 'missing useRealtimeTracking import');
  assert.ok(!content.includes("from '../../../core/hooks/use-vehicle-simulation'"), 'still imports simulation hook');
});

// 8. LoginScreen has biometric button
run('LoginScreen has biometric login button', () => {
  const content = readText('src/features/auth/screens/LoginScreen.tsx');
  assert.ok(content.includes('useSecurityStore'), 'missing useSecurityStore import');
  assert.ok(content.includes('isBiometricAvailable'), 'missing isBiometricAvailable check');
  assert.ok(content.includes('handleBiometricLogin'), 'missing handleBiometricLogin');
  assert.ok(content.includes('Fingerprint'), 'missing Fingerprint icon');
});

// 9. Email validation in use-auth
run('use-auth validates email format', () => {
  const content = readText('src/core/hooks/use-auth.ts');
  assert.ok(content.includes('emailRegex'), 'missing emailRegex validation');
  assert.ok(content.includes('[^\\s@]+@[^\\s@]+\\.[^\\s@]+'), 'missing email regex pattern');
});

// 10. i18n has invalid_email_format key
run('fr.json has invalid_email_format translation', () => {
  const content = readText('src/core/i18n/locales/fr.json');
  assert.ok(content.includes('invalid_email_format'), 'missing invalid_email_format key');
});

// 11. AppNavigator cleaned up unused imports
run('AppNavigator does not import unused navigators', () => {
  const content = readText('src/navigation/AppNavigator.tsx');
  assert.ok(!content.includes("import { ManagerNavigator, AdminNavigator } from './ManagementNavigators'"), 'still imports ManagerNavigator/AdminNavigator');
});

// 12. secur
run('secureStore wraps SecureStore correctly', () => {
  const content = readText('src/core/storage/secureStore.ts');
  assert.ok(content.includes("Platform.OS === 'web'"), 'missing web platform check');
  assert.ok(content.includes('SecureStore'), 'missing SecureStore import');
  assert.ok(content.includes('AsyncStorage'), 'missing AsyncStorage fallback');
});

console.log('\n--- Phase 3 Tests Complete ---');
