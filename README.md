# OrderPorts Geçiş Takibi

OrderPorts mağaza, admin ve rapor sayfalarının geçiş durumunu takip eden bağımsız HTML/CSS/JavaScript sayfası.

## Kullanım

`index.html` dosyasını tarayıcıda açın. Kurulum veya derleme gerekmez.

- Mağaza, admin ve rapor sekmeleri arasında geçiş yapın.
- Sayfa adına, geçiş durumuna veya ERP bağlantısına göre filtreleyin.
- Geçiş ve ERP rozetlerine tıklayarak durumları değiştirin.

Değişiklikler GitHub API üzerinden doğrudan depodaki data.js dosyasına commit olarak kaydedilir. Veritabanı veya sunucu kurulumu gerekmez. localStorage artık veri kaynağı değildir.

## Kalıcı kayıt kurulumu

1. Bu klasördeki dosyaları GitHub deponuza yükleyin (github.js dahil).
2. GitHub Settings → Developer settings → Personal access tokens → Fine-grained tokens bölümünde yalnızca bu depoya erişen bir token oluşturun. Repository permissions altında Contents: Read and write seçin.
3. Sayfadaki **GitHub bağlantısı** düğmesinden kullanıcı/depo, yayınlanan dal (genellikle main), data.js dosyasının depodaki yolu ve token bilgilerini girin.
4. **Bağlan ve verileri yükle** düğmesine basın. Bundan sonra her durum değişikliği otomatik kaydedilir; başarılı commit olmadan durum değiştirilmez.

Token yalnızca açık sayfanın belleğinde tutulur; kaynak dosyalara veya tarayıcı depolamasına yazılmaz. Sayfa yenilenince düzenlemek için yeniden bağlanmanız gerekir. Okuyucuların token girmesi gerekmez; yayınlanan data.js verisini görürler. GitHub Pages yayınının yeni commit’i göstermesi biraz sürebilir. Pages ayarlarında dosyanın güncellendiği dalın yayınlandığından emin olun. Korunan dal doğrudan commit kabul etmiyorsa kayıt başarısız olur.

Kaydetmeden önce dosyanın en güncel hali alınır, sadece seçilen alan değiştirilir. Çakışmalarda güncel dosya yeniden okunarak kayıt tekrar denenir. Bağlantı hatasında kaydedilmemiş değişiklik başarılı gösterilmez.

Eski tarayıcı kayıtları otomatik olarak GitHub’a aktarılmaz. Daha önce yalnızca tarayıcıda yaptığınız değişiklikleri bağlantıyı kurduktan sonra tekrar işaretleyin.

## Veri yapısı

`data.js` içindeki her kaydın alanları:

| Alan | Değer |
| --- | --- |
| `name` | Sayfa adı |
| `category` | `store`, `admin` veya `report` |
| `origin` | Raporun kaynağı: `store` veya `admin` |
| `migrated` | `true`: yapıldı, `false`: yapılmadı |
| `erpConnected` | `true`: var, `false`: yok, `null`: belirtilmedi |

Rapor geçişleri Faz 2 kapsamında Metabase ile yapılacaktır. Raporlar genel geçiş oranına dahil edilmez.

## Dosyalar

- `index.html`: sayfa yapısı
- `styles.css`: tasarım
- `app.js`: filtreler ve durum güncelleme
- `github.js`: GitHub üzerinden kalıcı kayıt
- `data.js`: ortak sayfa envanteri
- `assets/`: OrderPorts görselleri ve yerel fontlar

Font lisansı: `assets/font-LICENSE.txt`. OrderPorts görselleri projeye aittir.
