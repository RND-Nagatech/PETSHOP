# PawCare Flutter API Planning Notes

Dokumen ini menjadi pegangan untuk agent/developer berikutnya saat menyiapkan backend dan FE Admin agar aplikasi Flutter PawCare bisa menampilkan data beranda secara dinamis, bukan hardcode.

## Tujuan

Flutter APK membutuhkan data untuk halaman beranda seperti mockup mobile:

- Banner promo di bagian atas.
- Kategori utama seperti Makanan, Grooming, Aksesoris, Obat & Suplemen.
- Rekomendasi Untukmu berisi produk paling banyak laku.
- Layanan Populer berisi layanan grooming paling sering dibooking.
- Semua gambar harus berasal dari backend upload path, misalnya `/uploads/file.jpg`.

Backend harus menyediakan kontrak API yang stabil agar Flutter cukup consume satu endpoint home.

## Endpoint Utama Flutter

Rencana endpoint agregasi:

```http
GET /api/v1/mobile/home
```

Contoh response:

```json
{
  "success": true,
  "message": "Mobile home data",
  "data": {
    "banners": [],
    "categories": [],
    "recommendedProducts": [],
    "popularServices": []
  }
}
```

## Banner Promo

Banner perlu dibuat dinamis dari FE Admin. Disarankan masuk ke menu `Promo & Diskon` atau sub menu baru `Banner Promo`.

Collection yang disarankan:

```txt
mst_banners
```

Field yang disarankan:

