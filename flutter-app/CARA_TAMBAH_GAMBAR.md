# 📸 Cara Menambahkan Gambar Anjing & Kucing

## 🎯 Tujuan
Menambahkan gambar anjing dan kucing yang sesuai dengan desain referensi ke aplikasi Flutter.

---

## 📁 Lokasi File

Gambar harus ditempatkan di:
```
flutter-app/assets/images/login_pet.png
```

---

## 🔧 Langkah-Langkah

### Opsi 1: Menggunakan Gambar dari Folder Desain

Jika Anda memiliki gambar dari folder desain:

```bash
# Dari root project PETSHOP
cp "APK PETSHOP/aset login .png" flutter-app/assets/images/login_pet.png
```

### Opsi 2: Menggunakan Gambar Custom

1. **Siapkan gambar** dengan spesifikasi:
   - Format: PNG (dengan transparansi)
   - Ukuran: 280x200 pixels (atau proporsi serupa)
   - Konten: Anjing golden retriever dan kucing abu-abu
   - Background: Transparan atau putih

2. **Copy ke folder assets**:
   ```bash
   cp /path/to/your/image.png flutter-app/assets/images/login_pet.png
   ```

3. **Jalankan flutter**:
   ```bash
   cd flutter-app
   flutter pub get
   flutter run
   ```

---

## 🎨 Spesifikasi Gambar yang Ideal

### Ukuran & Format
- **Width**: 280-320 pixels
- **Height**: 180-220 pixels
- **Format**: PNG (recommended) atau JPG
- **Background**: Transparan (PNG) atau putih

### Konten
- **Anjing**: Golden retriever atau labrador (warna coklat/golden)
- **Kucing**: Kucing abu-abu atau putih
- **Posisi**: Anjing di kiri, kucing di kanan
- **Style**: Ilustrasi kartun atau foto dengan background bersih

### Kualitas
- **Resolution**: 2x atau 3x untuk retina display
- **File Size**: < 500KB (untuk performa optimal)
- **Compression**: Optimized untuk mobile

---

## 🔍 Alternatif Jika Tidak Ada Gambar

Aplikasi sudah memiliki **placeholder** yang akan muncul jika gambar tidak ditemukan:

```dart
// Placeholder otomatis muncul dengan:
- 2 ikon paw (ungu dan ungu muda)
- Text "Dog & Cat"
- Background putih dengan opacity
```

Jadi aplikasi **tetap bisa berjalan** tanpa gambar, tapi akan lebih baik dengan gambar asli.

---

## 📦 Struktur Folder Assets

```
flutter-app/
└── assets/
    ├── images/
    │   ├── login_pet.png          ← Gambar anjing & kucing (REQUIRED)
    │   ├── logo.png               ← Logo app (optional)
    │   └── paw_pattern.png        ← Pattern dekoratif (optional)
    ├── icons/
    │   └── (icon files)
    ├── svg/
    │   ├── google.svg             ← Icon Google (optional)
    │   ├── facebook.svg           ← Icon Facebook (optional)
    │   └── apple.svg              ← Icon Apple (optional)
    └── fonts/
        └── (font files - using Google Fonts instead)
```

---

## 🎯 Cara Mendapatkan Gambar Serupa

### Opsi 1: Dari Desain Asli
Gunakan gambar dari folder `APK PETSHOP/aset login .png`

### Opsi 2: Stock Images
Cari di situs stock image gratis:
- [Unsplash](https://unsplash.com/s/photos/dog-cat)
- [Pexels](https://www.pexels.com/search/dog%20and%20cat/)
- [Pixabay](https://pixabay.com/images/search/dog%20cat/)

### Opsi 3: Ilustrasi
Cari ilustrasi di:
- [Freepik](https://www.freepik.com/search?format=search&query=dog%20cat%20illustration)
- [Flaticon](https://www.flaticon.com/)
- [unDraw](https://undraw.co/)

### Opsi 4: Generate dengan AI
Gunakan AI image generator:
- DALL-E
- Midjourney
- Stable Diffusion

**Prompt suggestion**:
```
"Cute cartoon illustration of a golden retriever dog and gray cat 
sitting together, friendly and happy, white background, 
pet shop style, modern flat design"
```

---

## 🔄 Setelah Menambahkan Gambar

1. **Restart aplikasi**:
   ```bash
   # Stop app (press 'q' in terminal)
   # Then run again
   flutter run
   ```

2. **Hot reload** (jika app sudah running):
   ```bash
   # Press 'R' in terminal untuk hot restart
   ```

3. **Verify**:
   - Gambar anjing dan kucing muncul di halaman login
   - Tidak ada error di console
   - Gambar terlihat jelas dan tidak pixelated

---

## ⚠️ Troubleshooting

### Gambar Tidak Muncul

**Problem**: Gambar tidak tampil setelah ditambahkan

**Solution**:
```bash
# 1. Pastikan path benar
ls -la flutter-app/assets/images/login_pet.png

# 2. Clean dan rebuild
cd flutter-app
flutter clean
flutter pub get
flutter run
```

### Gambar Terlalu Besar/Kecil

**Problem**: Ukuran gambar tidak sesuai

**Solution**: Edit di `login_page.dart`
```dart
Image.asset(
  AssetConstants.loginPet,
  width: 280.w,  // Sesuaikan width
  height: 200.h, // Sesuaikan height
  fit: BoxFit.contain,
)
```

### Gambar Blur/Pixelated

**Problem**: Gambar terlihat tidak tajam

**Solution**:
- Gunakan gambar dengan resolusi lebih tinggi (2x atau 3x)
- Atau tambahkan multiple resolutions:
  ```
  assets/images/login_pet.png      (1x)
  assets/images/2.0x/login_pet.png (2x)
  assets/images/3.0x/login_pet.png (3x)
  ```

---

## ✅ Checklist

Sebelum menjalankan app, pastikan:

- [ ] File `login_pet.png` ada di `flutter-app/assets/images/`
- [ ] File size < 500KB
- [ ] Format PNG atau JPG
- [ ] Ukuran sekitar 280x200 pixels
- [ ] Gambar terlihat jelas (tidak blur)
- [ ] Sudah run `flutter pub get`
- [ ] Sudah restart aplikasi

---

## 📞 Bantuan

Jika masih ada masalah:

1. Check console untuk error messages
2. Verify path di `AssetConstants.loginPet`
3. Pastikan `pubspec.yaml` sudah include `assets/images/`
4. Try `flutter clean` dan rebuild

---

**Status**: 📸 Siap untuk menambahkan gambar!

**File Required**: `flutter-app/assets/images/login_pet.png`

**Recommended Size**: 280x200 pixels, PNG format
