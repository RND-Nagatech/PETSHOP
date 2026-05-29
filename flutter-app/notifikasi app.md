# Dokumentasi Notifikasi — PawCare (Flutter)

Dokumentasi ini menjelaskan status integrasi push notification (FCM) pada aplikasi mobile, lokasi file yang diubah/ditambahkan, cara menjalankan dan menguji, serta langkah lanjutan.

## Ringkasan status (sudah diterapkan)
- Firebase core dan messaging ditambahkan: `firebase_core`, `firebase_messaging`.
- Local notification untuk menampilkan notifikasi saat app foreground: `flutter_local_notifications`.
- `google-services.json` sudah ditempatkan di `android/app/google-services.json`.
- Gradle: Google Services classpath ditambahkan dan plugin `com.google.gms.google-services` di-apply.
- Android Manifest: menambahkan permission `POST_NOTIFICATIONS` (Android 13+).
- Inisialisasi Firebase di `lib/main.dart` + background message handler.
- `PushService` dibuat di `lib/core/services/push_service.dart` untuk:
  - Inisialisasi FCM
  - Menangani `onMessage`, `onMessageOpenedApp`, dan `getInitialMessage`
  - Menampilkan local notification di foreground
  - Mendapatkan token FCM

## File yang diubah / ditambahkan
- `pubspec.yaml` — ditambahkan `firebase_core`, `firebase_messaging`, `flutter_local_notifications`.
- `android/build.gradle.kts` — menambahkan Google Services classpath.
- `android/app/build.gradle.kts` — apply plugin `com.google.gms.google-services`.
- `android/app/google-services.json` — file konfigurasi Firebase (sudah ditempatkan).
- `android/app/src/main/AndroidManifest.xml` — menambahkan permission `POST_NOTIFICATIONS`.
- `lib/main.dart` — inisialisasi Firebase, registrasi handler background, log token, dan inisialisasi `PushService`.
- `lib/core/services/push_service.dart` — wrapper FCM + local notifications.

> File path ada di folder `flutter-app` pada workspace.

## Cara menjalankan lokal (quick start)
1. Pastikan perangkat/emulator terhubung.
2. Dari folder `flutter-app` jalankan:

```bash
flutter pub get
flutter clean
flutter run
```

3. Perhatikan output log — app akan mencetak FCM token ke console saat startup. Catat token tersebut untuk pengujian.

## Cara menguji (manual)
- Cara cepat: di Firebase Console → Cloud Messaging → Compose message → pilih target `Single device` lalu tempel token yang dicetak app. Kirim dan cek apakah perangkat menerima notifikasi.

- Mengirim dari server (contoh legacy HTTP server key):

```bash
curl -X POST \
  -H "Authorization: key=YOUR_SERVER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "to":"<DEVICE_FCM_TOKEN>",
    "notification":{
      "title":"Tes PawCare",
      "body":"Halo, ini notifikasi tes"
    },
    "data":{
      "screen":"orders",
      "orderId":"123"
    }
  }' https://fcm.googleapis.com/fcm/send
```

Catatan: gunakan Server key dari Firebase Console → Project settings → Cloud Messaging. Untuk produksi, gunakan HTTP v1 API dengan OAuth2 dan service account (lebih aman).

## Token & Registrasi device
- Token dicetak di `lib/main.dart` (log saat startup) dan bisa didapat lewat `PushService.instance.getToken()`.
- Simpan token di server (terkait user/device) untuk pengiriman notifikasi ter-target.

## Behaviour yang sudah di-handle
- Foreground: `PushService` menampilkan local notification ketika pesan tiba.
- Background / Terminated: background handler terdaftar di `main.dart` dan `FirebaseMessaging.getInitialMessage()` / `onMessageOpenedApp` ditangani untuk routing saat user membuka app dari notifikasi.

## Android notes
- `POST_NOTIFICATIONS` permission ditambahkan — Android 13+ masih perlu diminta runtime. Saat ini implementasi hanya menambahkan permission; disarankan menambahkan prompt runtime (contoh: `permission_handler` package).
- Pastikan icon `@mipmap/ic_launcher` valid untuk notifikasi Android.

## Security & Best Practices
- Jangan simpan `server key` di client atau repo. Simpan di server.
- Untuk produksi, gunakan FCM HTTP v1 (service account + OAuth2) bukan legacy server key.
- Rotasi server keys bila perlu.

## Langkah lanjutan yang direkomendasikan
- Tambahkan halaman sederhana di app untuk menampilkan token dan recent messages (bantu QA).
- Implementasi prompt runtime permission dan fallback UX (opt-out toggle).
- Implement routing when notification tapped (buka screen tertentu dengan data payload).
- Backend: buat endpoint untuk mendaftarkan device token user dan endpoint untuk mengirim notifikasi via FCM HTTP v1.
- Monitoring/deduplication: simpan logs pengiriman untuk menghindari kirim duplikat.

## Contoh pengiriman notifikasi dari server (Node.js — HTTP v1 cepat)
- Untuk produksi gunakan Google OAuth2 (service account) dan endpoint `https://fcm.googleapis.com/v1/projects/PROJECT_ID/messages:send`.
- Referensi resmi: https://firebase.google.com/docs/cloud-messaging/send-message

---
Jika mau, saya bisa:
- Tambahkan halaman `Settings → Device Notifications` di app untuk melihat/menyalin token.
- Tambahkan permission runtime prompt dan contoh handling klik notifikasi.
- Buatkan skrip contoh server (Node.js) untuk mengirim notifikasi via HTTP v1.

Mau saya lanjutkan dengan salah satu item tersebut? 
