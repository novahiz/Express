# om-express — Roadmap Complète

**Date**: 2026-05-29  
**Status**: Analyse complète  
**Lead**: ralph-execution

---

## ✅ FAIT — QA & Tests (2026-05-29)

| Task | Status | Result |
|------|--------|--------|
| TypeScript typecheck | ✅ | 0 errors |
| ESLint | ✅ | 0 errors, 1367 warnings (style) |
| Tests unitaires | ✅ | 20/20 passed |
| Tests E2E | ✅ | 12/12 passed |
| Keystore Android | ✅ | Généré (`my-release-key.jks`) |
| Plan de tests | ✅ | 114 tests définis (4 phases) |
| Test report Phase 1 | ✅ | 32/32 PASS |

### Test Progress
```
████████████████████████████░░░░░░░░ 28%

✅ Phase 1: Automated (32/32)
🔄 Phase 2: Manual QA (0/45)
🔄 Phase 3: Quality (0/19)
🔄 Phase 4: Advanced (0/18)
```

---

## ✅ FAIT — Architecture & Code

### Structure (121 fichiers TS/TSX)
```
src/
├── core/
│   ├── components/    # UI components
│   ├── hooks/         # Custom hooks
│   ├── i18n/          # Internationalization (FR)
│   ├── lib/           # Utilities + Supabase client
│   ├── services/      # API services (vide)
│   ├── storage/       # AsyncStorage + SecureStore
│   ├── store/         # 11 Zustand stores
│   ├── theme/         # Design tokens
│   └── utils/         # Helpers
├── features/
│   ├── admin/         # Admin feature
│   ├── agent/         # Agent feature
│   ├── auth/          # Authentication (login, signup, forgot password)
│   ├── enterprise/    # Enterprise feature
│   ├── home/          # Home screen
│   ├── manager/       # Manager feature
│   ├── orders/        # Orders management
│   ├── profile/       # User profile
│   └── tracking/      # Package tracking
└── navigation/        # 8 navigators (role-based)
```

### Stores Zustand (11)
- `use-auth-store.ts` ✅
- `use-admin-store.ts` ✅
- `use-agent-store.ts` ✅
- `use-config-store.ts` ✅
- `use-enterprise-store.ts` ✅
- `use-manager-store.ts` ✅
- `use-order-store.ts` ✅
- `use-location-store.ts` ✅
- `use-address-store.ts` ✅
- `use-security-store.ts` ✅
- `use-theme-store.ts` ✅

### Sécurité
- ✅ SecureStore wrapper (`src/core/storage/secureStore.ts`)
- ✅ Migration auth store vers SecureStore
- ✅ Supabase client configuré
- ✅ `.env` avec URL + anon key

### Navigation (8 fichiers)
- ✅ `AppNavigator.tsx` — Main navigator
- ✅ `AuthNavigator.tsx` — Auth flow
- ✅ `RoleTabNavigators.tsx` — Multi-role tabs
- ✅ `ClientNavigator.tsx`
- ✅ `AgentNavigator.tsx`
- ✅ `EnterpriseNavigator.tsx`
- ✅ `ManagementNavigators.tsx`
- ✅ `TabNavigator.tsx`

### i18n
- ✅ `i18next` + `react-i18next` configurés
- ✅ `fr.json` translations
- ✅ Auto-detection locale
- ✅ Helper `translateSupabaseError`

### Supabase
- ✅ `supabase_init.sql` (26KB)
- ✅ `supabase_migration.sql` (30KB)
- ✅ `supabase_profile_avatars.sql`
- ✅ `supabase_repair_auth.sql`
- ✅ `config.toml`

### Documentation
- ✅ `docs/AUDIT_ACTIONS.md` — Audit complet
- ✅ `docs/SECURE_STORAGE_MIGRATION.md`
- ✅ `docs/frontend-backend-audit.md`
- ✅ `docs/supabase-google-smtp.md`
- ✅ `docs/qa/` — Dossier QA
- ✅ `docs/resources/` — Ressources

