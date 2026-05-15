import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Boxes,
  Camera,
  Edit3,
  Grid2X2,
  ImagePlus,
  Import,
  Minus,
  Package,
  PackagePlus,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { CurrencyInput } from "../components/ui/currency-input";
import { NumberInput } from "../components/ui/number-input";
import { TablePagination } from "../components/ui/table-pagination";
import {
  useCreateProduct,
  useDeleteProduct,
  useProductSummary,
  useProducts,
  useUpdateProduct,
  useAdjustStock,
} from "../hooks/use-products";
import { useScrollHeader } from "../hooks/use-scroll-header";
import { api } from "../services/api";
import type {
  AdjustStockPayload,
  ProductCategory,
  ProductItem,
  ProductPayload,
  ProductStatus,
  ProductUnit,
} from "../services/product-service";

const categoryOptions: DropdownOption<ProductCategory | "all">[] = [
  "Makanan",
  "Pasir & Kandang",
  "Perawatan",
  "Aksesoris",
  "Vitamin & Obat",
  "Lainnya",
].map((value) => ({ value: value as ProductCategory, label: value }));
categoryOptions.unshift({ value: "all", label: "Semua Kategori" });
const productCategoryOptions = categoryOptions.filter(
  (item): item is DropdownOption<ProductCategory> => item.value !== "all",
);
const statusOptions: DropdownOption<ProductStatus | "all">[] = [
  { value: "all", label: "Semua Status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];
const productStatusOptions: DropdownOption<ProductStatus>[] = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];
const unitOptions: DropdownOption<ProductUnit>[] = [
  { value: "pcs", label: "Pcs" },
  { value: "kg", label: "Kg" },
  { value: "pack", label: "Pack" },
];
const detailTabs = ["Informasi", "Stok", "Riwayat"] as const;
const MAX_PRODUCT_PHOTO_SIZE = 2 * 1024 * 1024;
const PRODUCT_PHOTO_SIZE_MESSAGE =
  "Maaf foto Anda melebihi 2MB. Silakan pilih foto yang lebih kecil.";

type DetailTab = (typeof detailTabs)[number];

function getApiOrigin() {
  const baseUrl = api.defaults.baseURL ?? "http://localhost:3000/api/v1";
  return baseUrl.replace(/\/api\/v1\/?$/, "");
}

function getProductPhotoPath(
  product?: Pick<ProductItem, "foto_url" | "foto_produk">,
) {
  return product?.foto_produk || product?.foto_url || "";
}

function toPublicAssetUrl(path?: string) {
  if (!path) return "";
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${getApiOrigin()}${path.startsWith("/") ? path : `/${path}`}`;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value?: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function ProductThumb({
  product,
  className = "h-12 w-12 rounded-[10px]",
}: {
  product: ProductItem;
  className?: string;
}) {
  const photoUrl = toPublicAssetUrl(getProductPhotoPath(product));
  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden bg-[#f1f0ff] text-xl ${className}`}
    >
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={product.nama_produk}
          className="h-full w-full object-cover"
        />
      ) : (
        "📦"
      )}
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: ProductItem["stockStatus"] | ProductStatus;
}) {
  const tone =
    status === "Habis" || status === "inactive"
      ? "bg-[#ffe1df] text-[#ff3b35]"
      : status === "Stok Rendah"
        ? "bg-[#fff0cf] text-[#f08a00]"
        : "bg-[#daf6e4] text-[#19a55a]";
  const label =
    status === "active" ? "Aktif" : status === "inactive" ? "Nonaktif" : status;
  return (
    <span
      className={`inline-flex w-max rounded-full px-3 py-1 text-[12px] font-extrabold ${tone}`}
    >
      {label}
    </span>
  );
}

