# OrderPorts Geçiş Takibi

OrderPorts mağaza, admin ve rapor sayfalarının geçiş durumunu takip eden bağımsız HTML/CSS/JavaScript sayfası.

## Kullanım

`index.html` dosyasını tarayıcıda açın. Kurulum veya derleme gerekmez.

- Mağaza, admin ve rapor sekmeleri arasında geçiş yapın.
- Sayfa adına, geçiş durumuna veya ERP bağlantısına göre filtreleyin.
- Geçiş ve ERP rozetlerine tıklayarak durumları değiştirin.

Değişiklikler yalnızca kullanılan tarayıcının localStorage alanında saklanır; diğer kullanıcılarla paylaşılmaz ve `data.js` dosyasına yazılmaz. Herkes için başlangıç verisini değiştirmek için `data.js` dosyasını düzenleyin. Kaynak envanteri değiştiğinde tarayıcıdaki eski kayıtlar yerine yeni envanter yüklenir.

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
- `app.js`: filtreler, durum güncelleme ve tarayıcı kaydı
- `data.js`: başlangıç envanteri
- `assets/`: OrderPorts görselleri ve yerel fontlar

Font lisansı: `assets/font-LICENSE.txt`. OrderPorts görselleri projeye aittir.
