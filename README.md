# BİLSEM Atölyesi (1., 2. ve 3. Sınıf)

1., 2. ve 3. sınıf öğrencileri için **Genel Zihinsel Yetenek** alanlarında sıfırdan özgün görsel SVG sorular üreten interaktif BİLSEM hazırlık platformu.

## Özellikler
- **5 Ana Kategori × 23 Prosedürel Soru Üretici**:
  - **Örüntü ve Matris**: Şekil/nokta örüntüleri, dönen şekiller, 3×3 matrisler, dönen köşe renkleri, desen analojileri
  - **Döndürme, Ayna ve Küp**: Asimetrik döndürme, ayna/su yansıması, Türkçe kelime yansıması, küp açınımı, 3B küp döndürme, kağıt katlama-kesme, üst üste katman sırası
  - **Sayısal Akıl Yürütme**: Sayı/altıgen örüntüleri, meyve denklemleri, denge terazisi, 3×3 sudoku, sayı tabloları, analog saat okuma, 3B küp sayma, sözel problemler
  - **Sözel Akıl ve Şifreleme**: Harf-rakam ve şekil-hece şifreleri, kavram analojileri, görsel/sözel sınıflandırma, sıralama mantığı
  - **Dikkat, Algı ve Mekanik**: Stroop renk-kelime testi, şekil sayma, dizi eşleştirme, eksik parça tamamlama, dişli çarklar, sütun perspektifi
- **Çalışma Modları**: 20 Soruluk Deneme Sınavı, 5 Soruluk Günlük Isınma, Kategori Atölyesi ve A4 Yazdırılabilir Çalışma Kağıdı (cevap anahtarlı)
- **Çocuk Dostu Deneyim**: Türkçe sesli okuma (`tr-TR`), ipucu, adım adım çözüm, veli notu ve tarayıcı içi çalışma takip çizelgesi

## Yerel Çalıştırma

```bash
npm install
npm run dev
```

## Üretim Derlemesi ve GitHub Pages

```bash
npm run build
```

`vite.config.ts` içinde `base: './'` tanımlıdır; `dist/` klasörünü doğrudan GitHub Pages, Netlify veya Vercel üzerinde yayınlayabilirsiniz.
