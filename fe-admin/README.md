# PawCare FE Admin

Frontend admin PawCare memakai React, TypeScript, Vite, Tailwind CSS, Zustand, dan TanStack Query.

## Development

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run build
npm run lint
```

## API Environment

Gunakan env FE untuk koneksi backend:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

## Dropdown Guidelines For Agents

Semua dropdown/select UI baru di `fe-admin` harus memakai komponen shared:

```tsx
import { AppDropdown, type DropdownOption } from './components/ui/app-dropdown';
```

Lokasi komponen:

```txt
src/components/ui/app-dropdown.tsx
```

Jangan pakai native `<select>` untuk UI aplikasi/admin, kecuali ada alasan teknis yang kuat dan ditulis di komentar PR/task.

### Kenapa Wajib AppDropdown

- Supaya style dropdown konsisten dengan design PawCare.
- Supaya tidak muncul native browser dropdown yang beda-beda antar OS/browser.
- Supaya semua dropdown punya behavior yang sama: rounded, selected state, description, meta, dan empty state.
- Supaya refactor i18n, accessibility, dan keyboard behavior bisa dilakukan di satu tempat.

### Contoh Pemakaian

```tsx
const serviceOptions: DropdownOption[] = services.map((service) => ({
  value: service.id,
  label: service.name,
  description: service.shortDescription,
  meta: `${service.durationMinutes}m`,
}));

<AppDropdown
  value={selectedServiceId}
  options={serviceOptions}
  placeholder="Pilih Layanan"
  onChange={(serviceId) => setSelectedServiceId(serviceId)}
/>
```

### Jika Butuh Validasi Required

Karena `AppDropdown` bukan native form control, gunakan state validation atau hidden input sebagai bridge jika form masih memakai native submit.

```tsx
<AppDropdown
  value={form.serviceId}
  options={serviceOptions}
  placeholder="Pilih Layanan"
  onChange={(serviceId) => setForm((current) => ({ ...current, serviceId }))}
/>
<input required tabIndex={-1} value={form.serviceId} onChange={() => undefined} className="sr-only" />
```

### Refactor Rule

Saat menemukan kode seperti ini:

```tsx
<select value={value} onChange={...}>
  <option value="">Pilih</option>
</select>
```

Refactor ke `AppDropdown`, terutama di:

- Modal booking
- Modal grooming/service
- Filter table
- Form pembayaran
- Form produk/stok/promo/member

### Native Select Exception

Native `<select>` boleh dipakai sementara hanya untuk:

- File eksperimen yang belum masuk UI final.
- Form yang memang membutuhkan fallback HTML murni.
- Situasi accessibility khusus yang belum didukung `AppDropdown`.

Kalau memakai exception, tambahkan komentar singkat di kode:

```tsx
// Native select intentionally used here for ...
```

## Number & Currency Input Guidelines For Agents

Input angka dan uang jangan memakai native `type="number"` di UI final karena browser menampilkan spinner up/down dan formatting-nya tidak konsisten.

Gunakan shared component:

```txt
src/components/ui/number-input.tsx
src/components/ui/currency-input.tsx
```

### CurrencyInput

Gunakan untuk harga, nominal pembayaran, subtotal, diskon rupiah, dan semua nilai uang.

```tsx
import { CurrencyInput } from './components/ui/currency-input';

<CurrencyInput
  value={form.price}
  onChange={(price) => setForm((current) => ({ ...current, price }))}
  placeholder="0"
/>
```

Behavior:

- User ketik `10000`, tampilan menjadi `10.000`.
- Value yang diterima `onChange` tetap number: `10000`.
- Tidak ada spinner up/down karena memakai `type="text"` dan `inputMode="numeric"`.
- Bisa pakai `withPrefix` kalau butuh tampilan `Rp 10.000`.

### NumberInput

Gunakan untuk durasi, stok, qty, sort order, dan angka non-uang.

```tsx
import { NumberInput } from './components/ui/number-input';

<NumberInput
  value={form.durationMinutes}
  onChange={(durationMinutes) => setForm((current) => ({ ...current, durationMinutes }))}
  placeholder="60"
/>
```

Jika butuh ribuan untuk angka non-uang:

```tsx
<NumberInput value={stock} onChange={setStock} formatThousands />
```

### Refactor Rule

Saat menemukan input seperti ini:

```tsx
<input type="number" value={value} onChange={...} />
```

Refactor ke `NumberInput` atau `CurrencyInput` sesuai konteks.
