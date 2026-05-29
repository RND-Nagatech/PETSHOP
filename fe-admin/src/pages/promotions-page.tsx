import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Megaphone,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { NumberInput } from "../components/ui/number-input";
import { TablePagination } from "../components/ui/table-pagination";
import {
  useBanners,
  useCreateBanner,
  useDeleteBanner,
  useUpdateBanner,
} from "../hooks/use-banners";
import { useScrollHeader } from "../hooks/use-scroll-header";
import { api } from "../services/api";
import type {
  BannerCtaType,
  BannerItem,
  BannerPayload,
  BannerStatus,
} from "../services/banner-service";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const IMAGE_SIZE_MESSAGE =
  "Maaf foto Anda melebihi 2MB. Silakan pilih foto yang lebih kecil.";

const ctaOptions: DropdownOption<BannerCtaType>[] = [
  { value: "none", label: "Tanpa Target" },
  { value: "product", label: "Produk" },
  { value: "service", label: "Layanan" },
  { value: "category", label: "Kategori" },
  { value: "url", label: "URL" },
];

const statusOptions: DropdownOption<BannerStatus>[] = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

function getApiOrigin() {
  const baseUrl = api.defaults.baseURL ?? "http://localhost:3000/api/v1";
  return baseUrl.replace(/\/api\/v1\/?$/, "");
}

function toPublicAssetUrl(path?: string) {
  if (!path) return "";
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${getApiOrigin()}${path.startsWith("/") ? path : `/${path}`}`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getBannerDisplayStatus(
  banner: Pick<BannerItem, "status" | "starts_at" | "ends_at">,
) {
  const now = new Date();
  if (banner.status === "inactive") return "inactive";
  if (banner.starts_at && new Date(banner.starts_at) > now) return "scheduled";
  if (banner.ends_at && new Date(banner.ends_at) < now) return "expired";
  return "active";
}

function BannerStatusBadge({
  banner,
}: {
  banner: Pick<BannerItem, "status" | "starts_at" | "ends_at">;
}) {
  const displayStatus = getBannerDisplayStatus(banner);
  const style: Record<string, string> = {
    active: "bg-[#dafadf] text-[#20b455]",
    scheduled: "bg-[#e7f2ff] text-[#2f8cff]",
    expired: "bg-[#fff0cf] text-[#ff9900]",
    inactive: "bg-[#ffe2e2] text-[#ff4040]",
  };
  const label: Record<string, string> = {
    active: "Aktif",
    scheduled: "Terjadwal",
    expired: "Berakhir",
    inactive: "Nonaktif",
  };
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold ${style[displayStatus]}`}
    >
      {label[displayStatus]}
    </span>
  );
}