```ts
{
  title: string;
  subtitle?: string;
  image_path: string;          // simpan path saja, contoh: /uploads/banner.jpg
  cta_text?: string;           // contoh: Belanja Sekarang
  cta_type: 'product' | 'service' | 'category' | 'url' | 'none';
  cta_target?: string;         // id product/service/category atau URL
  sort_order: number;
  starts_at?: Date;
  ends_at?: Date;
  status: 'active' | 'inactive';
  status_delete: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

Aturan:

- Flutter hanya menerima banner `active`, `status_delete: false`, dan masih dalam rentang tanggal aktif.
- Upload gambar banner pakai endpoint upload yang sama.
- Maksimal file tetap 2MB kecuali nanti ada kebutuhan khusus.
- Backend response tetap mengembalikan `image_path`, bukan full URL. Flutter membangun URL publik dari base backend.

## Kategori Mobile

Kategori di home mobile sebaiknya tidak hardcode di Flutter.

Pilihan implementasi:

1. Gunakan kategori produk dan layanan yang sudah ada.
2. Jika ingin lebih fleksibel, buat master kategori mobile.

Collection opsional:

```txt
mst_mobile_categories
```

Field yang disarankan:

```ts
{
  name: string;                // Makanan, Grooming, Aksesoris
  type: 'product' | 'service' | 'mixed';
  icon?: string;               // key icon Flutter atau path upload
  color?: string;              // hex color, contoh #7A13F8
  target_type: 'product_category' | 'service_category' | 'route';
  target_value: string;        // contoh: Makanan, Grooming, /services
  sort_order: number;
  status: 'active' | 'inactive';
  status_delete: boolean;
}
```

Minimal untuk tahap awal, backend boleh return kategori statis dari server, bukan dari Flutter.

## Rekomendasi Untukmu

Data ini harus berasal dari penjualan asli, bukan input manual.

Sumber data:

```txt
tt_orders / order items
mst_products
```

Aturan agregasi:

- Ambil produk aktif dan tidak soft delete.
- Hitung total qty terjual dari order completed/paid.
- Sort berdasarkan qty terjual terbesar.
- Limit default 10.
- Jika belum ada transaksi, fallback ke produk aktif terbaru atau stok tersedia.

Response item yang disarankan:

```ts
{
  id: string;
  kode_produk: string;
  nama_produk: string;
  kategori: string;
  harga_jual: number;
  stok: number;
  image_path?: string;         // dari foto_produk/foto_url
  sold_qty: number;
}
```

Catatan penting:

- Produk sekarang sudah mendukung `foto_produk` dan `foto_url`.
- Path gambar disimpan seperti `/uploads/xxx.jpg`.
- Flutter jangan menganggap path ini full URL.

## Layanan Populer

Data ini harus berasal dari booking grooming asli.

Sumber data:

```txt
tt_booking
mst_grooming_services
```

Aturan agregasi:

- Hitung jumlah booking per layanan.
- Sort dari layanan paling sering dibooking.
- Limit default 10.
- Jika belum ada booking, fallback ke layanan aktif terbaru/default.

Response item yang disarankan:

```ts
{
  id: string;
  nama_layanan: string;
  kategori: string;
  harga_mulai: number;
  durasi_menit?: number;
  image_path?: string;
  booked_count: number;
}
```

## Kebutuhan Tambahan Master Layanan

Menu `Grooming (Layanan)` di FE Admin perlu ditambahkan upload gambar layanan.

Field backend yang disarankan pada master layanan:

```ts
{
  foto_layanan?: string;       // simpan path saja, contoh: /uploads/grooming.jpg
}
```

Aturan:

- Gunakan endpoint `/uploads` yang sama.
- Validasi FE sebelum upload: maksimal 2MB.
- Backend juga wajib membatasi file maksimal 2MB.
- Jika gambar tidak ada, Flutter pakai placeholder/icon grooming.

## Upload Contract

Endpoint upload saat ini:

```http
POST /api/v1/uploads
Content-Type: multipart/form-data
field: file
```

Response yang diharapkan:

```json
{
  "success": true,
  "message": "Upload success",
  "data": {
    "fileName": "uuid.jpg",
    "mimeType": "image/jpeg",
    "size": 123456,
    "path": "/uploads/uuid.jpg",
    "url": "http://localhost:3000/uploads/uuid.jpg"
  }
}
```

Untuk data master, simpan `path`, bukan `url`.

Contoh:

```json
{
  "foto_produk": "/uploads/uuid.jpg"
}
```

## Soft Delete Standard

Semua master data untuk kebutuhan Flutter harus menggunakan soft delete.

Standar field:

```ts
{
  status_delete: boolean;
  deletedAt?: Date;
}
```

Query publik/mobile wajib filter:

```ts
status_delete: false;
status: 'active';
```

## Rekomendasi Urutan Implementasi

1. Tambah `foto_layanan` di master grooming service backend dan FE Admin.
2. Buat module `banners` di backend.
3. Buat UI Banner Promo di FE Admin.
4. Buat module/endpoint `mobile` dengan `GET /mobile/home`.
5. Implement agregasi `recommendedProducts` dari order items.
6. Implement agregasi `popularServices` dari booking grooming.
7. Flutter consume `GET /api/v1/mobile/home`.

## Catatan Untuk Agent Berikutnya

- Jangan hardcode data home di Flutter jika backend sudah tersedia.
- Jangan simpan full URL gambar di database; simpan path saja.
- Untuk preview FE, convert path `/uploads/...` menjadi `${API_ORIGIN}/uploads/...`.
- Pastikan `/uploads` di backend bisa dibaca lintas origin karena FE dan Flutter dev bisa beda host.
- Tetap gunakan response envelope standar: `success`, `message`, `data`.

## Pengaturan Toko & Antar Jemput untuk Flutter

Backend menyediakan konfigurasi toko dan aturan antar jemput dari sumber yang sama dengan web admin.

### Endpoint Mobile

- `GET /api/v1/settings/mobile`
  - Public endpoint untuk mengambil konfigurasi umum toko dan bisnis.
  - Response `data.general` berisi master toko seperti nama, alamat, kontak, latitude, longitude.
  - Response `data.business` berisi aturan antar jemput seperti radius gratis dan mode hitung ongkir.

- `POST /api/v1/settings/delivery-quote`
  - Public endpoint untuk menghitung ongkir berdasarkan jarak customer ke toko.
  - Body:

```json
{
  "distanceKm": 6.5
}
```

- Response utama:

```json
{
  "enabled": true,
  "distanceKm": 6.5,
  "freeDeliveryRadiusKm": 5,
  "chargeableDistanceKm": 1.5,
  "isFree": false,
  "fee": 10000,
  "currency": "IDR",
  "calculationMode": "flat_over_radius"
}
```

### Catatan Implementasi Flutter

- Simpan koordinat toko dari `data.general.latitude` dan `data.general.longitude`.
- Saat user memilih/input alamat, hitung jarak alamat user ke koordinat toko di Flutter atau lewat service maps, lalu kirim `distanceKm` ke `delivery-quote`.
- Jika `isFree = true`, tampilkan gratis ongkir/antar jemput.
- Jika `isFree = false`, tampilkan `fee` sebagai biaya antar jemput.
- Jangan hardcode radius 5 km di Flutter; selalu baca dari endpoint settings agar perubahan admin langsung berlaku.

## Pengingat Terjadwal & Fonnte

Pengingat terjadwal disimpan di collection `tt_reminders` dan dikirim melalui `WhatsappService` yang memakai Fonnte.

### Admin Web Endpoint

- `GET /api/v1/reminders`
  - Query: `search`, `type`, `status`, `tab`, `page`, `limit`.
  - `tab`: `all`, `upcoming`, `overdue`, `completed`.

- `POST /api/v1/reminders`
  - Membuat pengingat terjadwal.

```json
{
  "title": "Pengingat Grooming Milo",
  "description": "Grooming rutin Milo",
  "type": "grooming",
  "customerId": "...",
  "petId": "...",
  "phone": "082126093567",
  "scheduledAt": "2026-05-20T09:00:00.000Z",
  "repeat": "none",
  "message": "Halo Kak, Milo sudah waktunya grooming lagi di PawCare."
}
```

- `PATCH /api/v1/reminders/:id`
- `POST /api/v1/reminders/:id/send-now`
- `POST /api/v1/reminders/:id/complete`
- `DELETE /api/v1/reminders/:id`

### Mobile APK Endpoint

- `GET /api/v1/reminders/mobile/my`
  - Mengambil pengingat milik customer berdasarkan akun login.
  - Backend mencocokkan user mobile dengan customer melalui nomor HP atau email.

- `POST /api/v1/reminders/mobile`
  - Customer dapat membuat pengingat dari APK.
  - Backend otomatis mengisi customer dan nomor HP dari akun/customer terkait.

### Scheduler

- Scheduler aktif default dan memproses reminder `scheduled` yang `scheduledAt <= now`.
- Dapat dimatikan dengan env `REMINDER_SCHEDULER_ENABLED=false`.
- Interval default 60 detik, bisa diatur dengan `REMINDER_SCHEDULER_INTERVAL_MS`.
- Pengiriman memakai env Fonnte yang sudah ada:
  - `FONNTE_TOKEN`
  - `FONNTE_BASE_URL`

### Status

- `scheduled`: menunggu waktu kirim.
- `processing`: sedang dikirim.
- `sent`: berhasil terkirim untuk reminder sekali jalan.
- `failed`: gagal kirim, bisa dikirim ulang manual dari admin.
- `completed`: ditandai selesai manual.
- `cancelled`: dibatalkan/dihapus soft delete.
