# Supabase + Google SMTP

Ce projet peut utiliser un SMTP Google personnalise pour les emails de confirmation et de recuperation Supabase.

## Variables locales

Ajoute ces variables dans `.env.server.local` :

```env
SUPABASE_ACCESS_TOKEN=...
GOOGLE_SMTP_EMAIL=your-google-account@gmail.com
GOOGLE_SMTP_APP_PASSWORD=your-16-character-app-password
GOOGLE_SMTP_SENDER_NAME=OM Express
```

## Appliquer la configuration

Depuis le dossier du projet :

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\configure_supabase_google_smtp.ps1
```

## Parametres utilises

- SMTP host: `smtp.gmail.com`
- SMTP port: `465`
- Username: ton adresse Google
- Password: mot de passe d'application Google
- Sender email: la meme adresse Google

## Important

- Le compte Google doit avoir la validation en deux etapes activee pour generer un mot de passe d'application.
- Si tu utilises une adresse `@gmail.com`, le message partira depuis cette adresse. Pour une meilleure delivrabilite de marque, Google Workspace avec ton domaine est preferable.
- Si le code continue d'arriver en spam, verifie aussi les templates email Supabase et l'alignement du domaine expediteur.
