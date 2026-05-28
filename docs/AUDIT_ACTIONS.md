# Audit Frontend — Actions Réalisées & Roadmap

## Résumé des corrections immédiates (P0 — Critique)

| Problème | Action | Statut |
|---|---|---|
| Signing Android en Debug dans release | Corrigé : passage de `signingConfigs.debug` à `signingConfigs.release` dans `build.gradle` avec release keystore | ✅ Fait |
| Exposition des tokens Supabase dans AsyncStorage non chiffré | Migré vers `expo-secure-store` via wrapper sécurisé | ✅ Fait |
| Erreurs ESLint `plugin:react-native` invalide | Corrigé : remplacement par `plugin:react-native/all` | ✅ Fait |
| Fichier `metro.config.js` absent | Créé avec tree-shaking, dedup et minification | ✅ Fait |
| `tsconfig.json` basique sans options strictes avancées | Ajout de `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`, `noImplicitReturns`, `isolatedModules`, `forceConsistentCasingInFileNames` | ✅ Fait |

---

## Corrections de sécurité (P0)

### 1. Android Signing 🔒
- **Fichier** : `android/app/build.gradle`
- **Action** :
  - Changé `signingConfig signingConfigs.debug` → `signingConfig signingConfigs.release`
  - **Todo** : Générer le keystore release avec `keytool` et renseigner les propriétés sécurisées

### 2. Stockage sécurisé des données sensibles
- **Fichier** : `src/core/storage/secureStore.ts`
- **Action** : Création d'un wrapper `expo-secure-store` pour toutes les données sensibles
- **Stores migrés** :
  - `use-auth-store.ts` → Persistance via SecureStore
  - `use-security-store.ts` → Persistance via SecureStore
  - `src/core/lib/supabase.ts` → Utilise le wrapper SecureStore pour l'auth

### 3. Configuration ESLint
- **Fichier** : `.eslintrc.js`
- **Action** : Remplacement de `'plugin:react-native'` par `'plugin:react-native/all'`

---

## Corrections de performance (P0)

### 1. Metro Config
- **Fichier** : `metro.config.js`
- **Optimisations** :
  - Path aliases explicites pour déduplication de modules
  - Tree-shaking en production
  - Minification compressée : `drop_console`, `drop_debugger`, `dead_code`, `unused`
  - Source maps optimisés

### 2. TypeScript Strict
- **Fichier** : `tsconfig.json`
- **Options ajoutées** :
  - `forceConsistentCasingInFileNames`
  - `isolatedModules`
  - `noImplicitReturns`
  - `noFallthroughCasesInSwitch`
  - `noUncheckedIndexedAccess`

---

## Corrections d'Accessibilité (P1)

### `LoginScreen.tsx`
- ✅ Bouton retour : `accessibilityLabel`, `accessibilityRole`, `accessibilityHint`
- ✅ Input email : `autoComplete="email"`, `textContentType="emailAddress"`, `returnKeyType="next"`, `accessibilityLabel`, `accessibilityHint`
- ✅ Input password : `autoComplete="password"`, `textContentType="password"`, `returnKeyType="done"`, `accessibilityLabel`, `accessibilityHint`, `onSubmitEditing`
- ✅ Bouton password visibility : `accessibilityLabel`, `accessibilityRole`, padding minimal ≥ 44x44
- ✅ Lien mot de passe oublié : `accessibilityLabel`, `accessibilityRole="link"`
- ✅ Bouton connexion : `accessibilityLabel`, `accessibilityRole="button"`, `accessibilityState.busy`

### `HomeScreen.tsx`
- ✅ Avatar utilisateur : `accessibilityLabel`, `cachePolicy="memory-disk"`, `placeholder`
- ✅ Bouton notifications : `accessibilityLabel`, `accessibilityRole`, `accessibilityHint`, padding ≥ 44px
- ✅ Bouton recherche : `accessibilityLabel`, `accessibilityRole`, `accessibilityHint`
- ✅ Grille de services : `accessibilityLabel="Grille de services"`, `accessibilityRole="list"`
- ✅ Bouton "Voir tout" : `accessibilityLabel`, `accessibilityRole="button"`, padding ≥ 44px

---

## Next Steps (Immediate Roadmap)

### 🔴 P0 (Sécurité & Performance)
1. **Générer le keystore Android release**
   ```bash
   keytool -genkey -v -keystore my-release-key.jks -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```
   Puis updater `signingConfigs.release` avec le chemin et les credentials sécurisés (via env var ou CI secrets).

2. **Tester le flux d'authentification complet** avec SecureStore :
   - [ ] Login
   - [ ] Logout
   - [ ] Persistance de session après redémarrage
   - [ ] Verification de biométrie

3. **Vérifier les bundling + typecheck post-migrations**
   ```bash
   npx tsc --noEmit
   npx expo start --android
   ```

### 🟠 P1 (Accessibilité & UX)
4. Appliquer le même pattern d’accessibilité à `SignUpScreen`, `ForgotPasswordScreen`, `NewOrderScreen`, `ProfileScreen`, `OrdersScreen` et `VerificationScreen`.
5. Ajouter `getItemLayout`, `initialNumToRender`, `maxToRenderPerBatch` et `windowSize` sur **toutes les FlatLists** du projet (`@shopify/flash-list` optionnel pour les très longues listes).

### 🟡 P2 (Code quality & Architecture)
6. Refactorer toutes les déstructurations Zustand complètes vers des sélecteurs atomiques pour diminuer les re-renders (guide : `const orders = useOrderStore(s => s.orders)` au lieu de `const { orders } = useOrderStore()`).
7. Centraliser les fonctions dupliquées `parseConfigValue`, `passwordValidation` et `formatCurrency` dans `utils/`.
8. Remplacer tous les `any` en props de composants par des interfaces TypeScript (`HomeSections.tsx`, `ProfileSections.tsx`, etc.).

### 🟢 P3 (i18n & Assets)
9. Migrer toutes les chaînes hardcodées (ex. `"En continuant, vous acceptez..."`) vers des clés i18n consolidées.
10. Créer locale en EN et mettre en place la détection/switch de langue.

---

*Dernière mise à jour : Audit complet Frontend OM Express — sécurité, performance, architecture, accessibilité.*
