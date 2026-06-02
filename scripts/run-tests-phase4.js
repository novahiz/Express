// Test: Accessibility audit — Phase 4
// Vérifie que les screens ont bien leurs props d'accessibilité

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

// 1. a11y helper exists
run('a11y.ts helper exists with exports', () => {
  const content = readText('src/core/utils/a11y.ts');
  assert.ok(content.includes('export const a11y'), 'missing a11y export');
  assert.ok(content.includes('button('), 'missing button helper');
  assert.ok(content.includes('input('), 'missing input helper');
  assert.ok(content.includes('list('), 'missing list helper');
});

// 2. SignUpScreen has accessibility
run('SignUpScreen has accessibility labels', () => {
  const content = readText('src/features/auth/screens/SignUpScreen.tsx');
  assert.ok(content.includes('accessibilityLabel'), 'missing accessibilityLabel');
  assert.ok(content.includes('accessibilityRole'), 'missing accessibilityRole');
});

// 3. ForgotPasswordScreen has accessibility
run('ForgotPasswordScreen has accessibility labels', () => {
  const content = readText('src/features/auth/screens/ForgotPasswordScreen.tsx');
  assert.ok(content.includes('accessibilityLabel'), 'missing accessibilityLabel');
});

// 4. VerificationScreen has accessibility
run('VerificationScreen has accessibility labels', () => {
  const content = readText('src/features/auth/screens/VerificationScreen.tsx');
  assert.ok(content.includes('accessibilityLabel'), 'missing accessibilityLabel');
});

// 5. NewOrderScreen has accessibility
run('NewOrderScreen has accessibility labels', () => {
  const content = readText('src/features/orders/screens/NewOrderScreen.tsx');
  assert.ok(content.includes('accessibilityLabel'), 'missing accessibilityLabel');
});

// 6. OrdersScreen has accessibility
run('OrdersScreen has accessibility labels', () => {
  const content = readText('src/features/orders/screens/OrdersScreen.tsx');
  assert.ok(content.includes('accessibilityLabel'), 'missing accessibilityLabel');
});

// 7. FleetTrackingScreen has accessibility
run('FleetTrackingScreen has accessibility labels', () => {
  const content = readText('src/features/enterprise/screens/FleetTrackingScreen.tsx');
  assert.ok(content.includes('accessibilityLabel'), 'missing accessibilityLabel');
});

// 8. SecurityScreen has accessibility
run('SecurityScreen has accessibility labels', () => {
  const content = readText('src/features/profile/screens/SecurityScreen.tsx');
  assert.ok(content.includes('accessibilityLabel'), 'missing accessibilityLabel');
});

// 9. OrderDetailsScreen has accessibility
run('OrderDetailsScreen has accessibility labels', () => {
  const content = readText('src/features/orders/screens/OrderDetailsScreen.tsx');
  assert.ok(content.includes('accessibilityLabel'), 'missing accessibilityLabel');
});

// 10. use-realtime-tracking has ETA + history
run('use-realtime-tracking has ETA calculation', () => {
  const content = readText('src/core/hooks/use-realtime-tracking.ts');
  assert.ok(content.includes('calculateETA'), 'missing calculateETA');
  assert.ok(content.includes('calculateDistance'), 'missing calculateDistance');
  assert.ok(content.includes('fetchLocationHistory'), 'missing fetchLocationHistory');
  assert.ok(content.includes('agent_location_history'), 'missing agent_location_history reference');
});

// 11. Migration SQL has location history table
run('Migration SQL has agent_location_history', () => {
  const content = readText('supabase/supabase_migration.sql');
  assert.ok(content.includes('agent_location_history'), 'missing agent_location_history table');
  assert.ok(content.includes('fn_log_agent_location'), 'missing trigger function');
});

console.log('\n--- Phase 4 Tests Complete ---');
