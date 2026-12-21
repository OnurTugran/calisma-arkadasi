# Çalışma arkadaşı

Masaüstünde seninle çalışan piksel kaplumbağa Tosbi ve Claude. Görev tikleyince sevinir, oyalanınca dedektif olur, sinirlenir, küser; görevlerle evrimleşir, kıyafet açar. Pencerelerin üstünde dolaşır, müziğe göre dans eder, uçakla tur atar.

![Çalışma arkadaşı](onizleme.png)

## Masaüstü 0.7.0

İlk açılışta Tosbi görünür. Karaktere tıklayıp **Odam** bölümünden kaplumbağa ile Claude arasında geçiş yapabilirsin. Sağ tık komutları arasında `tosbi`, `claude`, `balık`, `oku`, `dans` ve `uç` var.

- **Bugün** bölümünde gündelik görev ekle, kalemle düzenle veya son silmeyi geri al. Görev seçerek odaklanabilir ya da genel oturum başlatabilirsin. Süre kutusu 1–360 dakika kabul eder. Pomodoro varsayılan olarak dört tur, aralarda 5 dakika ve sonda 15 dakika mola verir. Bitir düğmesi tüm döngüyü durdurur.
- Beş saniyede bir yapılan ölçümler 15 saniyeden fazla kesilirse veya bilgisayar 10 dakika boşta kalırsa odak duraklar. Uygulama yeniden açıldığında yarım oturum için Devam'a bas. Bir oturumun kıyafetlere sayılması için en az 1 tam dakika odak gerekir.
- **Rapor** bölümünde bugünün, son 7 ve 30 günün ders sürelerini, oyalanma sayılan programları, yoğun saati, en iyi günü ve 12 haftalık takvimi incele. Günlük ayrıntılar bu sürümden itibaren, son 3000 oturum için tutulur. Geçmiş toplamlar korunur. Yeni kayıtlar oturumun bittiği güne yazılır. Karakterin önerileri yerel geçmişten gelir.
- **Odam** bölümünde her tam odak dakikası 1 altın eder. Eski toplam odak dakikaları dahil. Alınan eşya odada kalır. Alışveriş XP eksiltmez. Her sayılan oturum bahçeye bir filiz ekler, ilk 12 filiz görünür.
- **Ayarlar** bölümünde Dost, Koç veya Sessiz kişiliğini, hedefi, molaları ve kaplumbağanın hava efektini seç. Doğum günü isteğe bağlıdır ve ay-gün biçimindedir. Oyun modu gezmeyi ve konuşmayı azaltır. Konum veya çevrimiçi hava servisi kullanılmaz.
- Şarkı geçmişi kaydı varsayılan olarak kapalıdır. Önceki şarkı geçmişini ayarlardan silebilirsin. Pencere başlıkları etkin oturumda ders eşleştirme için kullanılabilir. Raporlarda oyalanan programın dosya adı ve süresi yer alır.
- Ayarlardan ilerlemeyi İndirilenler klasörüne `ilerleme.json` olarak kaydedebilirsin. Aynı adlı önceki dosya güncellenir. Yedek yükleme mevcut ilerlemenin yerini alır, oturum açıkken engellenir. Önceki kayda dön düğmesi son yüklemeden önceki kopyayı açar. Dosyayı özel tut.
- Geliştirme için `node --test src/logic.test.js` ve `cargo test --manifest-path src-tauri/Cargo.toml` komutlarını kullan. Yeni çalışma kuralları `src/study.js`, piksel çizimleri `src/turtle.js` içinde. Bu sürümde Android değişmedi.



## İndir ve kur (Windows 10 / 11)

