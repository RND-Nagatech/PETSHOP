# PawCare Admin — Style Guide

Panduan ini wajib diikuti di **semua halaman** admin agar tampilan konsisten.
Referensi implementasi: `grooming-page.tsx` dan `groomers-page.tsx`.

---

## 1. Struktur Halaman (Page Layout)

Setiap halaman memiliki dua lapisan utama:

```tsx
<div className="flex h-full min-h-0 flex-col text-[#111827]">
  {/* 1. Header — sticky di atas */}
  <header ...>...</header>

  {/* 2. Scroll area — semua konten halaman */}
  <div onScroll={handleScroll} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6 2xl:p-8">
    ...
  </div>
</div>
```

---

## 2. Header

Header memiliki efek **scroll-aware**: tampilan berubah saat konten di-scroll ke bawah.

### Markup

```tsx
<header
  className={`
    flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3
    border-b px-5 py-3
    transition-all duration-300 ease-out
    md:flex-row md:items-center md:justify-between
    lg:px-6 2xl:px-8
    ${isScrolled
      ? 'border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]'
      : 'border-[#e1e5ee] bg-white shadow-none'
    }
  `}
>
  {/* Kiri: judul + breadcrumb */}
  <div>
    <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">
      Nama Halaman
    </h2>
    <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
      <span className="text-[#5b2eff]">Dashboard</span> / Nama Halaman
    </p>
  </div>

  {/* Kanan: actions */}
  <div className="flex flex-wrap items-center gap-2 xl:gap-3">
    {/* Bell notification */}
    <button className="relative grid h-10 w-10 place-items-center rounded-full border border-[#dde2ec] bg-white shadow-sm">
      <Bell size={18} />
      <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#ff3347] text-[10px] font-extrabold text-white">
        3
      </span>
    </button>

    {/* Primary action button */}
    <button className="flex h-10 items-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)]">
      <Plus size={17} />
      Tambah Data
    </button>
  </div>
</header>
```

### State scroll-aware

```tsx
const [isScrolled, setIsScrolled] = useState(false);

function handleScroll(e: React.UIEvent<HTMLDivElement>) {
  setIsScrolled(e.currentTarget.scrollTop > 10);
}
```

### Token warna Header

| State | Border | Background | Shadow |
|---|---|---|---|
| Default | `#e1e5ee` | `white` | none |
| Scrolled | `#d7cfff` | `linear-gradient(135deg,#ffffff,#fbf9ff,#f2edff)` | `0_14px_34px_rgba(91,46,255,0.10)` |

---

## 3. Card / Section Container

Semua tabel dan konten utama dibungkus dalam card ini:

```tsx
<section className="flex min-h-[620px] flex-col rounded-[22px] border border-[#e1e5ee] bg-white p-4 shadow-[0_16px_40px_rgba(18,24,48,0.04)] sm:p-5">
  ...
</section>
```

> **Penting**: Gunakan `p-4 sm:p-5` (padding dalam) dan **jangan** tambahkan `overflow-hidden`.
> Padding ini yang membuat header baris tabel tampil sebagai pill floating (tidak terpotong di tepi card).

---

## 4. Tabel

### Wrapper tabel

```tsx
<div className="relative z-20 flex-1 overflow-x-auto overflow-y-visible pb-8">
  <table className="w-full min-w-[...] border-separate border-spacing-0 text-left">
    ...
  </table>
</div>
```

- `border-separate border-spacing-0` → wajib agar `rounded` pada sel berfungsi
- `min-w-[...]` → sesuaikan dengan jumlah kolom (contoh: `min-w-[420px]` untuk 4 kolom, `min-w-[1020px]` untuk 8 kolom)

---

### Header tabel (`<thead>`)

```tsx
<thead>
  <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
    <th className="px-4 py-4 rounded-l-full whitespace-nowrap">Kolom Pertama</th>
    <th className="px-4 py-4 whitespace-nowrap">Kolom Tengah</th>
    <th className="px-4 py-4 rounded-r-full whitespace-nowrap text-right">Aksi</th>
  </tr>
</thead>
```

| Aturan | Value |
|---|---|
| Background | `bg-[#f7f8fb]` |
| Teks | `text-[12px] font-bold text-[#6b7280]` |
| Padding | `px-4 py-4` |
| Kolom pertama | tambah `rounded-l-full` |
| Kolom terakhir | tambah `rounded-r-full text-right` |

---

### Body tabel (`<tbody>`)

