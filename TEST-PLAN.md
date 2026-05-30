# om-express — Plan de Tests Complet

**Date**: 2026-05-29  
**Lead**: sarah-quality  
**Objectif**: Valider 100% des fonctionnalités avant build EAS

---

## 📊 Vue d'ensemble

| Type de test | Count | Status | Priority |
|--------------|-------|--------|----------|
| Tests unitaires | 20 | ✅ 20/20 PASS | 🔴 P0 |
| Tests E2E (Playwright) | ? | ❌ À checker | 🔴 P0 |
| Tests manuels (QA) | 45 | ❌ À faire | 🔴 P0 |
| Tests accessibilité | 8 screens | ❌ À faire | 🟠 P1 |
| Tests performance | 5 scenarios | ❌ À faire | 🟡 P2 |

---

## 🔴 P0 — Tests Critiques (Obligatoires avant build)

### 1. Flux d'Authentification (12 tests)

#### Login
- [ ] Login avec credentials valides → Redirection vers home
- [ ] Login avec email invalide → Erreur claire
- [ ] Login avec mot de passe invalide → Erreur claire
- [ ] Login sans réseau → Message "Problème de connexion"
- [ ] Login avec biométrie (si activé) → Succès
- [ ] Logout → Retour écran login + clear session

#### Signup
- [ ] Signup avec email valide → Confirmation envoyée
- [ ] Signup avec email déjà utilisé → Erreur
- [ ] Signup avec mot de passe faible → Erreur
- [ ] Signup sans réseau → Message approprié

#### Password Recovery
- [ ] Forgot password → Email envoyé
- [ ] Reset password → Nouveau mot de passe accepté
- [ ] Reset avec token expiré → Erreur

#### Session
- [ ] Persistance session après kill app
- [ ] Persistance session après redémarrage device
- [ ] Auto-logout après token expiré
- [ ] Refresh token automatique

---

### 2. Navigation & Rôles (8 tests)

#### Navigation de base
- [ ] Tab navigation fonctionne (Home, Orders, Profile)
- [ ] Back button fonctionne correctement
- [ ] Deep links (si implémentés)

#### Rôles utilisateurs
- [ ] Client voit interface client
- [ ] Agent voit interface agent
- [ ] Manager voit interface manager
- [ ] Enterprise voit interface enterprise
- [ ] Admin voit interface admin
- [ ] Switch de rôle (si supporté)

---

### 3. Feature Orders (10 tests)

#### Création commande
- [ ] Nouveau formulaire de commande
- [ ] Validation des champs obligatoires
- [ ] Sélection destinataire
- [ ] Sélection type de livraison
- [ ] Calcul prix automatique
- [ ] Confirmation commande → Success screen

#### Liste commandes
- [ ] Affichage liste commandes
- [ ] Filtrage (status, date)
- [ ] Recherche commande
- [ ] Pull to refresh
- [ ] Pagination (si nombreuses commandes)

#### Détails commande
- [ ] Affichage détails complets
- [ ] Status update (si autorisé)
- [ ] Annulation commande (si autorisé)
- [ ] Contact livreur/client (si applicable)

---

### 4. Feature Tracking (5 tests)

- [ ] Affichage position sur map
- [ ] Mise à jour position en temps réel
- [ ] Historique positions
- [ ] ETA calculé correctement
- [ ] Notifications status (si implémenté)

---

### 5. Feature Profile (6 tests)

- [ ] Affichage informations utilisateur
- [ ] Modification profil (nom, email, téléphone)
- [ ] Upload avatar
- [ ] Changement mot de passe
- [ ] Activation biométrie
- [ ] Déconnexion

---

### 6. Feature Home (4 tests)

- [ ] Affichage services/grille
- [ ] Navigation vers chaque service
- [ ] Notifications badge (si applicable)
- [ ] Quick actions (si présentes)

---

## 🟠 P1 — Tests Secondaires

### 7. Accessibilité (8 screens)

| Screen | VoiceOver/TalkBack | Keyboard Nav | Contrast |
|--------|-------------------|--------------|----------|
| LoginScreen | ✅ Déjà fait | ❌ | ❌ |
| HomeScreen | ✅ Déjà fait | ❌ | ❌ |
| SignUpScreen | ❌ | ❌ | ❌ |
| ForgotPasswordScreen | ❌ | ❌ | ❌ |
| VerificationScreen | ❌ | ❌ | ❌ |
| OrdersScreen | ❌ | ❌ | ❌ |
| ProfileScreen | ❌ | ❌ | ❌ |
| TrackingScreen | ❌ | ❌ | ❌ |