function StockAdjustModal({
  product,
  onClose,
}: {
  product: ProductItem;
  onClose: () => void;
}) {
  const adjustStock = useAdjustStock();
  const [type, setType] = useState<AdjustStockPayload["type"]>("add");
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");

  const previewStock =
    type === "add" ? product.stok + qty : product.stok - qty;
  const isInvalid = qty < 1 || previewStock < 0;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isInvalid) return;
    await adjustStock.mutateAsync({
      id: product.id,
      payload: { type, qty, note: note.trim() || undefined },
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="flex max-h-[88dvh] w-full max-w-[420px] flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-h-[92dvh] sm:rounded-[24px]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-[10px] bg-[#f1ecff] text-[#6100e8]">
              <PackagePlus size={20} />
            </div>
            <div>
              <h3 className="text-[16px] font-extrabold tracking-[-0.03em]">
                Update Stok
              </h3>
              <p className="mt-0.5 max-w-[220px] truncate text-[12px] font-semibold text-[#6b7280]">
                {product.nama_produk}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full hover:bg-[#f4f6fb]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="rounded-[16px] bg-[#f7f8fb] px-5 py-4">
            <p className="text-[12px] font-bold text-[#6b7280]">
              Stok Saat Ini
            </p>
            <p className="mt-1 text-[28px] font-extrabold tracking-[-0.04em] text-[#6100e8]">
              {product.stok}{" "}
              <span className="text-[14px] uppercase">{product.satuan}</span>
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[#6b7280]">
              Minimum stok: {product.stok_minimum}
            </p>
          </div>

          {/* Mode toggle */}
          <div>
            <p className="mb-2 text-[13px] font-extrabold">Tipe Penyesuaian</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType("add")}
                className={`flex items-center justify-center gap-2 rounded-full border py-2.5 text-[13px] font-extrabold transition ${type === "add"
                  ? "border-[#6100e8] bg-[#f1ecff] text-[#6100e8]"
                  : "border-[#dde2ec] text-[#6b7280] hover:bg-[#f7f8fb]"
                  }`}
              >
                <Plus size={15} /> Tambah Stok
              </button>
              <button
                type="button"
                onClick={() => setType("subtract")}
                className={`flex items-center justify-center gap-2 rounded-full border py-2.5 text-[13px] font-extrabold transition ${type === "subtract"
                  ? "border-[#ff4040] bg-[#ffe1df] text-[#ff4040]"
                  : "border-[#dde2ec] text-[#6b7280] hover:bg-[#f7f8fb]"
                  }`}
              >
                <Minus size={15} /> Kurangi Stok
              </button>
            </div>
          </div>

          {/* Jumlah */}
          <label className="block text-[13px] font-extrabold">
            Jumlah
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                disabled={qty <= 1}
                onClick={() => setQty((q) => q - 1)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#dde2ec] text-[#6b7280] hover:bg-[#f7f8fb] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus size={15} />
              </button>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="h-10 w-full rounded-full border border-[#dde2ec] px-4 text-center text-[15px] font-extrabold outline-none focus:border-[#6a2cff]"
              />
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#dde2ec] text-[#6b7280] hover:bg-[#f7f8fb] cursor-pointer"
              >
                <Plus size={15} />
              </button>
            </div>
          </label>

          {/* Preview */}
          <div
            className={`rounded-[12px] px-4 py-3 text-[13px] font-bold ${isInvalid
              ? "bg-[#ffe1df] text-[#ff3b35]"
              : "bg-[#daf6e4] text-[#19a55a]"
              }`}
          >
            {isInvalid
              ? `Stok tidak bisa kurang dari 0`
              : `Stok setelah update: ${previewStock} ${product.satuan}`}
          </div>

          {/* Keterangan */}
          <label className="block text-[13px] font-extrabold">
            Keterangan{" "}
            <span className="font-semibold text-[#6b7280]">(opsional)</span>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Restock dari supplier, koreksi stok..."
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
            />
          </label>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 gap-3 border-t border-[#e7eaf1] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 flex-1 cursor-pointer rounded-full border border-[#dde2ec] text-[13px] font-extrabold"
          >
            Batal
          </button>
          <button
            disabled={isInvalid || adjustStock.isPending}
            className={`h-10 flex-1 rounded-full text-[13px] font-extrabold text-white disabled:opacity-60 ${type === "subtract"
              ? "bg-[#ff3347]"
              : "bg-[linear-gradient(135deg,#7A13F8,#6100E8)]"
              }`}
          >
            {adjustStock.isPending ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}

function CameraModal({
  onCapture,
  onClose,
}: {
  onCapture: (blob: Blob) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => setReady(true);
        }
      })
      .catch(() =>
        setError(
          "Tidak dapat mengakses kamera. Pastikan izin kamera sudah diberikan di browser.",
        ),
      );
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function capture() {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          onCapture(blob);
          onClose();
        }
      },
      "image/jpeg",
      0.92,
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex min-h-0 items-end justify-center overflow-y-auto bg-black/70 p-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="w-full max-w-md overflow-hidden rounded-t-[24px] bg-white shadow-2xl sm:rounded-[24px]">
        <div className="flex items-center justify-between border-b border-[#e1e5ee] px-5 py-4">
          <h3 className="text-[17px] font-extrabold tracking-[-0.02em]">
            Ambil Foto
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full hover:bg-[#f5f6fa]"
          >
            <X size={16} />
          </button>
        </div>
        <div className="relative aspect-video bg-black">
          {error ? (
            <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-[13px] font-semibold text-white">
              {error}
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
          )}
          {!ready && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
            </div>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />
        <div className="flex gap-3 p-4">
          <button
            type="button"
            onClick={onClose}
            className="h-11 flex-1 cursor-pointer rounded-full border border-[#dde2ec] text-[13px] font-extrabold text-[#6b7280] hover:bg-[#f5f6fa]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={capture}
            disabled={!ready}
            className="flex h-11 flex-[2] cursor-pointer items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-[14px] font-extrabold text-white shadow-[0_8px_20px_rgba(97,0,232,0.2)] disabled:opacity-50"
          >
            <Camera size={16} /> Ambil Foto
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductFormModal({
  initial,
  onClose,
}: {
  initial?: ProductItem;
  onClose: () => void;
}) {
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const isEdit = !!initial;

  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>(
    toPublicAssetUrl(getProductPhotoPath(initial)),
  );
  const [uploadError, setUploadError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_PRODUCT_PHOTO_SIZE) {
      setUploadError(PRODUCT_PHOTO_SIZE_MESSAGE);
      e.target.value = "";
      return;
    }
    await uploadBlob(file);
    e.target.value = "";
  }

  async function uploadBlob(blob: Blob | File) {
    if (blob.size > MAX_PRODUCT_PHOTO_SIZE) {
      setUploadError(PRODUCT_PHOTO_SIZE_MESSAGE);
      return;
    }

    setUploading(true);
    setUploadError("");
    const localPreviewUrl = URL.createObjectURL(blob);
    setPreviewUrl(localPreviewUrl);
    try {
      const fd = new FormData();
      fd.append("file", blob, blob instanceof File ? blob.name : "camera-capture.jpg");
      const res = await api.post<{
        success: boolean;
        data: { path?: string; url?: string };
      }>("/uploads", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const photoPath = res.data.data.path ?? res.data.data.url ?? "";
      update("foto_produk", photoPath);
      update("foto_url", photoPath);
      setPreviewUrl(toPublicAssetUrl(photoPath));
    } catch {
      setUploadError("Gagal upload foto. Coba lagi.");
    } finally {
      URL.revokeObjectURL(localPreviewUrl);
      setUploading(false);
    }
  }

  const [form, setForm] = useState<ProductPayload>({
    nama_produk: initial?.nama_produk ?? "",
    barcode: initial?.barcode ?? "",
    kategori: initial?.kategori ?? "Makanan",
    harga_jual: initial?.harga_jual ?? 0,
    harga_beli: initial?.harga_beli ?? 0,
    stok: initial?.stok ?? 0,
    stok_minimum: initial?.stok_minimum ?? 0,
    satuan: initial?.satuan ?? "pcs",
    deskripsi: initial?.deskripsi ?? "",
    foto_url: getProductPhotoPath(initial),
    foto_produk: getProductPhotoPath(initial),
    status: initial?.status ?? "active",
  });
  const update = <K extends keyof ProductPayload>(
    key: K,
    value: ProductPayload[K],
  ) => setForm((current) => ({ ...current, [key]: value }));
  const isPending = createProduct.isPending || updateProduct.isPending;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fotoProduk = form.foto_produk || form.foto_url || "";
    const payload = {
      ...form,
      foto_produk: fotoProduk,
      foto_url: fotoProduk,
      barcode: form.barcode?.trim() || undefined,
    };
    if (initial) await updateProduct.mutateAsync({ id: initial.id, payload });
    else await createProduct.mutateAsync(payload);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="flex max-h-[88dvh] w-full max-w-full flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-h-[92dvh] sm:max-w-[520px] sm:rounded-[24px] md:max-w-[760px]"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[18px] font-extrabold tracking-[-0.03em]">
              {isEdit ? "Edit Produk" : "Tambah Produk"}
            </h3>
            <p className="mt-1 text-[13px] font-medium text-[#6b7280]">
              Kode produk dibuat otomatis dan tidak bisa diedit.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f4f6fb]"
          >
            <X size={17} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block text-[13px] font-extrabold">
              Kode Produk
              <input
                readOnly
                value={initial?.kode_produk ?? "Otomatis saat disimpan"}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] bg-[#f7f8fb] px-4 text-[13px] font-bold text-[#6b7280] outline-none"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Barcode
              <input
                value={form.barcode ?? ""}
                onChange={(event) => update("barcode", event.target.value)}
                placeholder="Kosongkan untuk auto-generate"
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold md:col-span-2">
              Nama Produk <span className="text-red-500">*</span>
              <input
                required
                value={form.nama_produk}
                onChange={(event) => update("nama_produk", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Kategori
              <div className="mt-2">
                <AppDropdown
                  value={form.kategori}
                  options={productCategoryOptions}
                  onChange={(value) => update("kategori", value)}
                />
              </div>
            </label>
            <label className="block text-[13px] font-extrabold">
              Satuan
              <div className="mt-2">
                <AppDropdown
                  value={form.satuan}
                  options={unitOptions}
                  onChange={(value) => update("satuan", value)}
                />
              </div>
            </label>
            <label className="block text-[13px] font-extrabold">
              Harga Beli
              <div className="mt-2">
                <CurrencyInput
                  value={form.harga_beli}
                  onChange={(value) => update("harga_beli", value)}
                  className="h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
                />
              </div>
            </label>
            <label className="block text-[13px] font-extrabold">
              Harga Jual
              <div className="mt-2">
                <CurrencyInput
                  value={form.harga_jual}
                  onChange={(value) => update("harga_jual", value)}
                  className="h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
                />
              </div>
            </label>
            <label className="block text-[13px] font-extrabold">
              Stok Awal / Stok
              <NumberInput
                value={form.stok}
                onChange={(value) => update("stok", value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Stok Minimum
              <NumberInput
                value={form.stok_minimum ?? 0}
                onChange={(value) => update("stok_minimum", value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            {isEdit && (
              <label className="block text-[13px] font-extrabold">
                Status
                <div className="mt-2">
                  <AppDropdown
                    value={form.status ?? "active"}
                    options={productStatusOptions}
                    onChange={(value) => update("status", value)}
                  />
                </div>
              </label>
            )}
            <div className="md:col-span-2">
              <p className="mb-2 text-[13px] font-extrabold">
                Foto Produk{" "}
                <span className="font-semibold text-[#6b7280]">(Opsional)</span>
              </p>
              <div className="flex items-start gap-4 rounded-2xl border border-[#e7eaf1] bg-[#f8f9fc] p-4">
                {/* Preview */}
                <div className="relative h-[100px] w-[100px] shrink-0 overflow-hidden rounded-xl border border-[#e0e4ef] bg-white shadow-sm">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Foto produk"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1">
                      <Package size={26} className="text-[#c4c9d8]" />
                      <span className="text-[10px] font-semibold text-[#c4c9d8]">Belum ada foto</span>
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    </div>
                  )}
                </div>
                {/* Actions */}
                <div className="flex min-w-0 flex-1 flex-col justify-start gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                      className="flex h-9 items-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-4 text-[12px] font-extrabold text-white shadow-[0_4px_12px_rgba(97,0,232,0.2)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      <ImagePlus size={14} /> Pilih dari File
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCamera(true)}
                      disabled={uploading}
                      className="flex h-9 items-center gap-2 rounded-full bg-[linear-gradient(135deg,#f97316,#ea580c)] px-4 text-[12px] font-extrabold text-white shadow-[0_4px_12px_rgba(249,115,22,0.2)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      <Camera size={14} /> Ambil dari Kamera
                    </button>
                    {(previewUrl || form.foto_produk || form.foto_url) && (
                      <button
                        type="button"
                        onClick={() => {
                          update("foto_produk", "");
                          update("foto_url", "");
                          setPreviewUrl("");
                          setUploadError("");
                        }}
                        className="flex h-9 items-center gap-1.5 rounded-full border border-[#fecaca] px-4 text-[12px] font-extrabold text-[#dc2626] hover:bg-[#fff5f5] cursor-pointer"
                      >
                        <X size={13} /> Hapus
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-[#9ca3af]">
                    Format: JPG, PNG, WebP. Maksimal 2MB. Disarankan rasio
                    1:1 (persegi).
                  </p>
                  {uploadError && (
                    <p className="text-[12px] font-semibold text-red-500">{uploadError}</p>
                  )}
                </div>
              </div>
              {/* Hidden file input */}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              {showCamera && (
                <CameraModal
                  onCapture={(blob) => {
                    void uploadBlob(blob);
                  }}
                  onClose={() => setShowCamera(false)}
                />
              )}
            </div>
            <label className="block text-[13px] font-extrabold md:col-span-2">
              Deskripsi
              <textarea
                value={form.deskripsi ?? ""}
                onChange={(event) => update("deskripsi", event.target.value)}
                className="mt-2 min-h-24 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
          </div>
        </div>
        <div className="flex shrink-0 justify-end gap-3 border-t border-[#e7eaf1] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full border border-[#dde2ec] px-6 text-[13px] font-extrabold"
          >
            Batal
          </button>
          <button
            disabled={isPending}
            className="h-10 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-7 text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            {isPending ? "Menyimpan..." : "Simpan Produk"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProductsPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState<ProductCategory | "all">("all");
  const [status, setStatus] = useState<ProductStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState("10");
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    null,
  );
  const [modalProduct, setModalProduct] = useState<
    ProductItem | null | undefined
  >(undefined);
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);
  const [stockAdjustTarget, setStockAdjustTarget] =
    useState<ProductItem | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>("Informasi");
  const productsQuery = useProducts({
    search: search || undefined,
    kategori: kategori === "all" ? undefined : kategori,
    status: status === "all" ? undefined : status,
  });
  const summaryQuery = useProductSummary();
  const products = useMemo(
    () => productsQuery.data ?? [],
    [productsQuery.data],
  );
  const summary = summaryQuery.data ?? {
    total: 0,
    active: 0,
    lowStock: 0,
    outOfStock: 0,
    categories: 0,
  };
  const totalPages = Math.max(1, Math.ceil(products.length / Number(pageSize)));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = useMemo(
    () =>
      products.slice(
        (safePage - 1) * Number(pageSize),
        safePage * Number(pageSize),
      ),
    [products, safePage, pageSize],
  );
  const detail = selectedProduct
    ? (products.find((product) => product.id === selectedProduct.id) ??
      selectedProduct)
    : null;
  const deleteProduct = useDeleteProduct();
  const activePercent = summary.total
    ? Math.round((summary.active / summary.total) * 1000) / 10
    : 0;

  function resetFilters(next?: () => void) {
    setPage(1);
    next?.();
  }
  async function confirmDelete() {
    if (!deleteTarget) return;
    await deleteProduct.mutateAsync(deleteTarget.id);
    if (selectedProduct?.id === deleteTarget.id) setSelectedProduct(null);
    setDeleteTarget(null);
  }

  const cards = [
    {
      title: "Total Produk",
      value: summary.total,
      note: "Semua produk",
      icon: Boxes,
      tone: "bg-[#f1ecff] text-[#642cff]",
    },
    {
      title: "Produk Aktif",
      value: summary.active,
      note: `${activePercent}% dari total`,
      icon: Tag,
      tone: "bg-[#defbe8] text-[#18a957]",
    },
    {
      title: "Stok Rendah",
      value: summary.lowStock,
      note: "Perlu restock",
      icon: Package,
      tone: "bg-[#fff2de] text-[#ff9d13]",
    },
    {
      title: "Produk Habis",
      value: summary.outOfStock,
      note: "Stok 0",
      icon: XCircle,
      tone: "bg-[#ffe1df] text-[#ff3b35]",
    },
    {
      title: "Total Kategori",
      value: summary.categories,
      note: "Kategori produk",
      icon: Grid2X2,
      tone: "bg-[#e5f3ff] text-[#1b87ff]",
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white shadow-none"}`}
      >
        <div className="min-w-0">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">
            Produk
          </h2>
          <p className="mt-1 text-[12px] font-medium text-[#4f5875]">
            Kelola data produk yang dijual di petshop
          </p>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 md:w-auto md:justify-end">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[10px] border border-[#dde2ec] bg-white px-4 text-[#8a91a1] sm:min-w-[200px] sm:flex-initial md:w-[320px]">
            <Search size={16} className="shrink-0" />
            <input
              value={search}
              onChange={(event) =>
                resetFilters(() => setSearch(event.target.value))
              }
              placeholder="Cari nama produk, kategori, atau barcode..."
              className="min-w-0 flex-1 bg-transparent text-[12px] font-semibold outline-none"
            />
          </label>
          <button type="button" className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[#dde2ec] bg-white px-4 text-[13px] font-bold text-[#5b2eff] sm:w-auto">
            <Import size={16} />
            Import Produk
          </button>
          <button
            type="button"
            onClick={() => setModalProduct(null)}
            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] sm:w-auto"
          >
            <Plus size={17} />
            Tambah Produk
          </button>
        </div>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner">
        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <section
                key={card.title}
                className="rounded-[16px] border border-[#e1e5ee] bg-white p-5 shadow-[0_12px_30px_rgba(18,24,48,0.03)]"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`grid h-11 w-11 place-items-center rounded-[10px] ${card.tone}`}
                  >
                    <Icon size={22} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#4f5875]">
                      {card.title}
                    </p>
                    <p className="mt-1 text-[24px] font-extrabold tracking-[-0.04em]">
                      {card.value}
                    </p>
                    <p className="mt-3 text-[12px] font-medium text-[#4f5875]">
                      {card.note}
                    </p>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
        <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,34%)] 2xl:grid-cols-[minmax(0,1fr)_350px]">
          <section className="flex min-h-[620px] min-w-0 flex-col overflow-hidden rounded-[18px] border border-[#e1e5ee] bg-white p-4 shadow-[0_16px_40px_rgba(18,24,48,0.04)] sm:p-5">
            <div className="flex min-w-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <label className="flex h-10 min-w-0 w-full items-center gap-2 rounded-[10px] border border-[#dde2ec] bg-white px-4 text-[#8a91a1] xl:w-[360px] xl:flex-initial">
                <Search size={15} className="shrink-0" />
                <input
                  value={search}
                  onChange={(event) =>
                    resetFilters(() => setSearch(event.target.value))
                  }
                  placeholder="Cari produk..."
                  className="min-w-0 flex-1 bg-transparent text-[12px] font-semibold outline-none"
                />
              </label>
              <div className="flex min-w-0 w-full flex-wrap gap-3 xl:w-auto">
                <div className="min-w-0 w-full sm:w-44">
                  <AppDropdown
                    value={kategori}
                    options={categoryOptions}
                    onChange={(value) => resetFilters(() => setKategori(value))}
                  />
                </div>
                <div className="min-w-0 w-full sm:w-40">
                  <AppDropdown
                    value={status}
                    options={statusOptions}
                    onChange={(value) => resetFilters(() => setStatus(value))}
                  />
                </div>
              </div>
            </div>
            <div className="admin-table-x -mx-1 mt-4 flex-1 min-h-0 px-1 sm:mx-0 sm:px-0">
              <table className="min-w-[920px] w-full border-separate border-spacing-0 text-left">
                <thead>
                  <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                    {[
                      "Produk",
                      "Kategori",
                      "Harga Jual",
                      "Stok",
                      "Status",
                      "Aksi",
                    ].map((head, index) => (
                      <th
                        key={head}
                        className={`px-4 py-4 ${index === 0 ? "rounded-l-full" : ""} ${index === 5 ? "rounded-r-full text-right" : ""}`}
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pagedProducts.map((product) => (
                    <tr
                      key={product.id}
                      onClick={() => {
                        setSelectedProduct(product);
                        setDetailTab("Informasi");
                      }}
                      className="group cursor-pointer"
                    >
                      <td
                        className={`rounded-l-[22px] border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === product.id ? "bg-[#faf8ff]" : ""}`}
                      >
                        <div className="flex items-center gap-3">
                          <ProductThumb product={product} />
                          <div>
                            <p className="text-[13px] font-extrabold">
                              {product.nama_produk}
                            </p>
                            <p className="mt-1 text-[11px] font-semibold text-[#6b7280]">
                              Barcode: {product.barcode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td
                        className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === product.id ? "bg-[#faf8ff]" : ""}`}
                      >
                        {product.kategori}
                      </td>
                      <td
                        className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-extrabold transition group-hover:bg-[#faf8ff] ${detail?.id === product.id ? "bg-[#faf8ff]" : ""}`}
                      >
                        {formatCurrency(product.harga_jual)}
                      </td>
                      <td
                        className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-bold transition group-hover:bg-[#faf8ff] ${detail?.id === product.id ? "bg-[#faf8ff]" : ""}`}
                      >
                        {product.stok}
                      </td>
                      <td
                        className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === product.id ? "bg-[#faf8ff]" : ""}`}
                      >
                        <StatusBadge status={product.stockStatus} />
                      </td>
                      <td
                        className={`rounded-r-[22px] border-b border-[#edf0f5] px-4 py-4 text-right transition group-hover:bg-[#faf8ff] ${detail?.id === product.id ? "bg-[#faf8ff]" : ""}`}
                      >
                        <div className="flex items-center justify-end gap-3">
                          <button
                            title="Update Stok"
                            onClick={(event) => {
                              event.stopPropagation();
                              setStockAdjustTarget(product);
                            }}
                            className="cursor-pointer text-[#19a55a]"
                          >
                            <PackagePlus size={17} />
                          </button>
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              setModalProduct(product);
                            }}
                            className="cursor-pointer text-[#6100e8]"
                          >
                            <Edit3 size={17} />
                          </button>
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              setDeleteTarget(product);
                            }}
                            className="cursor-pointer text-[#ff4040]"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {productsQuery.isLoading && (
                <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                  Memuat produk...
                </p>
              )}
              {!productsQuery.isLoading && products.length === 0 && (
                <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                  Belum ada data produk.
                </p>
              )}
            </div>
            {products.length > 0 && (
              <TablePagination
                page={safePage}
                totalPages={totalPages}
                pageSize={pageSize}
                totalItems={products.length}
                onPageChange={setPage}
                onPageSizeChange={(value) => {
                  setPageSize(value);
                  setPage(1);
                }}
              />
            )}
          </section>
          <aside className="min-w-0 rounded-[18px] border border-[#e1e5ee] bg-white shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
            <div className="flex items-center justify-between px-5 py-4">
              <h3 className="text-[16px] font-extrabold">Detail Produk</h3>
              {detail && (
                <button onClick={() => setSelectedProduct(null)}>
                  <X size={17} />
                </button>
              )}
            </div>
            {!detail ? (
              <div className="px-5 py-12 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#f1ecff] text-[#6100e8]">
                  <Package size={24} />
                </div>
                <p className="mt-4 text-[13px] font-bold">Pilih produk dulu</p>
                <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                  Klik row produk untuk melihat detailnya.
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-start gap-4 border-t border-[#eef1f6] px-5 py-5">
                  <ProductThumb
                    product={detail}
                    className="h-16 w-16 rounded-[14px] text-3xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[17px] font-extrabold">
                        {detail.nama_produk}
                      </p>
                      <StatusBadge status={detail.status} />
                    </div>
                    <p className="mt-1 text-[12px] font-semibold text-[#4f5875]">
                      {detail.kategori} • Stok: {detail.stok}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-[#4f5875]">
                      Barcode: {detail.barcode}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 border-y border-[#eef1f6] px-5 py-2">
                  {detailTabs.map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setDetailTab(tab)}
                      className={`rounded-full px-3 py-2 text-[12px] font-extrabold ${detailTab === tab ? "bg-[#f1ecff] text-[#6100e8]" : "text-[#6b7280]"}`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <div className="px-5 py-5">
                  {detailTab === "Informasi" && (
                    <div className="space-y-4 text-[12px]">
                      <p>
                        <span className="font-bold text-[#6b7280]">
                          Kode Produk
                        </span>
                        <br />
                        <span className="font-extrabold">
                          {detail.kode_produk}
                        </span>
                      </p>
                      <p>
                        <span className="font-bold text-[#6b7280]">
                          Kategori
                        </span>
                        <br />
                        <span className="inline-flex rounded-[7px] bg-[#f1ecff] px-2 py-1 font-bold text-[#6100e8]">
                          {detail.kategori}
                        </span>
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <p>
                          <span className="font-bold text-[#6b7280]">
                            Harga Beli
                          </span>
                          <br />
                          <span className="font-extrabold">
                            {formatCurrency(detail.harga_beli)}
                          </span>
                        </p>
                        <p>
                          <span className="font-bold text-[#6b7280]">
                            Harga Jual
                          </span>
                          <br />
                          <span className="font-extrabold">
                            {formatCurrency(detail.harga_jual)}
                          </span>
                        </p>
                        <p>
                          <span className="font-bold text-[#6b7280]">
                            Satuan
                          </span>
                          <br />
                          <span className="font-extrabold uppercase">
                            {detail.satuan}
                          </span>
                        </p>
                        <p>
                          <span className="font-bold text-[#6b7280]">
                            Stok Minimum
                          </span>
                          <br />
                          <span className="font-extrabold">
                            {detail.stok_minimum}
                          </span>
                        </p>
                      </div>
                      <p>
                        <span className="font-bold text-[#6b7280]">
                          Deskripsi
                        </span>
                        <br />
                        <span className="mt-2 block rounded-[12px] bg-[#f7f8fb] p-3 font-semibold leading-relaxed">
                          {detail.deskripsi || "-"}
                        </span>
                      </p>
                    </div>
                  )}
                  {detailTab === "Stok" && (
                    <div className="space-y-3">
                      <div className="rounded-[16px] bg-[#f7f8fb] p-4">
                        <p className="text-[12px] font-bold text-[#6b7280]">
                          Stok Saat Ini
                        </p>
                        <p className="mt-1 text-[28px] font-extrabold text-[#6100e8]">
                          {detail.stok}{" "}
                          <span className="text-[14px] uppercase">
                            {detail.satuan}
                          </span>
                        </p>
                        <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                          Minimum: {detail.stok_minimum}
                        </p>
                      </div>
                      <StatusBadge status={detail.stockStatus} />
                      <button
                        onClick={() => setStockAdjustTarget(detail)}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] py-2.5 text-[13px] font-extrabold text-white"
                      >
                        <PackagePlus size={15} /> Update Stok
                      </button>
                    </div>
                  )}
                  {detailTab === "Riwayat" && (
                    <div className="max-h-[260px] space-y-3 overflow-y-auto pr-1">
                      {detail.stockHistory?.length ? (
                        detail.stockHistory
                          .slice()
                          .reverse()
                          .map((item, index) => (
                            <div
                              key={`${item.createdAt}-${index}`}
                              className="rounded-[14px] border border-[#edf0f5] p-3"
                            >
                              <div className="flex items-center justify-between">
                                <p className="text-[12px] font-extrabold capitalize">
                                  {item.type}
                                </p>
                                <p
                                  className={`text-[12px] font-extrabold ${item.delta >= 0 ? "text-[#19a55a]" : "text-[#ff3b35]"}`}
                                >
                                  {item.delta >= 0 ? "+" : ""}
                                  {item.delta}
                                </p>
                              </div>
                              <p className="mt-1 text-[11px] font-semibold text-[#6b7280]">
                                {item.qtyBefore} → {item.qtyAfter} •{" "}
                                {formatDate(item.createdAt)}
                              </p>
                              <p className="mt-1 text-[11px] font-semibold text-[#6b7280]">
                                {item.note}
                              </p>
                            </div>
                          ))
                      ) : (
                        <p className="text-[12px] font-semibold text-[#6b7280]">
                          Belum ada riwayat stok.
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 border-t border-[#eef1f6] px-5 py-4">
                  <button
                    onClick={() => setModalProduct(detail)}
                    className="h-10 rounded-full border border-[#6100e8] text-[12px] font-extrabold text-[#6100e8]"
                  >
                    Edit Produk
                  </button>
                  <button
                    onClick={() => setDeleteTarget(detail)}
                    className="h-10 rounded-full border border-[#ff4040] text-[12px] font-extrabold text-[#ff4040]"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
        </div>
      </div>
      {stockAdjustTarget && (
        <StockAdjustModal
          product={stockAdjustTarget}
          onClose={() => setStockAdjustTarget(null)}
        />
      )}
      {modalProduct !== undefined && (
        <ProductFormModal
          initial={modalProduct ?? undefined}
          onClose={() => setModalProduct(undefined)}
        />
      )}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
          <div className="w-full max-w-full max-h-[90dvh] overflow-y-auto rounded-t-[22px] bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-h-none sm:max-w-[320px] sm:rounded-[22px] md:max-w-[380px]">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#ffe1df] text-[#ff3347]">
              <Trash2 size={22} />
            </div>
            <h3 className="mt-4 text-center text-[18px] font-extrabold">
              Hapus Produk?
            </h3>
            <p className="mt-2 text-center text-[13px] font-medium text-[#6b7280]">
              Produk{" "}
              <span className="font-bold text-[#111827]">
                {deleteTarget.nama_produk}
              </span>{" "}
              akan soft delete dengan status_delete true.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="h-10 flex-1 rounded-full border border-[#dde2ec] text-[13px] font-extrabold"
              >
                Batal
              </button>
              <button
                disabled={deleteProduct.isPending}
                onClick={() => {
                  void confirmDelete();
                }}
                className="h-10 flex-1 rounded-full bg-[#ff3347] text-[13px] font-extrabold text-white disabled:opacity-60"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
