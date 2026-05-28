# Script de démarrage intelligent de l'émulateur et d'Expo
$avdName = "Medium_Phone"
$emulatorPath = "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe"
$adbPath = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"

if (-not (Test-Path $emulatorPath)) {
    Write-Host "[!] Erreur: Emulator.exe introuvable à l'adresse $emulatorPath" -ForegroundColor Red
    exit 1
}

Write-Host "--- [OM EXPRESS] Initialisation Android ---" -ForegroundColor Cyan

# Relancer le serveur ADB pour s'assurer qu'il est frais
Write-Host "[...] Redémarrage du serveur ADB..." -ForegroundColor Gray
& $adbPath kill-server
& $adbPath start-server

# 1. Vérifier si un appareil est déjà détecté
$devices = & $adbPath devices | Select-String "device$"
if ($devices) {
    Write-Host "[OK] Appareil déjà connecté." -ForegroundColor Green
} else {
    Write-Host "[!] Lancement de l'émulateur $avdName..." -ForegroundColor Yellow
    
    # Vérifier si l'émulateur tourne déjà mais n'est pas vu
    $emuProcess = Get-Process -Name "qemu-system-x86_64", "emulator" -ErrorAction SilentlyContinue
    if (-not $emuProcess) {
        Start-Process -FilePath $emulatorPath -ArgumentList "-avd $avdName -netdelay none -netspeed full" -WindowStyle Hidden
    } else {
        Write-Host "[...] L'émulateur semble déjà tourner, attente de connexion..." -ForegroundColor Gray
    }
    
    Write-Host "[...] Attente de la connexion système (ADB)..." -ForegroundColor Gray
    # Attendre que l'appareil soit vu par ADB
    & $adbPath wait-for-device
    
    Write-Host "[...] Système détecté. Finalisation du démarrage Android..." -ForegroundColor Gray
    # Attendre que le boot soit réellement fini
    $booted = $false
    while (-not $booted) {
        $status = & $adbPath shell getprop sys.boot_completed 2>$null
        if ($status -eq "1") { $booted = $true }
        else { Start-Sleep -Seconds 3 }
    }
    
    Write-Host "[OK] Émulateur prêt !" -ForegroundColor Green
}

# 2. Configurer Node pour Windows
$env:NODE_OPTIONS = "--dns-result-order=ipv4first"

# 3. Lancer Expo
Write-Host "--- [OM EXPRESS] Lancement d'Expo ---" -ForegroundColor Blue
npx expo start --android --clear