---

### 8. Performance (5 scenarios)

- [ ] App cold start < 3 secondes
- [ ] Navigation transition < 300ms
- [ ] FlatList scroll fluide (60fps)
- [ ] Image loading optimisé
- [ ] Memory leak check (profil long session)

---

### 9. Offline Mode (6 tests)

- [ ] App fonctionne sans réseau
- [ ] Données en cache affichées
- [ ] Actions mises en queue
- [ ] Sync automatique retour réseau
- [ ] Message "offline" clair
- [ ] Retry manuel fonctionne

---

## 🟡 P2 — Tests Avancés

### 10. Sécurité (5 tests)

- [ ] Tokens stockés dans SecureStore
- [ ] HTTPS uniquement
- [ ] Pas de logs sensibles
- [ ] Session timeout après inactivité
- [ ] Biometric auth sécurisé

---

### 11. Internationalization (3 tests)

- [ ] Détection langue automatique
- [ ] Switch langue (si supporté)
- [ ] Toutes strings traduites

---

### 12. Edge Cases (10 tests)

- [ ] App background/foreground
- [ ] Rotation écran
- [ ] Low memory warning
- [ ] Low battery mode
- [ ] Interruption (appel, notification)
- [ ] Date/time changes
- [ ] Timezone changes
- [ ] Network switch (WiFi → 4G)
- [ ] App update (migration data)
- [ ] First launch vs subsequent

---

## 📝 Execution Checklist

### Phase 1: Automated Tests
```bash
# 1. Tests unitaires
npm run test:unit  # ✅ 20/20 PASS

# 2. Tests E2E
npm run test  # ❌ À checker

# 3. Typecheck
npx tsc --noEmit  # ✅ 0 errors

# 4. Linting
npm run lint  # ✅ 0 errors
```

### Phase 2: Manual QA
- [ ] Auth flow (12 tests)
- [ ] Navigation (8 tests)
- [ ] Orders (10 tests)
- [ ] Tracking (5 tests)
- [ ] Profile (6 tests)
- [ ] Home (4 tests)

### Phase 3: Quality
- [ ] Accessibilité (8 screens)
- [ ] Performance (5 scenarios)
- [ ] Offline (6 tests)

### Phase 4: Advanced
- [ ] Sécurité (5 tests)
- [ ] i18n (3 tests)
- [ ] Edge cases (10 tests)

---

## 📋 Template de Rapport de Test

```markdown
## Test Report — YYYY-MM-DD

### Tester: [Nom]
### Device: [iPhone 15 / Pixel 8 / etc.]
### OS: [iOS 17 / Android 14]
### App Version: 1.0.0

| Test ID | Description | Status | Notes |
|---------|-------------|--------|-------|
| AUTH-01 | Login valide | ✅ PASS | - |
| AUTH-02 | Login invalide | ✅ PASS | - |
| AUTH-03 | Login no network | ❌ FAIL | Message d'erreur pas clair |

### Bugs Found
| ID | Severity | Description | Steps to Reproduce |
|----|----------|-------------|-------------------|
| BUG-001 | High | Crash au logout | 1. Login 2. Profile 3. Logout → Crash |

### Summary
- Total tests: X
- Passed: Y
- Failed: Z
- Blocked: W
```

---

## 🎯 Prochaines Actions

1. **Aujourd'hui**:
   - [ ] Checker tests E2E existants (`npm run test`)
   - [ ] Créer dossier `qa/test-reports/`
   - [ ] Commencer Phase 2 (Manual QA) — Auth flow

2. **Cette semaine**:
   - [ ] Compléter Phase 2 (45 tests manuels)
   - [ ] Fix bugs critiques trouvés
   - [ ] Commencer Phase 3 (Accessibilité)

3. **Semaine prochaine**:
   - [ ] Compléter Phase 3 + 4
   - [ ] Review tous les bugs fixés
   - [ ] Go/No-Go decision pour EAS Build

---

## 🔗 Liens

- **Nexus**: `memory/02_Projects/express/context.md`
- **Wiki**: [[express]] | [[express-roadmap]]
- **Test Reports**: `qa/test-reports/` (à créer)
- **EAS Build**: Après validation 100% tests P0
