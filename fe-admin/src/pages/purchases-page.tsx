import { useState, type FormEvent } from "react";
import { Plus, Search, Trash2, Truck, X } from "lucide-react";
import { toast } from "sonner";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { CurrencyInput } from "../components/ui/currency-input";
import { NumberInput } from "../components/ui/number-input";
import { TablePagination } from "../components/ui/table-pagination";
import {
  useCreatePurchase,
  useNextPurchaseNumber,
} from "../hooks/use-purchases";
import { useProducts } from "../hooks/use-products";
import { useCreateSupplier, useSuppliers } from "../hooks/use-suppliers";
import { useScrollHeader } from "../hooks/use-scroll-header";
import { api } from "../services/api";
import type { ProductItem, ProductUnit } from "../services/product-service";
import type {
  PurchasePaymentMethod,
  PurchasePayload,
  PurchaseStatus,
} from "../services/purchase-service";
import type {
  SupplierItem,
  SupplierPayload,
} from "../services/supplier-service";

const unitOptions: DropdownOption<ProductUnit>[] = [
  { value: "pcs", label: "Pcs" },
  { value: "kg", label: "Kg" },
  { value: "pack", label: "Pack" },
];
const paymentOptions: DropdownOption<PurchasePaymentMethod>[] = [
  { value: "cash", label: "Tunai" },
  { value: "bank_transfer", label: "Transfer Bank" },
  { value: "non_cash", label: "Non Tunai" },
  { value: "credit", label: "Tempo / Kredit" },
];

type PurchaseDraftItem = {
  product: ProductItem;
  satuan: ProductUnit;
  harga_beli: number;
  qty: number;
};

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

function rupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getApiOrigin() {
  const baseUrl = api.defaults.baseURL ?? "http://localhost:3000/api/v1";
  return baseUrl.replace(/\/api\/v1\/?$/, "");
}