1. [**Releases**](https://github.com/OnurTugran/calisma-arkadasi/releases/latest) sayfasından `…_x64-setup.exe` ile biten dosyayı indir.
2. Çift tıkla. Yönetici izni istemez, yalnız senin kullanıcına kurulur (`%LOCALAPPDATA%\Calisma Arkadasi`).
3. Windows "Windows bilgisayarınızı korudu" derse: **Ek bilgi → Yine de çalıştır**. Dosya imzasız olduğu için çıkıyor.
4. Claude sağ altta belirir. Ona **tıkla**: görevler, odak oturumu, ayarlar. **Sağ tıkla**: komut kutusu ("dans", "horon", "kovboy", "uç", "ascii", "soldaki pencere"…).

Bilmen gerekenler:

- Windows başlangıcını Ayarlar → Windows ile başlat seçeneğinden yönetebilirsin. Önceki sürümün ayarı korunur.
- Kapatmak: Claude'a tıkla → Ayarlar → "Uygulamayı kapat", ya da saatin yanındaki simge → Kapat.
- Kaldırmak: Ayarlar → Uygulamalar → "Calisma Arkadasi" → Kaldır.
- Öndeki pencerenin adına, tarayıcı sekmelerinin başlığına, klavye/fare boşta süresine ve Spotify'ın ses seviyesine bakar; buna göre tepki verir. Bunların hiçbiri internete gönderilmez, her şey bilgisayarındaki kayıtta kalır.
- **Güncelleme:** açılıştan 20 sn sonra ve 6 saatte bir GitHub'dan yalnız en son sürümün numarasını sorar. Yeni sürüm varsa panelin en üstünde "Güncelle" düğmesi çıkar; indirilen dosya imzayla doğrulanır, eskisinin yerine kurulur, ilerleme kalır. Ayarlar → "Yeni sürümleri GitHub'da denetle" ile kapatılır. 0.1.0'da bu yoktu: oradan bir kez elle indirip kurmak gerekir.
- Linux (Arch) için aşağıda "Linux" bölümüne bak; Android widget'ı `calisma-telefon/` içinde.

## Kendine göre düzenle

Açık kaynak (MIT): kopyala, değiştir, paylaş. Gerekenler: [Node.js](https://nodejs.org), [Rust](https://rustup.rs) ve Windows'ta Visual Studio C++ Build Tools ([Tauri önkoşulları](https://v2.tauri.app/start/prerequisites/)).

```powershell
git clone https://github.com/OnurTugran/calisma-arkadasi
cd calisma-arkadasi
npm install
npm test                 # kurallar testleri
npx tauri dev            # dene
npx tauri build          # kurulum dosyası: src-tauri/target/release/bundle/nsis/
```

Nereden başlanır:

- `src/logic.js` bütün kurallar (sabır, XP, evrim, kıyafet açma, hangi pencere oyalanma sayılır), `src/logic.test.js` testleri
- `src/app.js` ekran, panel, komutlar (`SHOW`, `DANCE`), dolaşma
- `src/pfx/fx/clawd/` karakterin çizimleri: ifadeler (`mood.js`), kıyafetler (`_outfits.js`), danslar (`dance.js`)
- `src-tauri/src/main.rs` masaüstü tarafı: pencere, öndeki uygulama, müzik, tepsi simgesi

Yeni sürüm yayımlamak (arkadaşların kopyası kendini günceller): `src-tauri/tauri.conf.json` ve `src-tauri/Cargo.toml` içindeki `version`'ı artır, commit + push, sonra `.\kurulum\yayinla.ps1 "neler yeni"`. Betik kurulum dosyasını `~/.tauri/calisma-arkadasi.key` ile imzalar (şifresini sorar), `latest.json` yazar, GitHub Release açar ve buraya da kurar. Gizli anahtar depoda değil; kaybolursa güncelleme gönderilemez, yedekle. Kendi çatalında kendi anahtarını üret (`npx tauri signer generate`) ve `tauri.conf.json` → `plugins.updater` içindeki `pubkey` ile `endpoints`'i değiştir.

Ayrıntılı notlar (kurallar tabloları, klasörler, çizim kuralları) aşağıda. Bu bölümün altı aynı zamanda geliştirme günlüğü.

---

## Önceki sürümün geliştirme notları (19 Aralık 2026)

| Parça | Durum |
|---|---|
| Karakter çizimi (32×32 piksel, pixelfx) | Bitti: 17 ifade, 11 kıyafet, 3 evre |
| Masaüstü kabuk (Tauri 2) | Bitti: şeffaf, her zaman üstte, sağ altta açılır, sürüklenir, tıklayınca panel |
| Görev listesi, XP, seri, evrim | Bitti |
| Odak takibi ve sabır puanı | Bitti (öndeki pencere + klavye/fare boşta süresi) |
| İfadelerin tetiklenmesi | Bitti (aşağıdaki tablo) |
| Kıyafet açma kuralları | Bitti |
| Kural testleri | 20 test, hepsi geçiyor (`npm test`) |
| Android uygulama + widget | Çalışıyor (19 Aralık), telefonda kurulu: `calisma-telefon/` (yerel Java, kendi README'si). Aynı kurallar, aynı Claude kareleri (pfx'ten 8 karelik döngü, widget'ta ViewFlipper ile oynuyor). Eski filizli widget artifact'ı silindi. Masaüstüyle eşitleme yok |
| Windows açılışında başlama | Var (kurulu sürüm, HKCU Run anahtarı) |
| Sistem tepsisi simgesi | Var (gizle/göster, odak başlat, kapat) |
| Ekranda dolaşma, uçak, müzik, okuma döngüsü | Var (aşağıda "Kaldığımız yer") |
| Ortam kartı | Seçenek (Ayarlar → "Okurken arkasında ortam kartı", varsayılan kapalı; kullanıcı kartsızı daha çok beğendi): okurken arkasında küçük sahne kartı, gece 22–05 ders masası (masanın ön kenarı `#card-front` ile bacaklarının önüne yeniden çizilir, masada ayakta durmasın), gündüz kütüphane (`src/ortam/`, Nano Banana çizimi 84×51'e küçültülmüş, 2x; `#card`, app.js) |
| Telefon ekran süresi, ceza modu | Yok (dokümanda Faz 2) |


## Çalıştırma

```powershell
cd calisma-arkadasi
npm install
$env:CARGO_TARGET_DIR = "$env:TEMP\ca-target"
npx tauri dev
```

- `CARGO_TARGET_DIR` şart: proje klasörünün yolu çok uzun olduğu için Windows bağlayıcısı `LNK1104` hatası veriyor. Kısa bir klasöre derleyince düzeliyor.
- İlk derleme ~2 dk, sonrakiler birkaç saniye. `tauri dev` açıkken `src-tauri` içindeki değişikliklerde kendini yeniden başlatır. `src/` (sayfa) değişikliğinden sonra pencereyi yenilemek için `src-tauri/src/main.rs` dosyasına dokunmak yeterli.
- Kurulum dosyası: `npx tauri build` → `$env:CARGO_TARGET_DIR\release\bundle\nsis\`. Kurulu sürüm `%LOCALAPPDATA%\Calisma Arkadasi\` içinde; her açılışta kendini HKCU `Run` anahtarına yazar (`start_with_windows`, yalnız release), yani Windows açılınca başlar. Kapatma: Görev Yöneticisi → Başlangıç.
- **Güncelleme tek yoldan:** çalışan her değişiklik `kurulum/guncelle.ps1` ile kurulur (test → `tauri build` → `kur.ps1`) ve git'e kaydedilir. `tauri dev` yalnız hızlı deneme için; verisi (127.0.0.1:1430) kurulu sürümden ayrı olduğu için açık bırakılmaz.
- `kurulum/kur.ps1`: kurulu sürümü kapatır, `ilerleme.json` varsa (eski bir kopyanın ilerlemesi) veri klasörüne bırakır, kurulum dosyasını sessiz kurar (bir kopyası İndirilenler'e), başlatır. Uygulama `ilerleme.json`'u bir kez alır (`take_import`, `L.mergeProgress`: sayılar toplanır, görev listesi şimdiki kalır) ve `.alindi` diye yeniden adlandırır. Claude masaüstü uygulamasının terminalinden değil gerçek PowerShell'den (run_in_terminal) çalıştır: buradan başlatılan kopyalar veriyi uygulamanın sanal alanına yazar. Dev kopyası sayfayı `127.0.0.1:1430`'dan, kurulu sürüm `tauri.localhost`'tan açar: localStorage'ları ayrı.
- Sayfayı tarayıcıda da açabilirsin (`python -m http.server 5179 -d src`); Tauri olmadan öndeki pencere okunmaz, gerisi çalışır.
- Kapatmak: karaktere tıkla → panel → Ayarlar → "Uygulamayı kapat".

### Linux (Arch)

```bash
git clone <repo> && cd calisma-arkadasi
./kurulum/linux-kur.sh ~/İndirilenler/ilerleme.json   # dosya isteğe bağlı
```

- Betik: pacman ile bağımlılıklar (WebKitGTK, appindicator, playerctl, libpulse; `rustup` varsa `rust` paketini atlar) → `npx tauri build --no-bundle` → `~/.local/bin/calisma-arkadasi` + menü girişi → başlatır. Uygulama açılışta `~/.config/autostart/calisma-arkadasi.desktop` yazar (masaüstü ayarlarından kapatılırsa dokunmaz).
- XP'yi taşımak: Windows'ta panel → Ayarlar → **İlerlemeyi kaydet** (`İndirilenler\ilerleme.json`), dosyayı Arch'a götürüp betiğe ver. Bir kez alınır (`.alindi`).
- `src-tauri/src/linux.rs`: X11 (x11rb, EWMH) ile öndeki pencere, boşta süre (screensaver eklentisi; GNOME Wayland'da Mutter IdleMonitor), pencere listesi ve çerçeveleri, pencereyi öne getirme, sol tuş. Müzik: `playerctl` (şarkı) + `pactl`/`parec` (Spotify akışının bas/orta/tiz seviyesi, Windows'la aynı `Bands` süzgeci).
- Wayland'da kendini XWayland altında açar (`GDK_BACKEND=x11`): yalnız X11 pencerelerini görür, yerel Wayland pencerelerinin üstünde yürüyemez. Tarayıcı sekmeleri (UI Automation) Linux'ta yok: yönlü komutlar pencerelere gider.
- Linux tip denetimi Windows'tan: `rustup target add x86_64-unknown-linux-gnu`, her `SYSTEM_DEPS_<LIB>_NO_PKG_CONFIG=1` + `_LIB=<ad>` ve sahte `PKG_CONFIG` ile `cargo check --target x86_64-unknown-linux-gnu`. X11 kodu WSLg'de (xeyes pencereleriyle) denendi.

## Kurallar (src/logic.js)

**Sabır puanı** (oturum başında 100, her 5 saniyede bir örnek):

| Durum | Nasıl anlaşılır | Sabıra etkisi |
|---|---|---|
| Odakta | Oyalanma listesinde olmayan her pencere: oturumu başlatmak "çalışıyorum" demek, fare dursa da (okurken) | +1 |
| Oyalanıyor | Oyalanma listesinde (YouTube, Instagram, oyun…) | −4 |
| Belirsiz | Uygulamanın kendi paneli | 0 |
| Uyuyor | 10 dk klavye/fare yok | 0 (ceza yok) |

Yüzler sabıra göre: 70 ve üstü okuma, 40–69 dedektif ("Hangi ders?"), 40 altı kızgın, 0 küs.

**Hangi ders?** Oturumda panelde açık pencerelerin listesi (`open_windows` komutu; tarayıcının yalnızca öndeki sekmesi görünür; sabır 70 altındaysa kendiliğinden açılır). Kutu: o pencere bu oturum ders sayılır, oturum bitince silinir (`sess.study`, `L.toggleStudy`). Hep: başlıktan kısaltılan bir kelime (TryHackMe) her oturumda ders sayılır (`S.always`, Ayarlar'da "Hep ders sayılanlar"). İkisi de engel listesinin önüne geçer.

**XP:** görev tiki +10, odakta geçen her dakika +1 (oturum bitince). Sabır 0'a inerse o oturumdan XP yok. Panelde XP 200'lük seviyelerle gösteriliyor.

**Evrim:** toplam görev tikiyle. 0 Yavru, 10 Claude, 40 Usta.

**İfadeler** (öncelik sırasıyla: kısa tepki > uyku > oturum içi durum):

| İfade | Ne zaman |
|---|---|
| Zıplama (mutlu) | Görev tiklendi |
| Hayran (yıldız göz) | Evrim oldu ya da evrime 1 görev kaldı |
| Havalı (gözlük) | Seri rekoru kırıldı |
| Aşık | Seri 7. gününe ulaştı |
| Şaşkın → Kahkaha | Oturum süresi doldu |
| Ağlıyor | Oturum yarıda bitirildi |
| Üzgün | Açılışta serinin bozulduğu fark edildi |
| Utangaç | Karaktere tıklandı |
| Uykulu | 10 dk hareketsizlik |
| Küs | Sabır 0 (oturum sonuna kadar küs kalır) |
| Sinirli | Sabır 1–39 |
| Dedektif ("Hani ders?") | Sabır 40–69 |
| Sersem ("Mola ver!") | 3 saattir oturum sürüyor |
| Endişeli | Son 5 dakika ve bu oturumda hiç görev tiklenmedi |
| Odaklı (kitap okur) | Oturum sürüyor, her şey yolunda |
| Normal | Oturum yok |

**Kıyafetler:** Kulaklık ilk oturum · Kurbağa 3 gün seri · Çilek 10 görev · Kedi bere gece oturumu (22:00–05:00) · Çiçek tacı 7 gün seri · Mantar 25 görev · Ressam beresi 10 saat odak · Parti şapkası Claude evresi · Mezuniyet kepi Usta evresi · Fenerbahçe atkısı (sarı-lacivert, baştan açık) · Atkı 5 oturum · Papyon 20 görev · Korsan şapkası 14 gün seri · Viking miğferi 20 saat odak · Taç 30 gün seri. Atkı ve papyon boyna takılır (`_outfits.js`: `y` satırı ya da gövdeye göre çizen `draw`), diğerleri başa. Yanak kızarması (allık) hiçbir yüzde yok, kullanıcı beğenmedi. Dedektif şapkası kıyafet değil, dedektif ifadesinin parçası.

## Klasörler

Tek git deposu, hepsi Masaüstü'ndeki `calisma-arkadasi/` klasöründe. Uygulamanın kendisi kökte, diğerleri onun içinde alt klasör. `node_modules`, Rust `target` ve Android `build` kopyalanmadı; `npm install` ve ilk derleme onları yeniden oluşturur.

- Kök: uygulama
  - `src/app.js` ekran, panel, pencere, 5 sn'lik örnekleme
  - `src/logic.js` tüm kurallar (DOM'suz, test edilebilir), `src/logic.test.js` testler
  - `src/pfx/` pixelfx çekirdeği (kütüphaneden olduğu gibi) + **Claude çizimlerinin tek yeri** `src/pfx/fx/clawd/`
  - `src-tauri/src/main.rs` pencereyi sağ alta koyar; `sample` komutu öndeki pencerenin exe adını, başlığını ve boşta süresini döner
  - Veri: WebView'in localStorage'ı (`calisma-arkadasi/v1` anahtarı). Plan dokümanında SQLite yazıyor ama kullanılmıyor; telefonla veri paylaşmak gerekince değiştirilecek
- `calisma-telefon/` Android uygulama + widget (kendi README'si). Derleme çıktısı uzun yol sınırı yüzünden `%TEMP%\ct-android\` altına gider; orada kaynak yok
- `pixelfx/` kütüphane ve araçları (https://github.com/patch-gg/pixelfx, main @ 5294518), bu depoda olduğu gibi; ayrı git deposu değil. İçinde Claude çizimi yok: araçlar `clawd/...` istenince uygulamadaki `src/pfx/fx/clawd/`'u okur (`tools/lib/fxlib.mjs` `APP_FX`)
- `clawd-animasyonlar/` dışa aktarılmış GIF'ler ve sprite sheet'ler (ifadeler, kıyafetler, kombinler, mutlu/dedektif/sinirli)
- `tools/grid.py` sprite sheet'lerden etiketli GIF ızgarası yapar

## Karakter çizimi (src/pfx/fx/clawd)

- `_body.js` → `drawClawd(p, pose)`: tüm animasyonların ortak gövdesi. Ayaklar y = 0'da, x = 0 ortada.
  - pose alanları: `y`, `sq` (ezilme), `dx`, `eyes`, `look`, `tint` (kırmızılaşma), `legs`, `hat`, `glass`, `armL`, `armR`, `outfit`, `shades`, `blush`, `stage` (0–2).
  - Göz türleri: open, angry, worry, wink, half, closed, down, happy, laugh, x, o, sad, heart, star, huff, none.
  - Evreye göre gövde: Yavru 14×10, Claude 18×13, Usta 20×15. Bacak aralığı gövde genişliğine göre hesaplanır, ortadaki iki bacak hiçbir evrede yapışmaz.
- `mood.js` 15 ifade (`mood` seçeneği), `happy.js` zıplama, `angry.js` sinirli, `detective.js` şapka + büyüteç.
- `_outfits.js` kıyafet piksel satırları ve paletleri. Yeni kıyafet için oraya satır eklemek yeter.
- Renkler: hep `hex("#rrggbb")` kullan; sayı olarak yazılınca kanal sırası (0xAABBGGRR) karışıp mavi çıkıyor.
- Kontrol (`pixelfx/` klasöründe çalıştır): `node tools/check.mjs clawd`. Görmek için: `node tools/render.mjs clawd/mood --opts '{"mood":"happy","stage":0,"outfit":"frog"}'` → `records/.../contact.png`.

## Kaldığımız yer (19 Aralık 2026, öğlen)

Kurulu sürüm güncel (`kurulum/kur.ps1` ile kuruldu, eski ilerleme içe alındı). Bugün yapılanlar:

1. **Müzik:** Spotify'ın sesi uygulama başına loopback ile (`mod tap`, main.rs; PROPVARIANT asla drop edilmez, yoksa heap bozuluyor) bas / orta / tiz olarak gelir (`music-level`). `L.beatTracker` kick ve hi-hat'i yakalar. `L.styleTracker` türü bas payıyla değil **davul vuruşunun keskinliğiyle** ayırır (bas yükselişleri / bas seviyesi: davullu 0.12–0.17, davulsuz piyano/yaylı/film müziği 0.06–0.09; tizlerin keskinliği trap'in hi-hat'i 0.38, rock gitarının hışırtısı 0.04; ücretsiz parçalarla ölçüldü): chill / rock / rap / edm / pop. Şarkının adı sesi yener (`L.nameStyle`): efkar (hasret, ayrılık, sensiz… ya da Müslüm Gürses, Ferdi Tayfur…), halay (oyun havası, roman, çiftetelli…), hacker (Mr. Robot, Mac Quayle, synthwave…), sax (sax, saksafon, jazz, caz, Careless Whisper, Kenny G…; üç banttan saksafon sesle ayırt edilemiyor, sesle değil adla). horon (horon, kemençe, Karadeniz, hamsi, Kazım Koyuncu…), kovboy (country, cowboy, Old Town Road, Cotton Eye Joe…), robot (robot, Daft Punk, Kraftwerk…; "Mr. Robot" hacker'da kalır). Komutla da seçilir, o şarkı boyunca: "efkar", "halay", "hacker", "saksafon", "kulüp", "rap", "rock", "pop", "sakin", "robot", "kovboy", "horon", "otomatik" (`DANCE`, app.js; müzik yoksa 6 sn gösterir). dance.js: efkar'da havada çakmak ve gözyaşı, halay'da omuz titretme ve kırmızı mendil, hacker'da kapüşon, laptop ve yeşil kod yağmuru, kulüpte disko topu ve ışıklar, rap'te kep, gözlük ve altın zincir, rock'ta \m/, sax'ta yanında tuttuğu altın saksafon. robot'ta çeyrek saniyede bir kesik hareket ve vuruşta yanan anten, kovboy'da kovboy şapkası, topuk vuruşu ve başının üstünde dönen kement, horon'da baştan aşağı titreme ve her vuruşta üstünden atlayan hamsi. Eldeki eşyalar (çakmak, mendil) yumruğun içinden çıkar (el, eşyanın üstüne yeniden çizilir). `muzik-log.ps1` her 5 sn'nin ölçümlerini (`f`: bas keskinliği, tiz keskinliği, saniyede vuruş) gösterir. Çalışırken müzik: vuruşta 1 px zıplama, 4 vuruşta bir nota (okumayı bırakmaz).
2. **Dolaşma:** görev çubuğunda, pencere kenarlarında ve **pencerelerin içindeki belirgin yatay çizgilerde** (araç çubuğu altı, bant/banner altı; `ledges` main.rs → `ledges.rs`: 2 sn'de bir ekranın resmi, satır satır parlaklık sıçraması ≥ 16, pencere genişliğinin ~üçte biri uzunluk, yazı satırları kısa kaldığı için sayılmaz, Claude'un kendi penceresi çizgiyi bölmez; Linux'ta X11'de, Wayland'da yok) yürür, düşer, tutulunca ayakları sallanır, sallanınca "Başım döndü!" (`surfaces`, `mouse_down`, `L.floorsOf/walkStep/shakeMeter`, walk.js). Ekran dışına atılırsa ekrandan tamamen çıkana kadar düşer, 4 sn sonra uçakla döner ve kızgın "Beni attın!" der.
3. **Görünüm (Gemini incelemesi + kullanıcının uçak klibi):** uçak klibe göre (krem gövde, perçinli burun, mercan pervane, alt kanat, hız çizgileri, deri başlık + başın üstünde iki açık gri gözlük; `walk.js` SEAT evreye göre oturuş). Kızgın kaşlar koyu kırmızı, gözden 1 px ayrı (`_body.js`). Okuma 12 sn döngü (`mood.js` focus): kitap önde açık, göz bebekleri açık renk camda satır boyunca kayar, sayfa çevrilir, kapanıp yana alınır, dinlenmede gerinme ^ ^ ve yukarı bakıp dalma. mood.js süresi 12 sn, diğer ruh hâlleri 2 sn'de döner (MOOD_S).
4. **Oturum kuralı değişti:** oturum açıkken engel listesinde olmayan her pencere ders sayılır; fare dursa da (okurken). "Odak sayılanlar" listesi, AFK cezası, pdf / ders kodu tahmini kaldırıldı.
5. **Hangi ders?** (dedektif, sabır 40–69): panelde açık pencereler; kutu = bu oturum ders (`sess.study`), Hep = başlıktan kısaltılan kelime her zaman ders (`S.always`, Ayarlar'da). İkisi engel listesini geçer.
6. **Küçükler:** endişeli baloncuk "Bir görev işaretle!" (eskiden yanlışlıkla "Hiç görev yok…"), bugün işaretlenen görev varsa hiç çıkmaz. Uçakta baloncuk gözlüğün üstünde.

### Kullanıcının denemesi gerekenler (ben ekranda göremedim)

- "Hangi ders?" listesi: dedektife tıklayıp aç, pencereler doğru mu, Hep → kelime kaydet çalışıyor mu.
- Fareyle tutma, sallama, aşağı atınca uçakla dönüş (sürükleme benim için engelli).
- Gerçek bir oturumda odak dakikalarının sayıldığı (panelde "odak … dk").

### Yapılacaklar

1. **Komutla pencereye yürüme** (model yok, basit kurallar; Haiku kullanılmayacak). 1. adım yapıldı: paneldeki "Nereye?" kutusu → `L.findWindow` açık pencerelerin ve tarayıcı sekmelerinin (`open_tabs`, UI Automation; Opera'da denendi) başlık/program kelimeleriyle eşler (Türkçe ekler, kısaltma, aksan önemsiz; eşitlikte üstteki) → `focus_window` / `focus_tab` (main.rs) pencereyi ya da sekmeyi öne getirir → Claude kendi zemininde pencerenin ortasının altına koşar (`walkStep` `goal`), varınca zıplar "Geldik!". 2. adım da yapıldı (`L.goTarget`): "soldaki / sağdaki / üstteki / alttaki (X)" (ya da "sola", "üste", "yukarı", "aşağı"…) o yöndeki en yakın pencereyi seçer; yukarı yön her zaman üstüne çıkmak demek (merkezlere göre, yalnız onun ekranındakiler, küçültülmüşler hariç; `open_windows` artık çerçeveyi de döner). "X'in üstüne çık" (tek başına "üstüne çık": en yakını) pencereyi öne getirip uçakla üst kenarına iner (`L.takeOff` `to`). Kutusuz: Claude'a **sağ tıkla**, başının üstünde küçük kutu açılır, Enter gönderir, Esc kapatır. Panel kutusuyla aynı komutlar (`command`, app.js). Tek kelimelik yüz komutları o yüzü 6 sn gösterir: dedektif, kızgın, küs, mutlu, uykulu, aşık, havalı, ağla, üzgün, endişeli, sersem, oku, dans, şaşkın, utangaç, kahkaha, hayran (`SHOW`, app.js).
2. **ASCII yaratıklar** (2. sürüm yapıldı): boştayken ~15 dk'da bir ya da "ascii" komutuyla ekranın uzak kenarında harflerden bir portal açılır, 2-3 yaratık (5 tür: `{@_@}` `[>_<]` `<°o°>` `(¬_¬)` `|•_•|`) yürüyüp Claude'u yakalar ve portala çekiştirerek (250 ms çek / 250 ms dur) sürükler (`L.raidStart/raidStep`). Kurtarmanın iki yolu: fareyle tutmak ya da **Claude'a tıklayıp tekme atmak** (`L.raidKick`): yetişen yaratıklar geri uçar, 0.4 sn `x_x` sersem durur, geri yürür; 3. tekmede `O_O` panikle farklı hızlarda kaçarlar ("Kaçtılar!"). Uzaktayken tıklamak ıska ("Gelin bakalım!"). Baskın sürerken tıklama paneli açmaz. Portala girerse içeride 3 sn harf bulutundan kavga (POW!/BAM!, fırlayan `x_x`), sonra uçakla döner ("ASCII evreninden kaçtım!"). Portal 0.3 sn'de açılıp kapanır. Ayrı, görünmez, tıklama geçiren tam ekran pencerede çizilir (`ascii.html/js`, main.rs `ascii_overlay`). Gemini Neon 3 turda izleyip eleştirdi.
3. **Kendiliğinden uçak turu** (yapıldı): boştayken ~5 dk'da bir ya da "uç" komutuyla kalkar, bir pencerenin üstüne iner (`L.takeOff`).
4. **Telefon:** `calisma-telefon/` bu değişiklikleri almadı (okuma, kaşlar, uçak, yeni oturum kuralı). Masaüstüyle eşitleme yok (Supabase düşünüldü, proje açılmadı).
5. **Tepsi, konum, özet** (yapıldı): saatin yanında simge (Gizle / göster, 25 dk odak, 1 sa odak, Kapat; main.rs `tray`, sayfaya "tray" olayı). Açılışta son durduğu yere döner (`calisma-arkadasi/yer`, 5 sn'de bir, ekran dışındaysa kullanılmaz). Oturum bitince başının üstünde "45 dk odak · +55 XP".
6. Bir haftalık gerçek kullanımla sabır eşikleri ve XP hızı; uzun oturum sonuna kadar hiç denenmedi.
7. **Masa eşyaları + keskin kızgın efektler** (yapıldı, Nano Banana taslaklarından, Gemini Neon onaylı): okurken gece 22:00–05:00 solda açılı lamba ve dama desenli amber ışık, oturum 45 dk'yı geçince dumanı tüten kupa, müzik çalarken vuruşta titreyen ahşap hoparlör (`mood.js` `desk`, `app.js` `night/long/music`). Kızgın yüzde bulanık parıltı ve yumuşak buhar kalktı: sert piksel bulutçuklar, öfke işareti yukarı-sağda (`angry.js`).
8. **Büyüklük ve seviye ödülü** (arkadaş önerisi, 21 Aralık: "Claude büyüyünce tatlılığı gidiyor"):
   - Ayarlardan büyüklük seçimi: Yavru / Claude / Usta evrelerinden biri sabitlenebilsin, evrim yalnız ilerlemede kalsın.
   - Seviye atlayınca sorsun: büyümek mi istersin, yoksa bir çark mı dönsün? Çarkta: rastgele yeni aksesuar, ASCII canavarlarına karşı silah (baskında işe yarar), ya da odaya eşya.
9. **Bugün sayfası sadeleşsin** (21 Aralık):
   - "0 / 60 dk" satırının altındaki odak seçenekleri (görev seçimi, dakika kutusu, başlat, Pomodoro, 25 dk / 1 sa / 3 sa) sayfada durmasın; tek bir "Odak başlat" düğmesi açılır pencere açsın, seçenekler orada olsun.
   - O pencerede ekrandaki açık pencereler listelensin, tıklayınca ders olarak eklensin (şu an yalnız oturum sırasında "Hangi ders?" içinde var).
10. **Kişiye özel varsayılanlar temizlensin:** ilk açılıştaki görevler "Kod, Siber güvenlik, Araba, Claude" (`L.fresh`, logic.js) kullanıcıya özel; arkadaşlar da bunları görüyor. Genel örnekler ya da boş liste olsun. Diğer kişiye özel izler (engel / ders listeleri, örnek komutlar) da gözden geçirilsin.
11. **Claude'un evi masaüstünde** (21 Aralık): "Odam"daki oda paneldeki küçük resim olarak kalmasın, masaüstüne gelsin.
   - Panelde "Odasını aç" düğmesi ya da komut: uçak yukarıdan geçer ve evi aşağı bırakır, ev görev çubuğuna ya da bir pencerenin üstüne iner.
   - İlk başta yalnız dış cephe görünür (tek odalık ev).
   - Claude içeri girince (komutla ya da kendiliğinden) ön cephe şeffaflaşır, içi görünür: aldığın eşyalar (çiçek, kahve, kitaplık, kedi…) orada, Claude evde takılır. Çıkınca cephe geri gelir.
   - Arka plana uysun: duvarın ve çatının renkleri masaüstü duvar kâğıdına ya da açık/koyu temaya göre ayarlansın.
12. **Ortam kartı yerine kitaplık** (21 Aralık): Ayarlar'daki "Okurken arkasında ortam kartı" seçeneği kalksın. Okumaya başlayınca arkasına bir kitaplık gelsin: ya yukarıdan düşüp yere otursun ya da yerden yükselsin. Okuduğu süre boyunca arkasında dursun, o yürürse onu takip etsin; okuma bitince geri gitsin.
13. Faz 2: telefon ekran süresi sinyali, ceza modu (varsayılan kapalı). Ortamlardan okuma kartı yapıldı; Nano Banana'nın kafe ve Ege kahvesi sahneleri de var (başka durumlar için).

### Not: geliştirme ortamı

- Claude masaüstü uygulamasının terminalinden başlatılan süreçler sanal %LOCALAPPDATA% görür; kurulu sürüme dokunan her şey gerçek PowerShell'den (`kurulum/*.ps1`, run_in_terminal) çalışmalı.
- `kurulum/veri-bak.ps1`: kurulu uygulamanın kaydındaki XP, sabır ve listeleri gösterir. `kurulum/pencereler.ps1`: açık pencere başlıkları.
- Derleme: `CARGO_TARGET_DIR` geçici klasörde, `npx tauri build`, kurulum dosyası `kurulum/`'a kopyalanır, `kur.ps1` ile kurulur.

## Lisans

Kod MIT lisanslı (`LICENSE`). `src/pfx/` ve `pixelfx/` [pixelfx](https://github.com/patch-gg/pixelfx)'ten kopyalandı; lisans ve atıflar `src/pfx/LICENSE` ve `src/pfx/NOTICE.md` içinde. pixelfx galerisinin Patch Pixel yazı tipi MIT değil, bu depoda yok.

Resmî olmayan bir hayran projesidir. Claude ve Clawd karakteri Anthropic'e aittir; bu proje Anthropic ile bağlantılı değildir ve MIT lisansı karakterin kendisini kapsamaz.
