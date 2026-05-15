# 🔧 Troubleshooting: Page Not Found

## ❌ Problem
Ketika klik kategori, muncul error "Page not found"

## ✅ Solusi

### 1. **Hot Restart (PALING PENTING!)**
Perubahan routing **TIDAK BISA** dengan hot reload biasa. Kamu harus:

**Option A: Hot Restart**
```bash
# Di terminal tempat flutter run, tekan:
R  # (huruf R besar untuk restart)
```

**Option B: Stop & Run Ulang**
```bash
# Stop aplikasi (Ctrl+C atau Command+C)
# Lalu run ulang:
flutter run
```

### 2. **Verifikasi Route Sudah Terdaftar**
Cek file `lib/core/router/app_router.dart` - pastikan ada:
```dart
GoRoute(
  path: RouteNames.categoryDetail,  // '/kategori/:categoryId'
  name: RouteNames.categoryDetail,
  pageBuilder: (context, state) {
    final categoryId = state.pathParameters['categoryId'] ?? '';
    final categoryName = state.uri.queryParameters['name'] ?? 'Kategori';
    final categoryType = state.uri.queryParameters['type'] ?? 'product';
    
    return _buildPageWithTransition(
      context: context,
      state: state,
      child: CategoryDetailPage(
        categoryId: categoryId,
        categoryName: categoryName,
        categoryType: categoryType,
      ),
      slideFromRight: true,
    );
  },
),
```

### 3. **Verifikasi Import**
Pastikan di `app_router.dart` ada import:
```dart
import 'package:pawcare/features/kategori/presentation/pages/category_detail_page.dart';
```

### 4. **Verifikasi Navigasi**
Di `kategori_page.dart`, pastikan navigasi menggunakan format yang benar:
```dart
// Untuk produk
context.push(
  '/kategori/${item.id}?name=${Uri.encodeComponent(item.name)}&type=product',
);

// Untuk layanan
context.push(
  '/kategori/${item.id}?name=${Uri.encodeComponent(item.name)}&type=service',
);
```

### 5. **Debug Mode**
Jika masih error, aktifkan debug log di router:
```dart
AppRouter() {
  router = GoRouter(
    initialLocation: RouteNames.login,
    debugLogDiagnostics: true,  // ✅ Pastikan ini true
    routes: [
      // ...
    ],
  );
}
```

Lalu lihat log di console untuk melihat route apa yang dicoba diakses.

## 🎯 Langkah-langkah Lengkap

1. **Stop aplikasi** yang sedang running (Ctrl+C / Command+C)
2. **Clean build** (optional tapi recommended):
   ```bash
   flutter clean
   flutter pub get
   ```
3. **Run ulang**:
   ```bash
   flutter run
   ```
4. **Test navigasi**:
   - Buka halaman Kategori
   - Klik salah satu kategori produk atau layanan
   - Seharusnya membuka halaman Category Detail

## 🐛 Jika Masih Error

### Cek Console Log
Lihat error message lengkapnya di console. Biasanya akan ada info seperti:
```
Page not found: /kategori/cat_001?name=Makanan&type=product
```

### Cek Path Parameter
Pastikan format path sesuai:
- ✅ Benar: `/kategori/cat_001?name=Makanan&type=product`
- ❌ Salah: `/category/cat_001` (typo di path)
- ❌ Salah: `/kategori/` (tanpa categoryId)

### Cek GoRouter Version
Pastikan menggunakan go_router yang compatible:
```yaml
dependencies:
  go_router: ^12.1.3  # atau versi yang lebih baru
```

## 📝 Checklist

Sebelum test, pastikan:
- [ ] File `category_detail_page.dart` sudah ada
- [ ] Route sudah ditambahkan di `app_router.dart`
- [ ] Import `category_detail_page.dart` sudah ada di `app_router.dart`
- [ ] Route name sudah ditambahkan di `route_names.dart`
- [ ] Navigasi di `kategori_page.dart` sudah diupdate
- [ ] Sudah **HOT RESTART** atau **RUN ULANG** aplikasi

## ✅ Expected Result

Setelah hot restart, ketika klik kategori:
1. Halaman akan slide dari kanan
2. Muncul Category Detail Page dengan:
   - Header dengan nama kategori
   - Search box
   - Filter chips
   - Grid produk (untuk kategori produk)
   - List layanan (untuk kategori layanan)
3. Bisa klik tombol add to cart / booking
4. Animasi fly to cart berfungsi
5. Cart count bertambah

## 🎉 Selesai!
Jika sudah hot restart dan masih error, screenshot error messagenya dan kita debug lebih lanjut!
