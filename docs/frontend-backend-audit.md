# Audit frontend/backend

## Synthese

Le projet est une application Expo/React Native avec Supabase comme backend. La structure cible est maintenant lisible: `src/core` pour les composants, stores, theme, i18n et clients techniques; `src/features` pour les parcours metier; `src/navigation` pour les stacks et tabs par role; `supabase` pour les migrations SQL; `scripts` pour l'outillage local.

## Frontend

- La compilation TypeScript passe avec `npm run typecheck`.
- La configuration i18n utilise l'API actuelle d'`expo-localization` (`getLocales`) et le format JSON compatible avec la version installee d'i18next.
- La navigation par role est centralisee dans `src/navigation`, ce qui evite de disperser les conditions `client`, `enterprise`, `agent`, `manager` et `admin` dans les ecrans.
- Le test initial ne depend plus d'un Jest non installe. Le script `npm test` execute un smoke test Node autonome.

Risques restants:

- Plusieurs composants utilisent encore `any`; les stores `orders` et `config` gagneraient a utiliser des types Supabase generes.
- Les tests frontend ne couvrent pas encore les parcours critiques: login, signup, creation de commande, acceptation agent et mise a jour wallet.
- Les ecrans sont nombreux et parfois riches en styles locaux. Une prochaine passe devrait extraire les primitives UI repetees uniquement lorsqu'une duplication concrete apparait.

## Backend Supabase

- Le secret de connexion database hardcode dans `scripts/push_migration.js` a ete retire. Le script exige maintenant `SUPABASE_DB_URL`.
- Le trigger `handle_new_user` accepte uniquement les roles publics `client` et `enterprise`; les roles privilegies ne peuvent plus etre injectes via metadata signup.
- La RPC `accept_order_v2` verifie que l'utilisateur courant est bien l'agent cible, sauf role `manager` ou `admin`.
- Les politiques RLS couvrent maintenant les mises a jour de commandes, le suivi de commande et la localisation agent.
- Les grants globaux a `anon` ont ete remplaces par des privileges limites aux utilisateurs authentifies.

Risques restants:

- Les migrations ne sont pas encore organisees en fichiers horodates. Le prochain pas propre serait `supabase/migrations/YYYYMMDDHHMM_description.sql`.
- Les policies `authenticated` restent larges au niveau privileges SQL et s'appuient sur RLS. C'est acceptable pour Supabase, mais les tables nouvelles doivent imperativement activer RLS avant exposition.
- La schema source n'est pas encore typé dans l'app. Generer `src/core/types/database.ts` depuis Supabase rendrait les requetes plus sures.

## Verification

- `npm run typecheck`
- `npm test`