```tsx
<tbody>
  {data.map((item, index) => (
    <tr key={item.id} className="group cursor-pointer">
      {/* Sel pertama */}
      <td className="border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] rounded-l-[22px]">
        {index + 1}
      </td>

      {/* Sel tengah */}
      <td className="border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff]">
        ...
      </td>

      {/* Sel terakhir (Aksi) */}
      <td className="border-b border-[#edf0f5] px-4 py-4 text-right transition group-hover:bg-[#faf8ff] rounded-r-[22px]">
        ...
      </td>
    </tr>
  ))}
</tbody>
```

| Aturan | Value |
|---|---|
| `<tr>` class | `group cursor-pointer` |
| Border bawah | `border-b border-[#edf0f5]` pada **setiap `<td>`** |
| Padding | `px-4 py-4` |
| Hover | `transition group-hover:bg-[#faf8ff]` |
| Sel pertama | tambah `rounded-l-[22px]` |
| Sel terakhir | tambah `rounded-r-[22px] text-right` |

> **Catatan**: `border-b` dipasang di `<td>`, bukan di `<tr>`. Ini diperlukan karena `border-separate`.

---

### Empty & loading state

```tsx
{/* Loading */}
<tr>
  <td colSpan={N} className="px-4 py-10 text-center text-[13px] font-semibold text-[#6b7280]">
    Memuat data...
  </td>
</tr>

{/* Empty */}
<tr>
  <td colSpan={N} className="px-4 py-10 text-center text-[13px] font-semibold text-[#6b7280]">
    Belum ada data.
  </td>
</tr>
```

---

## 5. Isi Sel Umum

### Sel nama dengan avatar + deskripsi

```tsx
<div className="flex items-center gap-3">
  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#f1f0ff] text-[15px]">
    🐾
  </div>
  <div>
    <p className="text-[13px] font-extrabold">{item.name}</p>
    <p className="text-[12px] font-medium text-[#6b7280]">{item.subtitle}</p>
  </div>
</div>
```

### Sel kode / badge pill

```tsx
<span className="inline-flex items-center rounded-full bg-[#f1ecff] px-3 py-1 text-[12px] font-extrabold text-[#5b2eff]">
  KD-001
</span>
```

### Sel Aksi (Edit + Hapus)

```tsx
<button onClick={() => openEdit(item)} className="mr-3 text-[#6100e8]">
  <Edit3 size={17} />
</button>
<button onClick={() => setDeleteTarget(item)} className="text-[#ff4040]">
  <Trash2 size={17} />
</button>
```

| Tombol | Warna | Icon | Size |
|---|---|---|---|
| Edit | `text-[#6100e8]` | `Edit3` | `17` |
| Hapus | `text-[#ff4040]` | `Trash2` | `17` |

---

## 6. Pagination

Gunakan komponen `<TablePagination>` dari `src/components/ui/table-pagination.tsx`.
Letakkan **langsung** di dalam `<section>` (bukan di dalam wrapper `border-t` terpisah).

```tsx
{!isLoading && data.length > 0 && (
  <TablePagination
    page={page}
    totalPages={totalPages}
    pageSize={pageSize}
    totalItems={data.length}
    onPageChange={setPage}
    onPageSizeChange={setPageSize}
  />
)}
```

### State pagination

```tsx
const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState<'10' | '20' | '50'>('10');

const totalPages = Math.max(1, Math.ceil(data.length / Number(pageSize)));
const safePage = Math.min(page, totalPages);
const pageData = data.slice((safePage - 1) * Number(pageSize), safePage * Number(pageSize));
```

---

## 7. Search Bar

```tsx
<div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
  <div className="relative max-w-sm w-full">
    <Search
      size={15}
      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa3b5]"
    />
    <input
      type="text"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder="Cari data..."
      className="h-10 w-full rounded-full border border-[#dde2ec] bg-white pl-10 pr-4 text-[13px] font-semibold text-[#111827] outline-none transition focus:border-[#6a2cff] focus:ring-2 focus:ring-[#6a2cff]/10"
    />
  </div>
</div>
```

---

## 8. Ringkasan Token Warna

| Nama | Value | Dipakai untuk |
|---|---|---|
| Primary | `#6100e8` / `#5b2eff` | Aksen utama, link, icon edit |
| Primary gradient | `linear-gradient(135deg,#7A13F8,#6100E8)` | Tombol utama |
| Primary light | `#f1ecff` / `#f1f0ff` | Background badge, avatar |
| Danger | `#ff4040` | Icon hapus |
| Text primary | `#111827` | Teks utama |
| Text secondary | `#6b7280` | Label, subtext, placeholder |
| Border | `#e1e5ee` | Card, input border |
| Table border | `#edf0f5` | Border bawah baris tabel |
| Table header bg | `#f7f8fb` | Background `<thead>` |
| Table hover | `#faf8ff` | Hover baris tabel |
| Scrolled header bg | `#fbf9ff` → `#f2edff` | Header saat scroll |
