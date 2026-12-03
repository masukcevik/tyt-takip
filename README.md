# TYT Takip

YKS (TYT + AYT sözel) çalışma takibi. Web sitesi olarak yayınlanır; telefonda "Uygulamayı yükle / Ana ekrana ekle" ile elif simgeli bir uygulama gibi kurulur, internetsiz de açılır.
Veriler Firebase Firestore'da `tytTakip/main` altında tutulur; giriş e-posta + şifre ile.

- **Site:** `main`e her gönderimde GitHub Actions derler ve GitHub Pages'e koyar → `https://<kullanıcı>.github.io/tyt-takip/`
- **Android APK (isteğe bağlı):** Actions > "Android APK" > Run workflow
- **Firebase ayarı:** `src/firebase-config.js` · **Firestore kuralı:** `firestore.rules.txt`

Yerelde: `npm ci && npm run build` (site → `www/`), `npm run artifact` (Claude sürümü → `dist/`).