function BannerFormModal({
  banner,
  onClose,
}: {
  banner?: BannerItem | null;
  onClose: () => void;
}) {
  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(
    toPublicAssetUrl(banner?.image_path),
  );
  const [form, setForm] = useState<BannerPayload>({
    title: banner?.title ?? "",
    subtitle: banner?.subtitle ?? "",
    image_path: banner?.image_path ?? "",
    cta_text: banner?.cta_text ?? "",
    cta_type: banner?.cta_type ?? "none",
    cta_target: banner?.cta_target ?? "",
    sort_order: banner?.sort_order ?? 0,
    starts_at: banner?.starts_at ? banner.starts_at.slice(0, 10) : "",
    ends_at: banner?.ends_at ? banner.ends_at.slice(0, 10) : "",
    status: banner?.status ?? "active",
  });
  const isEditing = Boolean(banner);
  const isPending = createBanner.isPending || updateBanner.isPending;

  const update = <K extends keyof BannerPayload>(
    field: K,
    value: BannerPayload[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  async function uploadFile(file: File) {
    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError(IMAGE_SIZE_MESSAGE);
      return;
    }
    setUploading(true);
    setUploadError("");
    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    try {
      const fd = new FormData();
      fd.append("file", file, file.name);
      const response = await api.post<{
        data: { path?: string; url?: string };
      }>("/uploads", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const imagePath = response.data.data.path ?? response.data.data.url ?? "";
      update("image_path", imagePath);
      setPreviewUrl(toPublicAssetUrl(imagePath));
    } catch {
      setUploadError("Gagal upload foto. Coba lagi.");
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: BannerPayload = {
      ...form,
      subtitle: form.subtitle?.trim() || undefined,
      cta_text: form.cta_text?.trim() || undefined,
      cta_target: form.cta_target?.trim() || undefined,
      starts_at: form.starts_at || undefined,
      ends_at: form.ends_at || undefined,
    };
    if (isEditing && banner)
      await updateBanner.mutateAsync({ id: banner.id, payload });
    else await createBanner.mutateAsync(payload);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="flex max-h-[88dvh] w-full max-w-full flex-col overflow-hidden rounded-t-[26px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-h-[92dvh] sm:max-w-[520px] sm:rounded-[26px] md:max-w-[780px]"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[20px] font-extrabold tracking-[-0.04em]">
              {isEditing ? "Edit Banner Promo" : "Tambah Banner Promo"}
            </h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Banner ini akan dipakai untuk beranda aplikasi Flutter.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-[#f4f6fb]"
          >
            <X size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block text-[13px] font-extrabold md:col-span-2">
              Judul Banner <span className="text-red-500">*</span>
              <input
                required
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                placeholder="Diskon Spesial Untuk Kamu!"
              />
            </label>
            <label className="block text-[13px] font-extrabold md:col-span-2">
              Subtitle / Deskripsi
              <textarea
                value={form.subtitle}
                onChange={(e) => update("subtitle", e.target.value)}
                className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                placeholder="Hingga 30% untuk semua produk pilihan"
              />
            </label>
            <div className="md:col-span-2">
              <p className="mb-2 text-[13px] font-extrabold">
                Gambar Banner <span className="text-red-500">*</span>
              </p>
              <div className="flex items-start gap-4 rounded-[20px] border border-[#e7eaf1] bg-[#f8f9fc] p-4">
                <div className="relative h-[110px] w-[190px] shrink-0 overflow-hidden rounded-[18px] border border-[#e0e4ef] bg-white shadow-sm">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Banner"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-[#c4c9d8]">
                      <Megaphone size={30} />
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 grid place-items-center bg-black/40">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    </div>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex h-10 w-max items-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white"
                  >
                    <ImagePlus size={15} /> Pilih Gambar
                  </button>
                  <p className="text-[11px] font-semibold text-[#9ca3af]">
                    Format JPG, PNG, WebP. Maksimal 2MB. Disarankan rasio
                    landscape.
                  </p>
                  {uploadError && (
                    <p className="text-[12px] font-semibold text-red-500">
                      {uploadError}
                    </p>
                  )}
                  {form.image_path && (
                    <button
                      type="button"
                      onClick={() => {
                        update("image_path", "");
                        setPreviewUrl("");
                        setUploadError("");
                      }}
                      className="w-max text-[12px] font-extrabold text-[#ff4040]"
                    >
                      Hapus gambar
                    </button>
                  )}
                </div>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadFile(file);
                  e.target.value = "";
                }}
              />
            </div>
            <label className="block text-[13px] font-extrabold">
              CTA Text
              <input
                value={form.cta_text}
                onChange={(e) => update("cta_text", e.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                placeholder="Belanja Sekarang"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              CTA Type
              <div className="mt-2">
                <AppDropdown
                  value={form.cta_type ?? "none"}
                  options={ctaOptions}
                  onChange={(v) => update("cta_type", v)}
                />
              </div>
            </label>
            <label className="block text-[13px] font-extrabold">
              CTA Target
              <input
                value={form.cta_target}
                onChange={(e) => update("cta_target", e.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                placeholder="ID produk/kategori atau URL"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Urutan Tampil
              <NumberInput
                value={form.sort_order ?? 0}
                onChange={(v) => update("sort_order", v)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Tanggal Mulai
              <input
                type="date"
                value={form.starts_at}
                onChange={(e) => update("starts_at", e.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Tanggal Selesai
              <input
                type="date"
                value={form.ends_at}
                onChange={(e) => update("ends_at", e.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Status
              <div className="mt-2">
                <AppDropdown
                  value={form.status ?? "active"}
                  options={statusOptions}
                  onChange={(v) => update("status", v)}
                />
              </div>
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
            disabled={isPending || !form.image_path}
            className="h-10 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-7 text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            {isPending ? "Menyimpan..." : "Simpan Banner"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function PromotionsPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState("10");
  const [selectedBanner, setSelectedBanner] = useState<BannerItem | null>(null);
  const [modalBanner, setModalBanner] = useState<BannerItem | null | undefined>(
    undefined,
  );
  const [deleteTarget, setDeleteTarget] = useState<BannerItem | null>(null);
  const bannersQuery = useBanners();
  const deleteBanner = useDeleteBanner();
  const banners = useMemo(() => bannersQuery.data ?? [], [bannersQuery.data]);
  const filtered = useMemo(() => {
    const needle = search.toLowerCase();
    return needle
      ? banners.filter((banner) =>
        `${banner.title} ${banner.subtitle} ${banner.cta_target}`
          .toLowerCase()
          .includes(needle),
      )
      : banners;
  }, [banners, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / Number(pageSize)));
  const safePage = Math.min(page, totalPages);
  const pagedBanners = filtered.slice(
    (safePage - 1) * Number(pageSize),
    safePage * Number(pageSize),
  );
  const detail = selectedBanner
    ? (banners.find((banner) => banner.id === selectedBanner.id) ??
      selectedBanner)
    : null;
  const activeCount = banners.filter(
    (banner) => getBannerDisplayStatus(banner) === "active",
  ).length;
  const inactiveCount = banners.filter(
    (banner) => banner.status === "inactive",
  ).length;
  const scheduledCount = banners.filter(
    (banner) => getBannerDisplayStatus(banner) === "scheduled",
  ).length;
  const expiredCount = banners.filter(
    (banner) => getBannerDisplayStatus(banner) === "expired",
  ).length;
  const summaryCards = [
    {
      title: "Total Banner",
      value: banners.length,
      note: "Semua banner promo",
      icon: Megaphone,
      tone: "bg-[#f1ecff] text-[#642cff]",
    },
    {
      title: "Banner Aktif",
      value: activeCount,
      note: banners.length
        ? `${Math.round((activeCount / banners.length) * 100)}% dari total`
        : "Belum ada banner aktif",
      icon: CheckCircle2,
      tone: "bg-[#defbe8] text-[#18a957]",
    },
    {
      title: "Terjadwal",
      value: scheduledCount,
      note: "Belum mulai tampil",
      icon: CalendarDays,
      tone: "bg-[#e7f2ff] text-[#2f8cff]",
    },
    {
      title: "Sudah Berakhir",
      value: expiredCount,
      note: "Perlu dicek ulang",
      icon: XCircle,
      tone: "bg-[#fff0cf] text-[#ff9900]",
    },
    {
      title: "Banner Nonaktif",
      value: inactiveCount,
      note: "Tidak tampil di APK",
      icon: Trash2,
      tone: "bg-[#ffe1df] text-[#ff3b35]",
    },
  ];

  async function confirmDelete() {
    if (!deleteTarget) return;
    await deleteBanner.mutateAsync(deleteTarget.id);
    if (selectedBanner?.id === deleteTarget.id) setSelectedBanner(null);
    setDeleteTarget(null);
  }

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white shadow-none"}`}
      >
        <div className="min-w-0">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">
            Promo & Diskon
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Promo & Diskon
          </p>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 md:w-auto md:justify-end">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[10px] border border-[#dde2ec] bg-white px-4 text-[#8a91a1] sm:min-w-[200px] sm:flex-initial md:w-[320px]">
            <Search size={16} className="shrink-0" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="min-w-0 flex-1 bg-transparent text-[12px] font-semibold outline-none"
              placeholder="Cari banner promo..."
            />
          </label>
          <button
            type="button"
            onClick={() => setModalBanner(null)}
            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] sm:w-auto"
          >
            <Plus size={17} />
            Tambah Banner
          </button>
        </div>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner">
          <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <section
                  key={card.title}
                  className="rounded-[18px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-[14px] ${card.tone}`}
                    >
                      <Icon size={22} />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-[#4f5875]">
                        {card.title}
                      </p>
                      <p className="mt-1 text-[26px] font-extrabold leading-tight tracking-[-0.04em]">
                        {card.value}
                      </p>
                      <p className="mt-2 text-[12px] font-bold text-[#6b7280]">
                        {card.note}
                      </p>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
          <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,34%)] 2xl:grid-cols-[minmax(0,1fr)_360px]">
            <section className="flex min-h-[620px] min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#e1e5ee] bg-white p-4 shadow-[0_16px_40px_rgba(18,24,48,0.04)] sm:p-5">
              <div className="admin-table-x -mx-1 flex-1 min-h-0 px-1 sm:mx-0 sm:px-0">
                <table className="min-w-[920px] w-full border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                      {[
                        "Banner",
                        "CTA",
                        "Periode",
                        "Urutan",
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
                    {pagedBanners.map((banner) => (
                      <tr
                        key={banner.id}
                        onClick={() => setSelectedBanner(banner)}
                        className="group cursor-pointer"
                      >
                        <td
                          className={`rounded-l-[22px] border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === banner.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-14 w-24 overflow-hidden rounded-[12px] bg-[#f1ecff]">
                              {banner.image_path ? (
                                <img
                                  src={toPublicAssetUrl(banner.image_path)}
                                  alt={banner.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : null}
                            </div>
                            <div>
                              <p className="text-[13px] font-extrabold">
                                {banner.title}
                              </p>
                              <p className="mt-1 line-clamp-1 text-[12px] font-semibold text-[#6b7280]">
                                {banner.subtitle || "-"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[12px] font-bold transition group-hover:bg-[#faf8ff] ${detail?.id === banner.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {banner.cta_type}
                          <br />
                          <span className="font-semibold text-[#6b7280]">
                            {banner.cta_text || "-"}
                          </span>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[12px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === banner.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {formatDate(banner.starts_at)} -{" "}
                          {formatDate(banner.ends_at)}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-extrabold transition group-hover:bg-[#faf8ff] ${detail?.id === banner.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {banner.sort_order}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === banner.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <BannerStatusBadge banner={banner} />
                        </td>
                        <td
                          className={`rounded-r-[22px] border-b border-[#edf0f5] px-4 py-4 text-right transition group-hover:bg-[#faf8ff] ${detail?.id === banner.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <div className="flex items-center justify-end gap-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setModalBanner(banner);
                              }}
                              className="text-[#6100e8]"
                            >
                              <Edit3 size={17} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteTarget(banner);
                              }}
                              className="text-[#ff4040]"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {bannersQuery.isLoading && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Memuat banner...
                  </p>
                )}
                {!bannersQuery.isLoading && filtered.length === 0 && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Belum ada banner promo.
                  </p>
                )}
              </div>
              {filtered.length > 0 && (
                <TablePagination
                  page={safePage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={filtered.length}
                  onPageChange={setPage}
                  onPageSizeChange={(v) => {
                    setPageSize(v);
                    setPage(1);
                  }}
                />
              )}
            </section>
            <aside className="min-w-0 rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold">Detail Banner</h3>
                {detail && (
                  <button onClick={() => setSelectedBanner(null)}>
                    <X size={17} />
                  </button>
                )}
              </div>
              {detail ? (
                <div className="mt-5">
                  <div className="overflow-hidden rounded-[18px] bg-[#f1ecff]">
                    <img
                      src={toPublicAssetUrl(detail.image_path)}
                      alt={detail.title}
                      className="h-40 w-full object-cover"
                    />
                  </div>
                  <p className="mt-4 text-[18px] font-extrabold">
                    {detail.title}
                  </p>
                  <p className="mt-2 text-[13px] font-semibold leading-relaxed text-[#6b7280]">
                    {detail.subtitle || "-"}
                  </p>
                  <div className="mt-4 space-y-3 text-[12px]">
                    <p>
                      <span className="font-bold text-[#6b7280]">CTA</span>
                      <br />
                      <span className="font-extrabold">
                        {detail.cta_type} • {detail.cta_text || "-"}
                      </span>
                    </p>
                    <p>
                      <span className="font-bold text-[#6b7280]">Target</span>
                      <br />
                      <span className="font-extrabold">
                        {detail.cta_target || "-"}
                      </span>
                    </p>
                    <p>
                      <span className="font-bold text-[#6b7280]">Periode</span>
                      <br />
                      <span className="font-extrabold">
                        {formatDate(detail.starts_at)} -{" "}
                        {formatDate(detail.ends_at)}
                      </span>
                    </p>
                    <BannerStatusBadge banner={detail} />
                  </div>
                  <button
                    onClick={() => setModalBanner(detail)}
                    className="mt-5 h-10 w-full rounded-full border border-[#6100e8] text-[12px] font-extrabold text-[#6100e8]"
                  >
                    Edit Banner
                  </button>
                </div>
              ) : (
                <div className="mt-12 rounded-[18px] border border-dashed border-[#d9deea] bg-[#fafbff] p-6 text-center">
                  <Megaphone className="mx-auto text-[#6100e8]" size={30} />
                  <p className="mt-4 text-[13px] font-bold">
                    Pilih banner dulu
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-[#6b7280]">
                    Klik salah satu banner di tabel.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
      {modalBanner !== undefined && (
        <BannerFormModal
          banner={modalBanner ?? undefined}
          onClose={() => setModalBanner(undefined)}
        />
      )}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
          <div className="w-full max-w-full max-h-[90dvh] overflow-y-auto rounded-t-[22px] bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-h-none sm:max-w-[320px] sm:rounded-[22px] md:max-w-[380px]">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#ffe1df] text-[#ff3347]">
              <Trash2 size={22} />
            </div>
            <h3 className="mt-4 text-center text-[18px] font-extrabold">
              Hapus Banner?
            </h3>
            <p className="mt-2 text-center text-[13px] font-medium text-[#6b7280]">
              Banner{" "}
              <span className="font-bold text-[#111827]">
                {deleteTarget.title}
              </span>{" "}
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="h-10 flex-1 rounded-full border border-[#dde2ec] text-[13px] font-extrabold"
              >
                Batal
              </button>
              <button
                disabled={deleteBanner.isPending}
                onClick={() => void confirmDelete()}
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