### Corrections appliquées (P0)
- ✅ Android signing (debug → release)
- ✅ SecureStore migration
- ✅ ESLint config fix
- ✅ Metro config optimisé
- ✅ TypeScript strict options
- ✅ Accessibilité LoginScreen + HomeScreen

---

## 🔴 À FAIRE — Critique (P0)

### 1. Phase 2: Manual QA (45 tests)
- [ ] Auth flow (12 tests) — Login, Signup, Password, Session
- [ ] Navigation (8 tests) — Tabs, Back, Roles
- [ ] Orders (10 tests) — Create, List, Details
- [ ] Tracking (5 tests) — Map, Real-time, ETA
- [ ] Profile (6 tests) — Info, Update, Avatar, Password
- [ ] Home (4 tests) — Services, Navigation

### 2. Phase 3: Quality (19 tests)
- [ ] Accessibilité (8 screens)
- [ ] Performance (5 scenarios)
- [ ] Offline mode (6 tests)

### 3. Phase 4: Advanced (18 tests)
- [ ] Sécurité (5 tests)
- [ ] i18n (3 tests)
- [ ] Edge cases (10 tests)

### 4. Build & Deployment (après tests 100%)
- [ ] Configurer EAS Build
- [ ] Tester build Android
- [ ] Build production

---

## 🟠 À FAIRE — Important (P1)

### 4. Accessibilité (Screens restants)
| Screen | Status |
|--------|--------|
| SignUpScreen | ❌ |
| ForgotPasswordScreen | ❌ |
| VerificationScreen | ❌ |
| NewOrderScreen | ❌ |
| OrdersScreen | ❌ |
| ProfileScreen | ❌ |
| TrackingScreen | ❌ |
| HomeScreen (FlatList opts) | ❌ |

### 5. Performance FlatList
- Ajouter `getItemLayout` sur toutes les listes
- Ajouter `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`
- Optionnel: migrer vers `@shopify/flash-list`

### 6. Services API
| Service | Status |
|---------|--------|
| Auth service | ⚠️ Partiel |
| Orders service | ❌ |
| Tracking service | ❌ |
| Profile service | ❌ |
| Enterprise service | ❌ |

---

## 🟡 À FAIRE — Secondaire (P2)

### 7. Features Complémentaires
| Feature | Priority | Status |
|---------|----------|--------|
| Notifications push | 🟡 P2 | ❌ |
| Offline mode | 🟡 P2 | ❌ |
| Sync background | 🟡 P2 | ❌ |
| Dark mode | 🟢 P3 | ❌ |
| Multi-lang (EN) | 🟢 P3 | ❌ |

### 8. Documentation
| Doc | Priority | Status |
|-----|----------|--------|
| README.md | 🟡 P2 | ❌ |
| API docs | 🟡 P2 | ❌ |
| Deployment guide | 🟡 P2 | ❌ |
| Contributing guide | 🟢 P3 | ❌ |

---

## 📊 Métriques Projet

| Métrique | Valeur |
|----------|--------|
| Fichiers TS/TSX | 121 |
| Features | 9 |
| Stores Zustand | 11 |
| Navigators | 8 |
| Migrations SQL | 4 |
| Tests (unit+E2E) | À checker |
| Lignes de code (est.) | ~8000 |

---

## 🎯 Prochaines Actions (Ordre)

1. **Aujourd'hui**:
   - [ ] Run `npm run typecheck` + `npm run lint`
   - [ ] Run `npm run test:unit`
   - [ ] Générer keystore Android

2. **Cette semaine**:
   - [ ] Configurer EAS Build
   - [ ] Tester flux auth complet
   - [ ] Fix tests failing
   - [ ] Accessibilité screens restants

3. **Semaine prochaine**:
   - [ ] Build Android release
   - [ ] Build iOS (si Mac)
   - [ ] Déploiement testflight/internal

---

## 🔗 Liens

- **Nexus**: `memory/02_Projects/express/context.md`
- **Wiki**: `[[express]]` (Obsidian)
- **Audit**: `docs/AUDIT_ACTIONS.md`
- **Supabase**: `https://sfblshvvevmpahppbmge.supabase.co`
