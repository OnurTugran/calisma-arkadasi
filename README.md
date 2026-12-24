# Çalışma arkadaşı

Masaüstünde seninle çalışan piksel kaplumbağa Tosbi ve Claude. Görev tikleyince sevinir, oyalanınca dedektif olur, sinirlenir, küser; görevlerle evrimleşir, kıyafet açar. Pencerelerin üstünde dolaşır, müziğe göre dans eder, uçakla tur atar.

![Çalışma arkadaşı](onizleme.png)

[Yapılacaklar ve tamamlanan işler](#yapılacaklar)

## Masaüstü 0.9.4

- **Yürüyüş yeniden canlandırıldı.** Claude'un ayakları yere basınca yerinde kalır, sonra öne atılır; uzak bacakları koyu tondadır. Tosbi'nin karnının altında saklı kalan uzak arka bacağı da görünür, kabuğu ve kuyruğu adımla sallanır. Küçük boyda ve koşarken adımlar hıza uyar.

## Masaüstü 0.9.3

- **Boyuna göre uçuş.** Yavru kâğıt uçakla, orta boy pervaneliyle, Usta jetle gelir; ara sıra üçünü de bir martı taşır. Tosbi de aynı araçlara yeşil renkleriyle biner. Çizimler ortak: `src/props.js`. `uç` uçağı, `martı` martıyı çağırır.
- **Fener marşı.** Spotify'da adında Fenerbahçe, Fener, Sarı Lacivert veya Kanarya geçen bir şarkı çalınca holigana dönüşür: atkı, yanak boyası, meşale, sarı lacivert duman. Claude arada atkıyı başının üstünde açar. Görmek için `holigan` yaz.
- **Yılbaşı şapkası** kafaya ortalandı, ponponu banttan ayrıldı.

## Masaüstü 0.9.2

- **Claude ve Usta yavrunun oranlarıyla çizildi.** Kollar gövdeyle birlikte büyür ve alt yarıda durur, gözler ortada ve birbirine yakın, iki yan simetrik. Üç boyun ölçüleri tek tabloda: `GEO` (`src/pfx/fx/clawd/_body.js`).
- Danslarda havaya kalkan kol kalınlaştı ve duran kolun yerini alıyor. Atkı, papyon, gözlük, kitap, uçak ve paraşüt yeni ölçülere oturdu.

## Masaüstü 0.9.1

- **Claude yeniden çizildi.** Usta görünümünün gözleri, bacakları ve gölgesi yenilendi; 19 kıyafet üç boyun her birine göre oturuyor.
- **Tosbi'nin kıyafetleri** baştan çizildi (`src/turtle-hats.js`). Papyon ve atkı artık boynunda.
- **Oda** ve evin içi yenilendi (`src/room.js`): mevsime göre pencere, gece yanan lambalar, eşya yokken de dolu bir oda.
- **Panel.** Kıyafet, silah ve mağaza resimli kutularda (`src/thumbs.js`), kilitli olanın nasıl açılacağı üstüne gelince yazar. Çark bütün görünür. Rapor'da gün adları, hedef çizgisi ve çubuklu listeler var. Ayarlar hizalandı. Balonun ucu karakterin boyuna göre yaklaşır.

## Masaüstü 0.9.0

- **Seviye çarkı.** İlk kez ulaşılan her seviye (200 XP) bir çark hakkı verir, ilk açılışta bir hak hediyedir. **Odam → Seviye çarkı** ile veya `çark` yazarak açılır. Büyücü, aşçı ve kovboy şapkası; tahta kılıç, su tabancası ve dev çekiç; gitar, disko topu ve mağazadaki oda eşyaları çıkar. Sahip olunan tekrar çıkmaz, biten türün yerine altın gelir.
- **Silahlar.** ASCII baskınında karakterin elinde görünür. Kılıç iki, çekiç tek vuruşta kaçırır, su tabancası uzaktan vurur. **Odam → Silah** ile değişir.
- Çarktan çıkan eşya altından düşmez (`gifts`, `bonus`; kurallar `src/study.js`, çizim `src/wheel.js`).
- **Oturumdan önce ders penceresi.** **Odak başlat → Ders penceresini seç**. Seçim Pomodoro'nun bütün turlarında geçerlidir, döngü bitince silinir.
- **Evin renkleri.** Çatı Windows'un vurgu rengini, duvarlar açık veya koyu temayı izler. **Ayarlar → Karakter → Ev, Windows'un rengine uysun** ile kapanır.

## Masaüstü 0.8.1

- **Hareketli kitaplık.** Odak oturumu başlayınca karakterin arkasında yerden bir kitaplık çıkar, onunla birlikte gezer, molada ve oturum bitince yere iner. Hemen görmek için `oku` yaz. Ayarlar → Karakter → Okurken arkasında kitaplık ile kapanır, oyun modunda çıkmaz. Eski ortam kartının yerini aldı.
- Evin içindeyken ön duvar artık tamamen kaybolur.

## Masaüstü 0.8.0

- **Masaüstü evi.** Sağ tıkta `evi çağır` yaz veya **Odam → Evi çağır** düğmesine bas. Uçak evi getirir, ev paraşütle karakterin durduğu pencerenin kenarına, orası darsa görev çubuğuna iner. Altındaki pencere kapanırsa bir alttaki zemine düşer.
- Başta yalnız cephesi görünür. `eve gir` ile veya boştayken kendiliğinden girince ön duvar saydamlaşır; Odam'daki eşyalar içeridedir. `dışarı çık` ile veya bir süre sonra kendiliğinden çıkar. Karakteri tutup evin üstüne bırakmak da içeri sokar.
- `evi kaldır` evi toplar. Evin yeri hatırlanır. Tıklamalar evin içinden arkadaki pencereye geçer.
- Tek odalı ev `src/house.js` içinde çizilir, kuralları `src/logic.js` içindedir (`houseSpot`, `houseStep`, `houseWorld`), penceresi `house_overlay` komutuyla karakterin hemen arkasında tutulur.

## Masaüstü 0.7.5

- **Sağ tık.** Kutunun altında açık uygulamalar listelenir; yazdıkça daralır, tıklayınca Tosbi üstüne çıkar. `discord üstüne` artık simge durumundaki veya diğer ekrandaki pencereyi de öne getirir. Tepside duran programın penceresi olmadığı için listede görünmez.
- **Bugün** ekranında tek **Odak başlat** düğmesi var. Ders, süre ve Pomodoro seçimi onunla açılır.
- **Odam** ve **Ayarlar** başlıklara ayrıldı. Ayarlar'daki gruplar tıklayınca açılır.

## Masaüstü 0.7.4

- **Saklanma yeniden çizildi.** Kabuk şeklini koruyup yere iner, baş sağdaki delikten girip çıkar, içerideyken yalnız gözleri parlar.
- **Yılbaşı.** 20 Aralık – 5 Ocak arasında uygulamayı açana yılbaşı şapkası verilir, boştayken kar yağar. Yılın son on saniyesi geri sayılır, gece yarısı havai fişek atılır. Hemen görmek için `havai fişek` yaz. Ayarlar → Yılbaşı süsleri ile kapanır.
- **İlk açılış** boş görev listesiyle başlar. Eski kayıtlar değişmez.

## Masaüstü 0.7.3

Tosbi’nin hareketleri düzeltildi. Yürürken ayakları kaymaz, taşınırken ve düşerken bacakları sallanır, inince esner. Saklanırken başı kabuğun arkasına girer, uyurken çenesi yerde durur. Dansı şarkının ritmini izler.

## Masaüstü 0.7.2

Tosbi dans ederken ayakları yerde kalır; yalnız gövdesi ritimle esner ve sallanır.

## Masaüstü 0.7.1

**Ayarlar → Karakter boyutu** bölümünde her karakterin görünümü ayrı seçilir. Otomatik mod 0, 10 ve 40 görevde değişir. İstediğin zaman Yavru görünümüne dönebilir veya büyüğü seçebilirsin. Kaydırıcı seçilen görünümün %60–100 ölçeğini ayarlar. XP, evrim ve kıyafetler korunur. Panel başlığı gerçek ilerlemeyi gösterir.

Tosbi seçiliyken **Odam** sekmesindeki Selam, Saklan ve Yaprak ye düğmelerini veya aynı sağ tık komutlarını kullan. Selam veya takla komutuyla arka ayaklarına kalkar, el sallar ve öne takla atıp dört ayağına iner. Boştayken de ara sıra kendiliğinden oynar.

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
4. İlk açılışta Tosbi sağ altta görünür. Karaktere tıklayarak görevleri, odayı ve ayarları aç. Sağ tıklayarak `dans`, `uç`, `ascii` veya `soldaki pencere` gibi komutlar ver.

Bilmen gerekenler:

- Windows başlangıcını Ayarlar → Windows ile başlat seçeneğinden yönetebilirsin. Önceki sürümün ayarı korunur.
- Kapatmak: karaktere tıkla → Ayarlar → "Uygulamayı kapat", ya da saatin yanındaki simge → Kapat.
- Kaldırmak: Ayarlar → Uygulamalar → "Calisma Arkadasi" → Kaldır.
- Öndeki pencerenin adına, tarayıcı sekmelerinin başlığına, klavye/fare boşta süresine ve Spotify'ın ses seviyesine bakar; buna göre tepki verir. Bunların hiçbiri internete gönderilmez, her şey bilgisayarındaki kayıtta kalır.
- **Güncelleme:** açılıştan 20 sn sonra ve 6 saatte bir GitHub'dan son sürüm bilgilerini alır. Yeni sürüm varsa panelin en üstünde "Güncelle" düğmesi çıkar; indirilen dosya imzayla doğrulanır, eskisinin yerine kurulur, ilerleme kalır. Ayarlar → "Yeni sürümleri GitHub'da denetle" ile kapatılır. 0.1.0'da bu yoktu: oradan bir kez elle indirip kurmak gerekir.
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

- `src/logic.js` temel kurallar (sabır, XP, evrim, kıyafet açma, hangi pencere oyalanma sayılır), `src/logic.test.js` testleri
- `src/app.js` ekran, panel, komutlar (`SHOW`, `DANCE`), dolaşma
- `src/study.js` oturumlar, kayıt kurtarma, raporlar, mağaza ve görünüm seçimi
- `src/turtle.js` Tosbi ve oda çizimi, `src/poses.js` hareketlerin zamanlaması
- `src/pfx/fx/clawd/` Claude’un çizimleri: ifadeler (`mood.js`), kıyafetler (`_outfits.js`), danslar (`dance.js`)
- `src-tauri/src/main.rs` masaüstü tarafı: pencere, öndeki uygulama, müzik, tepsi simgesi

Yeni sürüm yayımlamak (kullanıcı panelde Güncelle düğmesine basarak kurar): `src-tauri/tauri.conf.json` ve `src-tauri/Cargo.toml` içindeki `version`'ı artır, commit + push, sonra `.\kurulum\yayinla.ps1 "neler yeni"`. Betik kurulum dosyasını `~/.tauri/calisma-arkadasi.key` ile imzalar (şifresini sorar), `latest.json` yazar, GitHub Release açar ve buraya da kurar. Gizli anahtar depoda değil; kaybolursa güncelleme gönderilemez, yedekle. Kendi çatalında kendi anahtarını üret (`npx tauri signer generate`) ve `tauri.conf.json` → `plugins.updater` içindeki `pubkey` ile `endpoints`'i değiştir.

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
| Ekranda dolaşma, uçak, müzik, okuma döngüsü | Var (aşağıda "Geliştirme günlüğü") |
| Kitaplık | Seçenek (Ayarlar → "Okurken arkasında kitaplık", varsayılan açık): oturum sürerken arkasında yerden çıkar (`src/shelf.js`, `#shelf-art`); yüz ifadesine değil oturuma bağlıdır, havadayken yere iner |
| Telefon ekran süresi, ceza modu | Yok (dokümanda Faz 2) |

## Çalıştırma

```powershell
cd calisma-arkadasi
npm install
$env:CARGO_TARGET_DIR = "$env:TEMP\ca-target"
npx tauri dev
```

- Windows bağlayıcısı uzun proje yolunda `LNK1104` hatası verirse yukarıdaki gibi kısa bir `CARGO_TARGET_DIR` seç.
- İlk derleme ~2 dk, sonrakiler birkaç saniye. `tauri dev` açıkken `src-tauri` içindeki değişikliklerde kendini yeniden başlatır. `src/` (sayfa) değişikliğinden sonra pencereyi yenilemek için `src-tauri/src/main.rs` dosyasına dokunmak yeterli.
- Bu ayarla `npx tauri build` kurulum paketini `$env:CARGO_TARGET_DIR\release\bundle\nsis\` dizinine yazar. Windows başlangıcı uygulamada **Ayarlar → Windows ile başlat** ile yönetilir.
- **Yerel güncelleme.** `kurulum/guncelle.ps1` testleri çalıştırır, paketi derler ve `kur.ps1` ile bu bilgisayara kurar. Git kaydı ve GitHub yayını ayrı adımlardır.
- `kurulum/kur.ps1` çalışan kopyayı kapatıp kurulumu başlatır. Eski `ilerleme.json` dosyasını taşıma işlemi ile **Ayarlar → Yedekten geri yükle** farklıdır. Taşımada `take_import` dosyayı okur ve `.alindi` uzantısıyla yeniden adlandırmayı dener. `mergeProgress` aynı başlıklı görevleri eşler, eksik görevleri ekler ve sayaçları toplar. Ayarlardan geri yükleme ise mevcut kaydın yerini alır.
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

## Kurallar (`src/logic.js` ve `src/study.js`)

**Sabır puanı** (oturum başında 100, her 5 saniyede bir örnek):

| Durum | Nasıl anlaşılır | Sabıra etkisi |
|---|---|---|
| Odakta | Oyalanma listesinde olmayan pencere veya özellikle ders olarak seçilmiş bir başlık | +1 |
| Oyalanıyor | Oyalanma listesinde (YouTube, Instagram, oyun…) | −4 |
| Belirsiz | Uygulamanın kendi paneli veya pencere adı ve başlığı alınamayan örnek | 0 |
| Uyuyor | 10 dk klavye/fare hareketi yok | Odak duraklar, sabır değişmez |

Yüzler sabıra göre: 70 ve üstü okuma, 40–69 dedektif ("Hangi ders?"), 40 altı kızgın, 0 küs.

**Hangi ders?** Oturumda panelde açık pencerelerin listesi (`open_windows` komutu; tarayıcının yalnızca öndeki sekmesi görünür; sabır 70 altındaysa kendiliğinden açılır). Kutu: o pencere bu oturum ders sayılır, oturum bitince silinir (`sess.study`, `L.toggleStudy`). Hep: başlıktan kısaltılan bir kelime (örneğin Matematik) her oturumda ders sayılır (`S.always`, Ayarlar'da "Hep ders sayılanlar"). İkisi de engel listesinin önüne geçer.

**XP ve seviye.** Görevi işaretlemek 10 XP kazandırır, işareti kaldırmak 10 XP düşürür. Oturum sonunda her tam odak dakikası 1 XP kazandırır. Sabır sıfıra indiyse o oturum XP kazandırmaz. Her 200 XP bir seviye eder.

**Evrim ve görünüm.** Toplam görev işareti 0, 10 ve 40 olduğunda ilerleme evresi değişir. Otomatik modda Claude için Yavru / Claude / Usta, Tosbi için Yavru / Genç / Yetişkin görünümleri kullanılır. Sabit görünüm ve ölçek, evreyi veya kıyafet koşullarını değiştirmez.

**İfadeler** (öncelik sırasıyla: kısa tepki > uyku > oturum içi durum):

| İfade | Ne zaman |
|---|---|
| Zıplama (mutlu) | Görev tiklendi |
| Hayran (yıldız göz) | Evrim oldu ya da evrime 1 görev kaldı |
| Havalı (gözlük) | Seri rekoru kırıldı |
| Aşık | Seri 7. gününe ulaştı |
| Kahkaha | Oturum süresi doldu |
| Ağlıyor | Oturum yarıda bitirildi |
| Üzgün | Açılışta serinin bozulduğu fark edildi |
| Utangaç | Karaktere tıklandı |
| Uykulu | 10 dk hareketsizlik |
| Küs | Sabır 0 (oturum sonuna kadar küs kalır) |
| Sinirli | Sabır 1–39 |
| Dedektif ("Hangi ders?") | Sabır 40–69 |
| Sersem ("Mola ver!") | 3 saattir oturum sürüyor |
| Endişeli | Son 5 dakikada hem oturumda hem bugün hiç görev işaretlenmemişse |
| Odaklı (kitap okur) | Oturum sürüyor, her şey yolunda |
| Normal | Oturum yok |

**Kıyafetler:** Kulaklık en az 1 tam dakika odak içeren ilk oturum · Kurbağa 3 gün seri · Çilek 10 görev · Kedi bere gece oturumu (22:00–05:00) · Çiçek tacı 7 gün seri · Mantar 25 görev · Ressam beresi 10 saat odak · Parti şapkası Claude evresi · Mezuniyet kepi Usta evresi · Fenerbahçe atkısı (sarı-lacivert, baştan açık) · Atkı 5 oturum · Papyon 20 görev · Korsan şapkası 14 gün seri · Viking miğferi 20 saat odak · Taç 30 gün seri · Yılbaşı şapkası 20 Aralık – 5 Ocak arasında uygulamayı açınca. Atkı ve papyon boyna takılır (`_outfits.js`: `y` satırı ya da gövdeye göre çizen `draw`), diğerleri başa. Claude’un yüzlerinde allık yok. Tosbi’nin yanakları pembe. Dedektif şapkası kıyafet değil, dedektif ifadesinin parçası.

## Klasörler

Tek git deposu, hepsi Masaüstü'ndeki `calisma-arkadasi/` klasöründe. Uygulamanın kendisi kökte, diğerleri onun içinde alt klasör. `node_modules`, Rust `target` ve Android `build` kopyalanmadı; `npm install` ve ilk derleme onları yeniden oluşturur.

- Kök: uygulama
  - `src/app.js` ekran, panel, pencere, 5 sn'lik örnekleme
  - `src/logic.js` temel kurallar (DOM'suz, test edilebilir), `src/logic.test.js` testler
  - `src/pfx/` pixelfx çekirdeği (kütüphaneden olduğu gibi) + **Claude çizimlerinin tek yeri** `src/pfx/fx/clawd/`
  - `src-tauri/src/main.rs` pencereyi sağ alta koyar; `sample` komutu öndeki pencerenin exe adını, başlığını ve boşta süresini döner
  - Veriler WebView içindeki `localStorage` alanında `calisma-arkadasi/v1` anahtarıyla saklanır. Telefon eşitlemesi henüz yok.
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

## Geliştirme günlüğü (19 Aralık 2026)

Aşağıdaki notlar 19 Aralık’taki uygulama davranışını anlatır. Güncel iş listesi için [Yapılacaklar](#yapılacaklar) bölümüne bak.

1. **Müzik:** Spotify'ın sesi uygulama başına loopback ile (`mod tap`, main.rs; PROPVARIANT asla drop edilmez, yoksa heap bozuluyor) bas / orta / tiz olarak gelir (`music-level`). `L.beatTracker` kick ve hi-hat'i yakalar. `L.styleTracker` türü bas payıyla değil **davul vuruşunun keskinliğiyle** ayırır (bas yükselişleri / bas seviyesi: davullu 0.12–0.17, davulsuz piyano/yaylı/film müziği 0.06–0.09; tizlerin keskinliği trap'in hi-hat'i 0.38, rock gitarının hışırtısı 0.04; ücretsiz parçalarla ölçüldü): chill / rock / rap / edm / pop. Şarkının adı sesi yener (`L.nameStyle`): efkar (hasret, ayrılık, sensiz… ya da Müslüm Gürses, Ferdi Tayfur…), halay (oyun havası, roman, çiftetelli…), hacker (Mr. Robot, Mac Quayle, synthwave…), sax (sax, saksafon, jazz, caz, Careless Whisper, Kenny G…; üç banttan saksafon sesle ayırt edilemiyor, sesle değil adla). horon (horon, kemençe, Karadeniz, hamsi, Kazım Koyuncu…), kovboy (country, cowboy, Old Town Road, Cotton Eye Joe…), robot (robot, Daft Punk, Kraftwerk…; "Mr. Robot" hacker'da kalır). Komutla da seçilir, o şarkı boyunca: "efkar", "halay", "hacker", "saksafon", "kulüp", "rap", "rock", "pop", "sakin", "robot", "kovboy", "horon", "otomatik" (`DANCE`, app.js; müzik yoksa 6 sn gösterir). dance.js: efkar'da havada çakmak ve gözyaşı, halay'da omuz titretme ve kırmızı mendil, hacker'da kapüşon, laptop ve yeşil kod yağmuru, kulüpte disko topu ve ışıklar, rap'te kep, gözlük ve altın zincir, rock'ta \m/, sax'ta yanında tuttuğu altın saksafon. robot'ta çeyrek saniyede bir kesik hareket ve vuruşta yanan anten, kovboy'da kovboy şapkası, topuk vuruşu ve başının üstünde dönen kement, horon'da baştan aşağı titreme ve her vuruşta üstünden atlayan hamsi. Eldeki eşyalar (çakmak, mendil) yumruğun içinden çıkar (el, eşyanın üstüne yeniden çizilir). `muzik-log.ps1` her 5 sn'nin ölçümlerini (`f`: bas keskinliği, tiz keskinliği, saniyede vuruş) gösterir. Çalışırken müzik: vuruşta 1 px zıplama, 4 vuruşta bir nota (okumayı bırakmaz).
2. **Dolaşma:** görev çubuğunda, pencere kenarlarında ve **pencerelerin içindeki belirgin yatay çizgilerde** (araç çubuğu altı, bant/banner altı; `ledges` main.rs → `ledges.rs`: 2 sn'de bir ekranın resmi, satır satır parlaklık sıçraması ≥ 16, pencere genişliğinin ~üçte biri uzunluk, yazı satırları kısa kaldığı için sayılmaz, Claude'un kendi penceresi çizgiyi bölmez; Linux'ta X11'de, Wayland'da yok) yürür, düşer, tutulunca ayakları sallanır, sallanınca "Başım döndü!" (`surfaces`, `mouse_down`, `L.floorsOf/walkStep/shakeMeter`, walk.js). Ekran dışına atılırsa ekrandan tamamen çıkana kadar düşer, 4 sn sonra uçakla döner ve kızgın "Beni attın!" der.
3. **Görünüm (Gemini incelemesi + kullanıcının uçak klibi):** uçak klibe göre (krem gövde, perçinli burun, mercan pervane, alt kanat, hız çizgileri, deri başlık + başın üstünde iki açık gri gözlük; `walk.js` SEAT evreye göre oturuş). Kızgın kaşlar koyu kırmızı, gözden 1 px ayrı (`_body.js`). Okuma 12 sn döngü (`mood.js` focus): kitap önde açık, göz bebekleri açık renk camda satır boyunca kayar, sayfa çevrilir, kapanıp yana alınır, dinlenmede gerinme ^ ^ ve yukarı bakıp dalma. mood.js süresi 12 sn, diğer ruh hâlleri 2 sn'de döner (MOOD_S).
4. **Oturum kuralı değişti:** oturum açıkken engel listesinde olmayan her pencere ders sayılır; fare dursa da (okurken). "Odak sayılanlar" listesi, AFK cezası, pdf / ders kodu tahmini kaldırıldı.
5. **Hangi ders?** (dedektif, sabır 40–69): panelde açık pencereler; kutu = bu oturum ders (`sess.study`), Hep = başlıktan kısaltılan kelime her zaman ders (`S.always`, Ayarlar'da). İkisi engel listesini geçer.
6. **Küçükler:** endişeli baloncuk "Bir görev işaretle!" (eskiden yanlışlıkla "Hiç görev yok…"), bugün işaretlenen görev varsa hiç çıkmaz. Uçakta baloncuk gözlüğün üstünde.

## Yapılacaklar

21 Aralık 2026 · Masaüstü 0.7.1 kaynaklarıyla karşılaştırıldı. Altı iş öncelik sırasına göre numaralandırıldı. İşaretli maddeler kodda mevcut. Kurulum ve yayımlama ayrıca doğrulanır.

### Uygulama sırası

#### 1. İlk açılıştaki kişisel varsayılanlar

- [x] **İlk açılış kişisel verilerden arındırıldı.** Yeni kullanıcı boş görev listesiyle başlar, eski kayıtta görevler, işaretler ve XP korunur.

#### 2. Bugün ekranı ve odak başlatma

- [x] **Bugün ekranını sadeleştir.** Hedef çubuğunun altında tek bir **Odak başlat** düğmesi olsun. Görev seçimi, özel süre, 25 dk / 1 sa / 3 sa ve Pomodoro seçeneklerini açılan pencereye taşı. Pencereyi kapatmak oturum başlatmasın. Başladıktan sonra kalan süre, Duraklat ve Bitir kolayca erişilebilir kalsın.

#### 3. Oturum öncesi ders seçimi

- [x] **Oturumdan önce ders penceresi seçtir.** (0.9.0) Aynı pencerede `open_windows` ile açık pencereleri listele. Seçilen başlıkları oturum başlarken `sess.study` alanına aktar. Tarayıcıda yalnızca öndeki sekmenin başlığı görünür. Seçim yapılmadan da başlanabilsin. Oturum içindeki **Hangi ders?**, kalıcı **Hep** seçimi ve tepsiden hızlı başlatma çalışmaya devam etsin.
  - **Pomodoro için öneri.** Aynı döngünün molalarından sonra ders seçimlerini koru, döngü bitince temizle. Şu an `src/study.js` içindeki `close()` yeni turu boş ders listesiyle başlatıyor. Engelli bir video sitesinde ders seçip ikinci turda sınıflandırmayı kontrol et.

#### 4. Seviye ödülü ve çark

- [x] **Seviye ödülü ve çark.** (0.9.0) İlk fikir, seviye atlayınca büyüme veya çark arasında seçim sunmak. Her 200 XP bir seviye kazandırıyor. Görev işaretini kaldırmak XP’yi azaltabildiğinden aynı eşik birden çok kez geçilebilir. Evrim ise 10 ve 40 görevde gerçekleşiyor. Ayarlardan her görünüm zaten seçilebiliyor.
  - **Öneri.** XP seviyesi ilk kez yükseldiğinde çark hakkı ver. Görev eşiğinde yeni evreyi göster, sabit görünümü değiştirme. Büyüme ve çark arasında seçim korunacaksa son evrede büyümenin ne kazandıracağını önce belirle.
  - Aynı görevin işaretini kaldırıp yeniden eklemek veya uygulamayı yeniden açmak aynı seviye için ikinci ödül vermesin. Tek seferde birkaç seviye geçilirse kazanılan haklar kaybolmasın.
  - Ödül havuzunda yeni aksesuar, ASCII baskınında kullanılabilen silah ve oda eşyası olsun. Sahip olunanları tekrar verme. Havuz tükenirse ne verileceğini belirle.
  - **Altın hesabı.** `balance()` sahip olunan her eşyanın fiyatını toplam odak dakikalarından düşüyor. Hediye ile satın almayı ayrı kaydet. Ücretsiz eşya kazanıldığında ve yedekten dönüldüğünde bakiye değişmesin.

#### 5. Masaüstü evi

- [x] **Odayı masaüstüne taşı.** Tek odalı ev 0.8.0 ile geldi.
  - Önce **Odasını aç** düğmesi veya komutuyla uçağın evi bırakmasını, evin görev çubuğuna ya da pencere kenarına inmesini ve tekrar kapatılabilmesini sağla. Altındaki pencere kapanırsa ev görünür alanda kalsın.
  - Dışarıdayken cephe görünsün. Karakter komutla veya kendiliğinden girince cephe saydamlaşsın, çıkınca geri gelsin. Claude ve Tosbi aynı eşya kaydını kullansın.
- [x] **Evin renkleri.** (0.9.0) Duvar ve çatı renklerini açık/koyu temaya veya duvar kâğıdına uyarla. Şu an yalnız gece ve gündüz değişiyor.

#### 6. Hareketli kitaplık

- [x] **Okuma kartını hareketli kitaplıkla değiştir.** Mevcut ortam kartı isteğe bağlı. Mağazada ayrıca satın alınabilen bir kitaplık var. Okuma sırasında beliren dekorun ücretli oda eşyasından bağımsız olması öneriliyor.
  - Okuma başlarken kitaplık yukarıdan insin veya yerden yükselsin. Karakter hareket ederse onu izlesin. Mola ve okuma bitişinde geri çekilsin. Kısa bir yüz ifadesinde tekrar tekrar açılıp kapanmasın.
  - Yeni çizim hazır olduğunda eski kart seçeneğini kaldır. Önceden kartı kapatmış kullanıcılar ve oyun modu için dekorun nasıl kapatılacağını belirle.

### Sürüm ve kullanım kontrolleri

- [x] **Temiz kopyadan derle.** `src/turtle.js` dosyasının içe aktardığı `src/poses.js` dosyasının da Git’e eklendiğini kontrol et. `npm test` ve `cargo test --manifest-path src-tauri/Cargo.toml` çalıştır. Yerel kurulum paketi oluşturmak tek başına GitHub sürümü yayımlamaz.
- [ ] **Gerçek masaüstünde dene.** Ders penceresi seçimi, **Hep** kaydı, sürükleme, sallama ve aşağı atınca uçakla dönüşü dene. İki karakteri de küçük ve büyük görünümde kontrol et. Tosbi selam verirken eli ile ayağı ayrı görünmeli, takla sırasında kabuk panelin altında kalmamalı.
- [ ] **Bir haftalık kullanımda süreleri karşılaştır.** En az bir uzun oturumu ve tam bir Pomodoro döngüsünü bitir. Duraklama, uyku ve yeniden açma sonrasında odak süresini, sabrı ve XP’yi kontrol et. Görev XP’sini oturum özetinden ayrı değerlendir. Sonuçlara göre eşikleri ve ödül hızını gözden geçir.

### Ertelenenler

- **Android ve widget** şimdilik kapsam dışında. Masaüstüyle eşitleme, telefon ekran süresi sinyali ve varsayılanı kapalı ceza modu sonraya bırakıldı. Eşitleme altyapısı seçilmedi.
- **Kafe ve Ege kahvesi** sahnelerinin hangi durumlarda kullanılacağı açık.

### Tamamlananlar

- [x] Pencere ve sekme komutları, yön seçimi, pencere üstüne iniş ve kendiliğinden uçak turu.
- [x] ASCII baskını, sürükleyerek kurtarma ve tekmeyle savunma. Çarktan kazanılacak silah bu sürümde yok.
- [x] Sistem tepsisi, son konumu hatırlama, oturum özeti, masa eşyaları ve kızgınlık efektleri.
- [x] Göreve bağlı odak, özel süre, Pomodoro, duraklatma, raporlar, oda önizlemesi, mağaza ve yerel yedekten geri yükleme.
- [x] Claude ve Tosbi için bağımsız görünüm ve %60–100 ölçek ayarı. Sabit görünüm seçiliyken görevler evrim ilerlemesine sayılmaya devam ediyor.
- [x] Tosbi’nin yavru, genç ve yetişkin çizimleri, iki ayakta selam ve taklalı iniş, kabuğa saklanma ve yaprak yeme.

<details>
<summary>Tamamlanan masaüstü özelliklerinin teknik notları</summary>

1. **Komutla pencereye yürüme** (model yok, basit kurallar; Haiku kullanılmayacak). 1. adım yapıldı: paneldeki "Nereye?" kutusu → `L.findWindow` açık pencerelerin ve tarayıcı sekmelerinin (`open_tabs`, UI Automation; Opera'da denendi) başlık/program kelimeleriyle eşler (Türkçe ekler, kısaltma, aksan önemsiz; eşitlikte üstteki) → `focus_window` / `focus_tab` (main.rs) pencereyi ya da sekmeyi öne getirir → Claude kendi zemininde pencerenin ortasının altına koşar (`walkStep` `goal`), varınca zıplar "Geldik!". 2. adım da yapıldı (`L.goTarget`): "soldaki / sağdaki / üstteki / alttaki (X)" (ya da "sola", "üste", "yukarı", "aşağı"…) o yöndeki en yakın pencereyi seçer; yukarı yön her zaman üstüne çıkmak demek (merkezlere göre, yalnız onun ekranındakiler, küçültülmüşler hariç; `open_windows` artık çerçeveyi de döner). "X'in üstüne çık" (tek başına "üstüne çık": en yakını) pencereyi öne getirip uçakla üst kenarına iner (`L.takeOff` `to`). Kutusuz: Claude'a **sağ tıkla**, başının üstünde küçük kutu açılır, Enter gönderir, Esc kapatır. Panel kutusuyla aynı komutlar (`command`, app.js). Tek kelimelik yüz komutları o yüzü 6 sn gösterir: dedektif, kızgın, küs, mutlu, uykulu, aşık, havalı, ağla, üzgün, endişeli, sersem, oku, dans, şaşkın, utangaç, kahkaha, hayran (`SHOW`, app.js).
2. **ASCII yaratıklar** (2. sürüm yapıldı): boştayken ~15 dk'da bir ya da "ascii" komutuyla ekranın uzak kenarında harflerden bir portal açılır, 2-3 yaratık (5 tür: `{@_@}` `[>_<]` `<°o°>` `(¬_¬)` `|•_•|`) yürüyüp Claude'u yakalar ve portala çekiştirerek (250 ms çek / 250 ms dur) sürükler (`L.raidStart/raidStep`). Kurtarmanın iki yolu: fareyle tutmak ya da **Claude'a tıklayıp tekme atmak** (`L.raidKick`): yetişen yaratıklar geri uçar, 0.4 sn `x_x` sersem durur, geri yürür; 3. tekmede `O_O` panikle farklı hızlarda kaçarlar ("Kaçtılar!"). Uzaktayken tıklamak ıska ("Gelin bakalım!"). Baskın sürerken tıklama paneli açmaz. Portala girerse içeride 3 sn harf bulutundan kavga (POW!/BAM!, fırlayan `x_x`), sonra uçakla döner ("ASCII evreninden kaçtım!"). Portal 0.3 sn'de açılıp kapanır. Ayrı, görünmez, tıklama geçiren tam ekran pencerede çizilir (`ascii.html/js`, main.rs `ascii_overlay`). Gemini Neon 3 turda izleyip eleştirdi.
3. **Kendiliğinden uçak turu** (yapıldı): boştayken ~5 dk'da bir ya da "uç" komutuyla kalkar, bir pencerenin üstüne iner (`L.takeOff`).
4. **Tepsi, konum, özet** (yapıldı): saatin yanında simge (Gizle / göster, 25 dk odak, 1 sa odak, Kapat; main.rs `tray`, sayfaya "tray" olayı). Açılışta son durduğu yere döner (`calisma-arkadasi/yer`, 5 sn'de bir, ekran dışındaysa kullanılmaz). Oturum bitince başının üstünde "45 dk odak · +45 XP".
5. **Masa eşyaları + keskin kızgın efektler** (yapıldı, Nano Banana taslaklarından, Gemini Neon onaylı): okurken gece 22:00–05:00 solda açılı lamba ve dama desenli amber ışık, oturum 45 dk'yı geçince dumanı tüten kupa, müzik çalarken vuruşta titreyen ahşap hoparlör (`mood.js` `desk`, `app.js` `night/long/music`). Kızgın yüzde bulanık parıltı ve yumuşak buhar kalktı: sert piksel bulutçuklar, öfke işareti yukarı-sağda (`angry.js`).

</details>

## Geliştirme ortamı notları

- Claude masaüstü uygulamasının terminalinden başlatılan süreçler sanal %LOCALAPPDATA% görür; kurulu sürüme dokunan her şey gerçek PowerShell'den (`kurulum/*.ps1`, run_in_terminal) çalışmalı.
- `kurulum/veri-bak.ps1`: kurulu uygulamanın kaydındaki XP, sabır ve listeleri gösterir. `kurulum/pencereler.ps1`: açık pencere başlıkları.
- Derleme: `CARGO_TARGET_DIR` geçici klasörde, `npx tauri build`, kurulum dosyası `kurulum/`'a kopyalanır, `kur.ps1` ile kurulur.

## Lisans

Kod MIT lisanslı (`LICENSE`). `src/pfx/` ve `pixelfx/` [pixelfx](https://github.com/patch-gg/pixelfx)'ten kopyalandı; lisans ve atıflar `src/pfx/LICENSE` ve `src/pfx/NOTICE.md` içinde. pixelfx galerisinin Patch Pixel yazı tipi MIT değil, bu depoda yok.

Resmî olmayan bir hayran projesidir. Claude ve Clawd karakteri Anthropic'e aittir; bu proje Anthropic ile bağlantılı değildir ve MIT lisansı karakterin kendisini kapsamaz.