function assetUrl(path?: string) {
  if (!path) return "";
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${getApiOrigin()}${path.startsWith("/") ? path : `/${path}`}`;
}

function ProductThumb({ product }: { product: ProductItem }) {
  const photo = assetUrl(product.foto_produk || product.foto_url);
  return (
    <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-[#f1ecff] text-xl">
      {photo ? (
        <img
          src={photo}
          alt={product.nama_produk}
          className="h-full w-full object-cover"
        />
      ) : (
        "📦"
      )}
    </div>
  );
}

function SupplierQuickModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (supplier: SupplierItem) => void;
}) {
  const createSupplier = useCreateSupplier();
  const [form, setForm] = useState<SupplierPayload>({
    nama_supplier: "",
    no_hp: "",
    email: "",
    alamat: "",
    catatan: "",
    status: "active",
  });
  function update<K extends keyof SupplierPayload>(
    key: K,
    value: SupplierPayload[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.nama_supplier.trim())
      return toast.error("Nama supplier wajib diisi");
    const supplier = await createSupplier.mutateAsync(form);
    toast.success("Supplier baru berhasil dibuat");
    onCreated(supplier);
    onClose();
  }
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="flex max-h-[92dvh] w-full max-w-[580px] flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:rounded-[24px]"
      >
        <div className="flex items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[18px] font-extrabold">Supplier Baru</h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Supplier langsung masuk ke master supplier.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f4f6fb]"
          >
            <X size={16} />
          </button>
        </div>
        <div className="grid gap-4 overflow-y-auto px-6 py-5 md:grid-cols-2">
          <label className="block text-[13px] font-extrabold md:col-span-2">
            Nama Supplier *
            <input
              value={form.nama_supplier}
              onChange={(e) => update("nama_supplier", e.target.value)}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold">
            No. HP
            <input
              value={form.no_hp ?? ""}
              onChange={(e) => update("no_hp", e.target.value)}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold">
            Email
            <input
              value={form.email ?? ""}
              onChange={(e) => update("email", e.target.value)}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold md:col-span-2">
            Alamat
            <textarea
              value={form.alamat ?? ""}
              onChange={(e) => update("alamat", e.target.value)}
              className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
            />
          </label>
        </div>
        <div className="flex justify-end gap-3 border-t border-[#e7eaf1] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full border border-[#dde2ec] px-6 text-[13px] font-extrabold"
          >
            Batal
          </button>
          <button
            disabled={createSupplier.isPending}
            className="h-10 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-7 text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}

function ProductPickerModal({
  onClose,
  onPick,
}: {
  onClose: () => void;
  onPick: (product: ProductItem) => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState("5");
  const productsQuery = useProducts({
    search: search || undefined,
    status: "active",
  });
  const products = productsQuery.data ?? [];
  const totalPages = Math.max(1, Math.ceil(products.length / Number(pageSize)));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = products.slice(
    (safePage - 1) * Number(pageSize),
    safePage * Number(pageSize),
  );
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[3px] sm:items-center sm:p-4">
      <div className="flex max-h-[90dvh] w-full max-w-[720px] flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:rounded-[24px]">
        <div className="flex items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[18px] font-extrabold">Tambah Produk</h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Cari berdasarkan barcode atau nama produk.
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f4f6fb]"
          >
            <X size={16} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <label className="flex h-11 items-center gap-2 rounded-full border border-[#dde2ec] px-4 text-[#8a91a1]">
            <Search size={17} />
            <input
              autoFocus
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Scan barcode atau cari nama produk..."
              className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold outline-none"
            />
          </label>
          <div className="mt-4 space-y-2">
            {pagedProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => {
                  onPick(product);
                  onClose();
                }}
                className="flex w-full items-center gap-3 rounded-[16px] border border-[#edf0f5] p-3 text-left transition hover:border-[#cdbdff] hover:bg-[#faf8ff]"
              >
                <ProductThumb product={product} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-extrabold">
                    {product.nama_produk}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#6b7280]">
                    Barcode: {product.barcode}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[12px] font-extrabold text-[#6100e8]">
                    {rupiah(product.harga_beli)}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#6b7280]">
                    Stok: {product.stok}
                  </p>
                </div>
              </button>
            ))}
            {!productsQuery.isLoading && products.length === 0 && (
              <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                Produk tidak ditemukan.
              </p>
            )}
          </div>
        </div>
        {products.length > 0 && (
          <div className="border-t border-[#e7eaf1] px-6 pb-5">
            <TablePagination
              page={safePage}
              totalPages={totalPages}
              pageSize={pageSize}
              totalItems={products.length}
              pageSizeOptions={["5", "10", "20"]}
              onPageChange={setPage}
              onPageSizeChange={(value) => {
                setPageSize(value);
                setPage(1);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function PurchasesPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const createPurchase = useCreatePurchase();
  const [supplierId, setSupplierId] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(todayInputValue());
  const suppliersQuery = useSuppliers({ status: "active" });
  const nextNumberQuery = useNextPurchaseNumber(purchaseDate);
  const suppliers = suppliersQuery.data ?? [];
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PurchasePaymentMethod>("bank_transfer");
  const [dueDate, setDueDate] = useState("");
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState<PurchaseDraftItem[]>([]);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showProductPicker, setShowProductPicker] = useState(false);

  const selectedSupplier = suppliers.find(
    (supplier) => supplier.id === supplierId,
  );
  const supplierOptions: DropdownOption<string>[] = suppliers.map(
    (supplier) => ({
      value: supplier.id,
      label: supplier.nama_supplier,
      description: `${supplier.kode_supplier} • ${supplier.no_hp || "Tanpa no. HP"}`,
    }),
  );
  const subtotal = items.reduce(
    (sum, item) => sum + item.harga_beli * item.qty,
    0,
  );
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const total = Math.max(0, subtotal - discount);

  const isSaveDisabled =
    createPurchase.isPending ||
    items.length === 0 ||
    !supplierId ||
    (paymentMethod === "credit" && !dueDate);

  function addProduct(product: ProductItem) {
    setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, qty: item.qty + 1 }
            : item,
        );
      }
      return [
        ...current,
        {
          product,
          satuan: product.satuan,
          harga_beli: product.harga_beli,
          qty: 1,
        },
      ];
    });
  }

  function updateItem(productId: string, patch: Partial<PurchaseDraftItem>) {
    setItems((current) =>
      current.map((item) =>
        item.product.id === productId ? { ...item, ...patch } : item,
      ),
    );
  }

  function removeItem(productId: string) {
    setItems((current) =>
      current.filter((item) => item.product.id !== productId),
    );
  }

  async function save(status: PurchaseStatus) {
    if (!supplierId) return toast.error("Pilih supplier dulu");
    if (!items.length) return toast.error("Tambahkan minimal satu produk");
    if (status === "completed" && paymentMethod === "credit" && !dueDate)
      return toast.error("Pilih tanggal jatuh tempo untuk metode kredit");
    const payload: PurchasePayload = {
      supplierId,
      purchaseDate,
      notes: notes.trim() || undefined,
      items: items.map((item) => ({
        productId: item.product.id,
        satuan: item.satuan,
        harga_beli: item.harga_beli,
        qty: item.qty,
      })),
      discount,
      paymentMethod,
      dueDate: dueDate || undefined,
      status,
    };
    await createPurchase.mutateAsync(payload);
    toast.success(
      status === "draft"
        ? "Draft pembelian tersimpan"
        : "Pembelian selesai, stok produk diperbarui",
    );
    setItems([]);
    setDiscount(0);
    setNotes("");
    setSupplierId("");
    void nextNumberQuery.refetch();
  }

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 items-center justify-between border-b px-5 py-3 transition-all duration-300 lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white"}`}
      >
        <div>
          <h2 className="text-[22px] font-extrabold tracking-[-0.04em]">
            Pembelian
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Pembelian
          </p>
        </div>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner space-y-5">
          <section className="rounded-[18px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#6100e8] text-[12px] font-extrabold text-white">
                1
              </span>
              <h3 className="text-[16px] font-extrabold">Pilih Supplier</h3>
            </div>
            <div className="grid gap-5 lg:grid-cols-[minmax(260px,420px)_1fr]">
              <div>
                <p className="mb-2 text-[13px] font-extrabold">
                  Supplier <span className="text-[#ff3347]">*</span>
                </p>
                <AppDropdown
                  value={supplierId}
                  options={supplierOptions}
                  placeholder="Pilih Supplier"
                  onChange={setSupplierId}
                />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-[14px] border border-[#e1e5ee] bg-[#fbfcff] p-4">
                <div className="flex items-center gap-4">
                  <div className="grid h-12 w-12 place-items-center rounded-[12px] bg-[#f1ecff] text-[#6100e8]">
                    <BuildingIcon />
                  </div>
                  <div>
                    <p className="text-[14px] font-extrabold">
                      {selectedSupplier?.nama_supplier ?? "Pilih supplier dulu"}
                    </p>
                    <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                      {selectedSupplier
                        ? `${selectedSupplier.alamat || "-"} • ${selectedSupplier.no_hp || "-"}`
                        : "Data supplier akan tampil di sini"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSupplierModal(true)}
                  className="flex h-10 shrink-0 items-center gap-2 rounded-[10px] border border-[#cfd6e5] px-4 text-[13px] font-extrabold text-[#6100e8]"
                >
                  <Plus size={16} /> Supplier Baru
                </button>
              </div>
            </div>
          </section>
          <section className="rounded-[18px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#6100e8] text-[12px] font-extrabold text-white">
                2
              </span>
              <h3 className="text-[16px] font-extrabold">
                Informasi Pembelian
              </h3>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <label className="block text-[13px] font-extrabold">
                No. Pembelian
                <input
                  readOnly
                  value={nextNumberQuery.data?.no_pembelian ?? "Memuat..."}
                  className="mt-2 h-11 w-full rounded-[10px] border border-[#dde2ec] bg-[#f7f8fb] px-4 text-[13px] font-semibold text-[#6b7280] outline-none"
                />
              </label>
              <label className="block text-[13px] font-extrabold">
                Tanggal Pembelian <span className="text-[#ff3347]">*</span>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="mt-2 h-11 w-full rounded-[10px] border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                />
              </label>
              <label className="block text-[13px] font-extrabold">
                Catatan
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Pembelian kebutuhan bulanan"
                  className="mt-2 h-11 w-full rounded-[10px] border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                />
              </label>
            </div>
          </section>
          <section className="rounded-[18px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#6100e8] text-[12px] font-extrabold text-white">
                  3
                </span>
                <h3 className="text-[16px] font-extrabold">Daftar Produk</h3>
              </div>
              <button
                onClick={() => setShowProductPicker(true)}
                className="flex h-10 items-center justify-center gap-2 rounded-[10px] bg-[#6100e8] px-5 text-[13px] font-extrabold text-white"
              >
                <Plus size={17} /> Tambah Produk
              </button>
            </div>
            <div className="admin-table-x">
              <table className="min-w-[980px] w-full border-collapse overflow-hidden rounded-[12px] text-left">
                <thead>
                  <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                    <th className="border border-[#e7eaf1] px-3 py-3">No.</th>
                    <th className="border border-[#e7eaf1] px-3 py-3">
                      Produk
                    </th>
                    <th className="border border-[#e7eaf1] px-3 py-3">
                      Stok Saat Ini
                    </th>
                    <th className="border border-[#e7eaf1] px-3 py-3">
                      Satuan
                    </th>
                    <th className="border border-[#e7eaf1] px-3 py-3">
                      Harga Beli
                    </th>
                    <th className="border border-[#e7eaf1] px-3 py-3">Qty</th>
                    <th className="border border-[#e7eaf1] px-3 py-3">
                      Subtotal
                    </th>
                    <th className="border border-[#e7eaf1] px-3 py-3 text-center">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item.product.id}>
                      <td className="border border-[#e7eaf1] px-3 py-3 text-[13px] font-bold">
                        {index + 1}
                      </td>
                      <td className="border border-[#e7eaf1] px-3 py-3">
                        <div className="flex items-center gap-3">
                          <ProductThumb product={item.product} />
                          <div>
                            <p className="text-[13px] font-extrabold">
                              {item.product.nama_produk}
                            </p>
                            <p className="mt-1 text-[11px] font-semibold text-[#6b7280]">
                              SKU: {item.product.kode_produk}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="border border-[#e7eaf1] px-3 py-3 text-center text-[13px] font-bold">
                        {item.product.stok}
                      </td>
                      <td className="border border-[#e7eaf1] px-3 py-3">
                        <AppDropdown
                          value={item.satuan}
                          options={unitOptions}
                          portal
                          onChange={(value) =>
                            updateItem(item.product.id, { satuan: value })
                          }
                        />
                      </td>
                      <td className="border border-[#e7eaf1] px-3 py-3">
                        <CurrencyInput
                          value={item.harga_beli}
                          onChange={(value) =>
                            updateItem(item.product.id, { harga_beli: value })
                          }
                          withPrefix
                          className="h-10 w-full rounded-[10px] border border-[#dde2ec] px-3 text-right text-[13px] font-bold outline-none focus:border-[#6a2cff]"
                        />
                      </td>
                      <td className="border border-[#e7eaf1] px-3 py-3">
                        <NumberInput
                          value={item.qty}
                          onChange={(value) =>
                            updateItem(item.product.id, {
                              qty: Math.max(1, value),
                            })
                          }
                          className="h-10 w-24 rounded-[10px] border border-[#dde2ec] px-3 text-center text-[13px] font-bold outline-none focus:border-[#6a2cff]"
                        />
                      </td>
                      <td className="border border-[#e7eaf1] px-3 py-3 text-right text-[13px] font-extrabold">
                        {rupiah(item.harga_beli * item.qty)}
                      </td>
                      <td className="border border-[#e7eaf1] px-3 py-3 text-center">
                        <button
                          onClick={() => removeItem(item.product.id)}
                          className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#ffb4b4] text-[#ff3347]"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && (
                <p className="py-10 text-center text-[13px] font-semibold text-[#6b7280]">
                  Belum ada produk. Klik Tambah Produk untuk mulai.
                </p>
              )}
            </div>
            <div className="mt-4 flex flex-col gap-3 border-t border-[#eef1f6] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                onClick={() => setItems([])}
                disabled={!items.length}
                className="flex h-10 items-center justify-center gap-2 rounded-[10px] border border-[#ffb4b4] px-4 text-[13px] font-extrabold text-[#ff3347] disabled:opacity-40"
              >
                <Trash2 size={16} /> Hapus Semua
              </button>
              <div className="flex gap-8 text-[14px] font-extrabold">
                <p>
                  Total Item: <span className="text-[#6100e8]">{totalQty}</span>
                </p>
                <p>
                  Total Pembelian:{" "}
                  <span className="text-[#6100e8]">{rupiah(total)}</span>
                </p>
              </div>
            </div>
          </section>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <section className="rounded-[18px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
              <div className="mb-4 flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#6100e8] text-[12px] font-extrabold text-white">
                  4
                </span>
                <h3 className="text-[16px] font-extrabold">Pembayaran</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[13px] font-extrabold">
                    Metode Pembayaran <span className="text-[#ff3347]">*</span>
                  </p>
                  <AppDropdown
                    value={paymentMethod}
                    options={paymentOptions}
                    onChange={(value) => {
                      setPaymentMethod(value);
                      if (value !== "credit") setDueDate("");
                    }}
                  />
                </div>
                {paymentMethod === "credit" && (
                  <label className="block text-[13px] font-extrabold">
                    Jatuh Tempo
                    <input
                      type="date"
                      value={dueDate}
                      min={todayInputValue()}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="mt-2 h-11 w-full rounded-[10px] border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                    />
                  </label>
                )}
              </div>
            </section>
            <section className="rounded-[18px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
              <h3 className="text-[16px] font-extrabold">
                Ringkasan Pembelian
              </h3>
              <div className="mt-5 space-y-3 text-[13px] font-semibold">
                <div className="flex justify-between">
                  <span className="text-[#6b7280]">Subtotal</span>
                  <span>{rupiah(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#6b7280]">Diskon</span>
                  <CurrencyInput
                    value={discount}
                    onChange={setDiscount}
                    withPrefix
                    className="h-10 w-48 rounded-[10px] border border-[#dde2ec] px-3 text-right text-[13px] font-bold outline-none focus:border-[#6a2cff]"
                  />
                </div>
                <div className="flex justify-between rounded-[10px] bg-[#f1ecff] px-3 py-3 text-[15px] font-extrabold">
                  <span>Total</span>
                  <span className="text-[#6100e8]">{rupiah(total)}</span>
                </div>
              </div>
            </section>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              className="h-11 rounded-[10px] border border-[#dde2ec] px-6 text-[13px] font-extrabold hover:shadow-sm hover:scale-[1.01] transition cursor-pointer"
              type="button"
            >
              Batal
            </button>
            <button
              onClick={() => void save("completed")}
              disabled={isSaveDisabled}
              className={`h-11 rounded-[10px] px-8 text-[13px] font-extrabold text-white disabled:opacity-60 disabled:cursor-not-allowed ${isSaveDisabled ? "bg-[#bfb6f7] border border-[#bfb6f7]" : "bg-[linear-gradient(135deg,#6100e8,#7A13F8)] hover:shadow-sm hover:scale-[1.01] transition"}`}
              type="button"
            >
              Simpan & Selesai
            </button>
          </div>
        </div>
      </div>
      {showSupplierModal && (
        <SupplierQuickModal
          onClose={() => setShowSupplierModal(false)}
          onCreated={(supplier) => setSupplierId(supplier.id)}
        />
      )}
      {showProductPicker && (
        <ProductPickerModal
          onClose={() => setShowProductPicker(false)}
          onPick={addProduct}
        />
      )}
    </div>
  );
}

function BuildingIcon() {
  return <Truck size={24} />;
}
