# QA — Client particulier (OM Express)

Date: ____ / ____ / ______  
Build: `app.json: expo.version=1.0.0`  
Plateforme: ☐ Android ☐ iOS ☐ Web (Expo)  
Testeur: ____________  

## Pré-requis

- App installée + permissions réinitialisées (désinstaller/réinstaller si besoin).
- Réseau: ☐ Wi‑Fi ☐ 4G/5G ☐ Mode avion (tests offline).
- Comptes:
  - Client existant: email ____________ / mdp ____________
  - Nouveau client (inscription): email ____________ / mdp ____________
- Données: au moins 1 commande existante (pour tester `OrderDetails`) **ou** utiliser l’empty state.

## Convention de résultat

- Statut: ☐ OK ☐ KO ☐ N/A
- Si KO: capture + étape + message d’erreur + logs (si dispo)

---

## 1) Lancement & stabilité

- ☐ (OK/KO/N/A) Démarrage: pas de crash, écran `Welcome` visible.
- ☐ (OK/KO/N/A) Relance après fermeture: pas d’écran blanc, pas de boucle de chargement.
- ☐ (OK/KO/N/A) Mode avion au lancement: UI reste utilisable (messages d’erreur gérés).

## 2) Onboarding (Welcome)

- ☐ (OK/KO/N/A) “Se connecter” ouvre `Login`.
- ☐ (OK/KO/N/A) “Créer un compte” ouvre le choix de rôle, sélectionner **Client** ouvre `SignUp`.
- ☐ (OK/KO/N/A) Retour arrière depuis `Login`/`SignUp` revient à `Welcome`.

## 3) Inscription (Client)

### Étape 1 (infos de base)
- ☐ (OK/KO/N/A) Validation: champs obligatoires bloquent la progression si vides.
- ☐ (OK/KO/N/A) Sélection pays (modal) remplit le champ pays.

### Étape 2 (sécurité + téléphone)
- ☐ (OK/KO/N/A) Validation mot de passe (maj/min/chiffre) — message clair.
- ☐ (OK/KO/N/A) Picker pays/téléphone: indicatif se met à jour.
- ☐ (OK/KO/N/A) “Finaliser l’inscription” crée le compte puis redirige vers l’app (tabs client) ou affiche un toast d’erreur.

## 4) Connexion (Client)

- ☐ (OK/KO/N/A) Connexion valide → arrivée sur tabs client (`Home/Orders/Wallet/Profile`).
- ☐ (OK/KO/N/A) Connexion invalide → toast/erreur, pas de navigation.
- ☐ (OK/KO/N/A) Champs email/mdp: focus, masquage mdp, clavier OK (pas de saut de layout).

## 5) Tabs client (navigation)

- ☐ (OK/KO/N/A) `Home` s’affiche sans erreur.
- ☐ (OK/KO/N/A) `Orders` s’affiche (liste ou empty state).
- ☐ (OK/KO/N/A) `Wallet` s’affiche sans crash.
- ☐ (OK/KO/N/A) `Profile` s’affiche sans crash.

## 6) Commandes — liste (`Orders`)

### Cas A: aucune commande
- ☐ (OK/KO/N/A) Empty state “Aucun colis ici” visible.
- ☐ (OK/KO/N/A) Bouton “Démarrer une course” ouvre `NewOrder`.

### Cas B: commandes présentes
- ☐ (OK/KO/N/A) Chaque carte affiche statut + prix + adresses (troncature OK).
- ☐ (OK/KO/N/A) Tap carte ouvre `OrderDetails`.

## 7) Créer une expédition (`NewOrder`)

### Étape 1
- ☐ (OK/KO/N/A) Saisie des adresses / sélection adresse existante (si dispo).
- ☐ (OK/KO/N/A) “Continuer” bloque si données invalides.

### Étape 2
- ☐ (OK/KO/N/A) Saisie infos colis, validation cohérente.

### Étape 3
- ☐ (OK/KO/N/A) Total calculé cohérent (si affiché) + pas de NaN.
- ☐ (OK/KO/N/A) “Confirmer la commande”:
  - ☐ (OK/KO/N/A) spinner pendant envoi
  - ☐ (OK/KO/N/A) succès → commande visible dans `Orders`
  - ☐ (OK/KO/N/A) échec → message clair + possibilité de réessayer sans doublon

## 8) Détails commande (`OrderDetails`)

- ☐ (OK/KO/N/A) Affichage tracking + timeline (selon statut).
- ☐ (OK/KO/N/A) Bouton “Annuler la commande”:
  - ☐ (OK/KO/N/A) confirmation s’affiche
  - ☐ (OK/KO/N/A) annulation OK → retour + statut mis à jour
  - ☐ (OK/KO/N/A) annulation KO → message d’erreur
- ☐ (OK/KO/N/A) “Appeler” ouvre le dialer (tel:).

## 9) Scanner (Caméra)

Notes: le modal scanner est `src/core/components/ScannerModal.tsx`.

- ☐ (OK/KO/N/A) 1er accès: prompt permission caméra.
- ☐ (OK/KO/N/A) Refus: écran d’explication + bouton “Autoriser la caméra” + “Annuler”.
- ☐ (OK/KO/N/A) Autoriser: caméra s’affiche, scan QR/EAN/Code128/PDF417 déclenche vibration + retourne la donnée.
- ☐ (OK/KO/N/A) Multi-scan rapide: pas de double action/double submit.

## 10) Profil & photo

- ☐ (OK/KO/N/A) `Profile` → “Modifier le profil” ouvre `EditProfile`.
- ☐ (OK/KO/N/A) `EditProfile`: sauvegarde → message succès + données à jour.
- ☐ (OK/KO/N/A) Changement photo:
  - ☐ (OK/KO/N/A) prompt permission galerie
  - ☐ (OK/KO/N/A) refus géré (message + pas de crash)
  - ☐ (OK/KO/N/A) succès → avatar mis à jour

## 11) Sécurité (biométrie)

Notes: utilise `expo-local-authentication` (store sécurité).

- ☐ (OK/KO/N/A) Appareil compatible: activation biométrie demande authentification.
- ☐ (OK/KO/N/A) Appareil non compatible / sans biométrie enregistrée: message + fallback, pas de blocage.
- ☐ (OK/KO/N/A) Après activation: retour écran sécurisé fonctionne sans crash.

## 12) Adresses / Paiement / Notifications / Support

- ☐ (OK/KO/N/A) `Addresses`: ajouter/modifier/supprimer (si implémenté) + persistance.
- ☐ (OK/KO/N/A) `PaymentMethods`: ajouter/supprimer (si implémenté) + validation.
- ☐ (OK/KO/N/A) `Notifications`: liste/empty state + navigation éventuelle.
- ☐ (OK/KO/N/A) `Support`: ouverture + création/interaction (selon implémentation).

---

## Observations (logs / anomalies)

- [ ] …

