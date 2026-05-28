const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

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

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(path.join(root, filePath), 'utf8'));
}

function readText(filePath) {
  return fs.readFileSync(path.join(root, filePath), 'utf8');
}

run('native config includes required permissions', () => {
  const appConfig = readJson('app.json').expo;
  const plugins = JSON.stringify(appConfig.plugins);

  assert.ok(appConfig.ios.bundleIdentifier, 'missing ios.bundleIdentifier');
  assert.ok(appConfig.ios.infoPlist.NSFaceIDUsageDescription, 'missing Face ID usage');
  assert.ok(appConfig.ios.infoPlist.NSLocationWhenInUseUsageDescription, 'missing iOS location usage');
  assert.ok(appConfig.android.permissions.includes('CAMERA'), 'missing Android CAMERA permission');
  assert.ok(appConfig.android.permissions.includes('ACCESS_FINE_LOCATION'), 'missing Android fine location permission');
  assert.ok(plugins.includes('expo-local-authentication'), 'missing expo-local-authentication plugin');
});

run('security store enables real biometric auth', () => {
  const content = readText('src/core/store/use-security-store.ts');
  assert.ok(content.includes('authenticateAsync'), 'missing biometric authenticateAsync call');
  assert.ok(content.includes('hasHardwareAsync'), 'missing biometric hardware check');
});

run('backend config table exists', () => {
  const initSql = readText('supabase/supabase_init.sql');
  const migrationSql = readText('supabase/supabase_migration.sql');

  assert.ok(initSql.includes('create table if not exists public.system_config'), 'missing system_config in init SQL');
  assert.ok(migrationSql.includes('CREATE TABLE IF NOT EXISTS public.system_config'), 'missing system_config in migration SQL');
});

run('enterprise backend tables exist', () => {
  const initSql = readText('supabase/supabase_init.sql');
  const migrationSql = readText('supabase/supabase_migration.sql');
  ['enterprise_team_members', 'enterprise_documents', 'enterprise_pickup_schedules', 'enterprise_order_templates'].forEach((table) => {
    assert.ok(initSql.includes(table), `missing ${table} in init SQL`);
    assert.ok(migrationSql.includes(table), `missing ${table} in migration SQL`);
  });
});

run('agent backend tables exist', () => {
  const initSql = readText('supabase/supabase_init.sql');
  const migrationSql = readText('supabase/supabase_migration.sql');
  ['agent_notifications', 'agent_status', 'agent_chat_messages'].forEach((table) => {
    assert.ok(initSql.includes(table), `missing ${table} in init SQL`);
    assert.ok(migrationSql.includes(table), `missing ${table} in migration SQL`);
  });
});

run('client navigation exposes main detail screens', () => {
  const navigator = readText('src/navigation/AppNavigator.tsx');
  ['NewOrder', 'OrderDetails', 'Addresses', 'Support', 'EditProfile', 'PaymentMethods', 'Security', 'Notifications', 'SearchModal'].forEach((screen) => {
    assert.ok(navigator.includes(`name="${screen}"`), `missing screen ${screen}`);
  });
});

run('enterprise screens use store-backed data', () => {
  const team = readText('src/features/enterprise/screens/TeamScreen.tsx');
  const docs = readText('src/features/enterprise/screens/DocumentsScreen.tsx');
  const pickups = readText('src/features/enterprise/screens/PickupsScreen.tsx');
  const templates = readText('src/features/enterprise/screens/OrderTemplatesScreen.tsx');

  assert.ok(team.includes('useEnterpriseStore'), 'team screen not store-backed');
  assert.ok(docs.includes('useEnterpriseStore'), 'documents screen not store-backed');
  assert.ok(pickups.includes('useEnterpriseStore'), 'pickups screen not store-backed');
  assert.ok(templates.includes('useEnterpriseStore'), 'templates screen not store-backed');
});

run('agent screens use store-backed data', () => {
  const jobs = readText('src/features/agent/screens/LivreurJobsScreen.tsx');
  const wallet = readText('src/features/agent/screens/LivreurWalletScreen.tsx');
  const notifications = readText('src/features/agent/screens/LivreurNotificationsScreen.tsx');
  const history = readText('src/features/agent/screens/LivreurHistoryScreen.tsx');

  assert.ok(jobs.includes('fetchOrders'), 'jobs screen not using order store');
  assert.ok(wallet.includes('useAgentStore'), 'wallet screen not store-backed');
  assert.ok(notifications.includes('useAgentStore'), 'notifications screen not store-backed');
  assert.ok(history.includes('fetchOrders'), 'history screen not using order store');
});

run('manager backend tables and functions exist', () => {
  const initSql = readText('supabase/supabase_init.sql');
  const migrationSql = readText('supabase/supabase_migration.sql');

  ['manager_disputes', 'manager_finalize_user_creation', 'manager_set_agent_status', 'manager_save_system_config'].forEach((entry) => {
    assert.ok(initSql.includes(entry), `missing ${entry} in init SQL`);
    assert.ok(migrationSql.includes(entry), `missing ${entry} in migration SQL`);
  });
});

run('manager screens use store-backed data', () => {
  const dashboard = readText('src/features/manager/screens/ManagerDashboard.tsx');
  const drivers = readText('src/features/manager/screens/LivreursScreen.tsx');
  const disputes = readText('src/features/manager/screens/DisputesScreen.tsx');
  const settings = readText('src/features/manager/screens/ManagerSettings.tsx');
  const createUser = readText('src/features/manager/screens/CreateUserScreen.tsx');

  assert.ok(dashboard.includes('useManagerStore'), 'manager dashboard not store-backed');
  assert.ok(drivers.includes('useManagerStore'), 'drivers screen not store-backed');
  assert.ok(disputes.includes('useManagerStore'), 'disputes screen not store-backed');
  assert.ok(settings.includes('useManagerStore'), 'manager settings not store-backed');
  assert.ok(createUser.includes('createManagedUser'), 'create user screen not using backend creation');
});

run('admin backend tables and functions exist', () => {
  const initSql = readText('supabase/supabase_init.sql');
  const migrationSql = readText('supabase/supabase_migration.sql');

  ['admin_audit_logs', 'admin_revoke_user_access', 'admin_save_system_config'].forEach((entry) => {
    assert.ok(initSql.includes(entry), `missing ${entry} in init SQL`);
    assert.ok(migrationSql.includes(entry), `missing ${entry} in migration SQL`);
  });
});

run('admin screens use store-backed data', () => {
  const dashboard = readText('src/features/admin/screens/AdminDashboard.tsx');
  const users = readText('src/features/admin/screens/AdminUsersScreen.tsx');
  const system = readText('src/features/admin/screens/AdminSystemScreen.tsx');
  const logs = readText('src/features/admin/screens/AdminLogsScreen.tsx');
  const reports = readText('src/features/admin/screens/AdminReportsScreen.tsx');

  assert.ok(dashboard.includes('useAdminStore'), 'admin dashboard not store-backed');
  assert.ok(users.includes('useAdminStore'), 'admin users not store-backed');
  assert.ok(system.includes('useAdminStore'), 'admin system not store-backed');
  assert.ok(logs.includes('useAdminStore'), 'admin logs not store-backed');
  assert.ok(reports.includes('useAdminStore'), 'admin reports not store-backed');
});
