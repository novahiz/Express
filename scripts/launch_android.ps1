# Script de lancement complet : Émulateur + Expo + Android
$avdName = "Medium_Phone"
$emulatorPath = "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe"
$adbPath = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"

# Couleurs pour le terminal
$cyan = "Cyan"
$yellow = "Yellow"
$green = "Green"
$red = "Red"
$blue = "Blue"
$gray = "Gray"

Write-Host "`n--- [OM EXPRESS] INITIALISATION DE L'ENVIRONNEMENT ANDROID ---" -ForegroundColor $cyan

# 0. Nettoyage des anciens processus Metro (libération du port 8081)
Write-Host "[...] Libération du port 8081 (Metro)..." -ForegroundColor $gray
$metroProcess = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*metro*" }
if ($metroProcess) {
    Stop-Process -Id $metroProcess.Id -Force -ErrorAction SilentlyContinue
    Write-Host "[OK] Anciens processus Metro arrêtés." -ForegroundColor $green
}

# 1. Vérification de l'existence de l'émulateur
if (-not (Test-Path $emulatorPath)) {
    Write-Host "[!] Erreur: Emulator.exe introuvable à l'adresse $emulatorPath" -ForegroundColor $red
    exit 1
}

# 2. Lancement de l'émulateur si nécessaire
$emuProcess = Get-Process -Name "qemu-system-x86_64", "emulator" -ErrorAction SilentlyContinue
if (-not $emuProcess) {
    Write-Host "[...] Démarrage de l'émulateur $avdName..." -ForegroundColor $yellow
    # Lancement avec des options de performance
    # Force des DNS publics fiables (utile si certains réseaux/DNS locaux résolvent mal *.supabase.co)
    Start-Process -FilePath $emulatorPath -ArgumentList "-avd $avdName -netdelay none -netspeed full -no-audio -dns-server 8.8.8.8,1.1.1.1 -feature RecallLastWindowLocation" -NoNewWindow
} else {
    Write-Host "[OK] Émulateur déjà en cours d'exécution." -ForegroundColor $green
}

# 3. Attente de la détection ADB
Write-Host "[...] Connexion à l'appareil via ADB..." -ForegroundColor $gray
& $adbPath wait-for-device

# 4. Attente de la fin du boot système
Write-Host "[...] Finalisation du démarrage du système Android..." -ForegroundColor $gray
$booted = $false
$retry = 0
while (-not $booted -and $retry -lt 60) {
    $status = & $adbPath shell getprop sys.boot_completed 2>$null
    if ($status -eq "1") { 
        $booted = $true 
    } else { 
        $retry++
        Start-Sleep -Seconds 3 
    }
}

if (-not $booted) {
    Write-Host "[!] Le démarrage prend trop de temps. Vérifiez l'émulateur manuellement." -ForegroundColor $yellow
} else {
    Write-Host "[OK] Système Android prêt." -ForegroundColor $green
}

# 5. Configuration de Node pour Windows (fix DNS/fetch)
Write-Host "[...] Configuration des options Node.js..." -ForegroundColor $gray
$env:NODE_OPTIONS = "--dns-result-order=ipv4first"

# 6. Lancement de la compilation et ouverture
Write-Host "--- [OM EXPRESS] COMPILATION ET LANCEMENT DE L'APPLICATION ---" -ForegroundColor $blue
Write-Host "[...] Démarrage du serveur Metro et installation de l'app..." -ForegroundColor $gray

# On utilise npx expo start --android qui gère l'installation et l'ouverture
npx expo start --android --clear
