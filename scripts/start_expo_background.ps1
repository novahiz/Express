$log = "D:\Projets\Express\expo-start.log"
Set-Location "D:\Projets\Express"
$env:NODE_OPTIONS = "--dns-result-order=ipv4first"
npx expo start --android --clear *>&1 | Tee-Object -FilePath $log
