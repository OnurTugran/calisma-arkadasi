# Çalışma arkadaşı (telefon)

Masaüstündeki piksel Claude'un Android hâli: ana ekran widget'ı + görev paneli. Kişisel kullanım, Play Store'a konmayacak.

- Kurallar `../src/logic.js` (masaüstü uygulaması) ile aynı (`Logic.java`, testleri `LogicTest.java`). Veri de aynı JSON biçiminde, eşitleme buna eklenecek.
- Claude'un kareleri masaüstünün kendi pfx çiziminden çıkarılır: `node tools/export.mjs` → `app/src/main/assets/clawd/<ifade>_<evre>_<kıyafet>.png` (17 × 3 × 11 şerit, her biri 8 karelik döngü) + uygulama simgesi. Uygulama şeridi Handler ile, widget ViewFlipper ile oynatır (kod çalışmadan); kare süresi `Store.periodMs`, pfx sürelerine eşit olmalı. Çizim değişince yeniden çalıştır.
- Telefonda odak oturumu yok: yüz = kısa tepki (1 dk) > gece 23–06 uyku > hepsi bitti kahkaha > bir kısmı odak > 20'den sonra hiç yoksa endişe > normal.

## Derleme ve kurulum

```powershell
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
.\gradlew.bat testDebugUnitTest assembleDebug
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r "$env:TEMP\ct-android\app\outputs\apk\debug\app-debug.apk"
```

Derleme çıktısı `%TEMP%\ct-android` altında (proje yolu uzun, Windows'un 260 karakter sınırı aapt2'yi bozuyor).

## Sıradaki

1. Masaüstüyle eşitleme (Supabase gibi çevrimiçi bir ara kayıt; iki uygulama aynı JSON'u okuyup yazar).
2. Masaüstünde oturum açıkken telefonda sabır yüzlerini (dedektif, sinirli, küs) göstermek, eşitlemeden sonra.
