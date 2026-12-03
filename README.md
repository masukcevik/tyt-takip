# TYT Takip

YKS (TYT + AYT sözel) çalışma takip uygulaması. Android uygulaması kardeş için, web paneli abi için.
Veriler Firebase Firestore'da `tytTakip/main` altında tutulur.

- **APK:** Her `main` güncellemesinde GitHub Actions derler ve Releases'a koyar.
  Son sürüm: `https://github.com/<kullanıcı>/tyt-takip/releases/latest/download/TYT-Takip.apk`
- **Abi paneli:** GitHub Pages: `https://<kullanıcı>.github.io/tyt-takip/`
- **Firebase ayarı:** `src/firebase-config.js`
- **Firestore kuralı:** `firestore.rules.txt`

Yerelde: `npm ci && npm run build` (web), `npx cap sync android` (Android projesi).
