import { useMemo, useRef, useState, type FormEvent } from "react";
import { AppDropdown } from "../components/ui/app-dropdown";
import { TablePagination } from "../components/ui/table-pagination";
import { CurrencyInput } from "../components/ui/currency-input";
import { NumberInput } from "../components/ui/number-input";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Package,
  Plus,
  Search,
  Scissors,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useScrollHeader } from "../hooks/use-scroll-header";
import {
  useCreateGroomingService,
  useDeactivateGroomingService,
  useGroomingServices,
  useGroomingSummary,
  useUpdateGroomingService,
} from "../hooks/use-groomings";
import { api } from "../services/api";
import type {
  GroomingCategory,
  GroomingPayload,
  GroomingPetType,
  GroomingPricingType,
  GroomingPriceRule,
  GroomingServiceItem,
  GroomingStatus,
} from "../services/grooming-service";

const tabs: Array<"all" | GroomingCategory> = [
  "all",
  "grooming",
  "treatment",
  "addon",
  "package",
];
const detailTabs = ["Informasi", "Harga", "Deskripsi", "Galeri"] as const;

const categoryLabels: Record<GroomingCategory, string> = {
  grooming: "Grooming",
  treatment: "Treatment",
  addon: "Add On",
  package: "Paket Grooming",
};
const petLabels: Record<GroomingPetType, string> = {
  dog: "Anjing",
  cat: "Kucing",
  both: "Anjing & Kucing",
};
const statusLabels: Record<GroomingStatus, string> = {
  active: "Aktif",
  inactive: "Nonaktif",
};
const pricingLabels: Record<GroomingPricingType, string> = {
  fixed: "Harga Tetap",
  by_size: "Berdasarkan Ukuran",
  by_coat: "Berdasarkan Tipe Bulu",
};
const MAX_SERVICE_PHOTO_SIZE = 2 * 1024 * 1024;
const SERVICE_PHOTO_SIZE_MESSAGE =
  "Maaf foto Anda melebihi 2MB. Silakan pilih foto yang lebih kecil.";

function getApiOrigin() {
  const baseUrl = api.defaults.baseURL ?? "http://localhost:3000/api/v1";
  return baseUrl.replace(/\/api\/v1\/?$/, "");
}

function toPublicAssetUrl(path?: string) {
  if (!path) return "";
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${getApiOrigin()}${path.startsWith("/") ? path : `/${path}`}`;
}

function ServiceThumb({
  service,
  className = "h-10 w-10 rounded-full text-[15px]",
}: {
  service: GroomingServiceItem;
  className?: string;
}) {
  const photoUrl = toPublicAssetUrl(
    service.foto_layanan || service.galleryUrls?.[0],
  );
  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden bg-[#f1f0ff] ${className}`}
    >
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={service.name}
          className="h-full w-full object-cover"
        />
      ) : (
        "🐾"
      )}
    </div>
  );
}

function getServiceGalleryUrls(service: GroomingServiceItem) {
  return Array.from(
    new Set(
      [service.foto_layanan, ...(service.galleryUrls ?? [])].filter(Boolean),
    ),
  ) as string[];
}

function ServiceGalleryPreview({ service }: { service: GroomingServiceItem }) {
  const photos = getServiceGalleryUrls(service);
  if (!photos.length) {
    return (
      <p className="mt-5 rounded-[18px] border border-dashed border-[#d9deea] p-6 text-center text-[12px] font-bold text-[#6b7280]">
        Belum ada galeri.
      </p>
    );
  }

  return (
    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {photos.map((url, index) => (
        <figure key={url} className={index === 0 ? "sm:col-span-2" : ""}>
          <img
            src={toPublicAssetUrl(url)}
            alt={`${service.name} ${index + 1}`}
            className={`w-full rounded-[18px] border border-[#e1e5ee] bg-[#f1f0ff] object-cover shadow-[0_12px_28px_rgba(18,24,48,0.06)] ${index === 0 ? "h-48" : "h-28"}`}
          />
          {index === 0 && (
            <figcaption className="mt-2 text-[11px] font-bold text-[#6b7280]">
              Foto layanan utama
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function defaultPrices(pricingType: GroomingPricingType): GroomingPriceRule[] {
  if (pricingType === "by_size") {
    return [
      {
        label: "Small",
        condition: "< 5 kg",
        price: 50000,
        durationMinutes: 60,
      },
      {
        label: "Medium",
        condition: "5 - 15 kg",
        price: 75000,
        durationMinutes: 90,
      },
      {
        label: "Large",
        condition: "15 - 30 kg",
        price: 100000,
        durationMinutes: 120,
      },
      {
        label: "Extra Large",
        condition: "> 30 kg",
        price: 130000,
        durationMinutes: 150,
      },
    ];
  }
  if (pricingType === "by_coat") {
    return [
      {
        label: "Short Hair",
        condition: "Bulu pendek",
        price: 60000,
        durationMinutes: 60,
      },
      {
        label: "Long Hair",
        condition: "Bulu panjang",
        price: 90000,
        durationMinutes: 90,
      },
    ];
  }
  return [
    { label: "Harga Utama", condition: "", price: 75000, durationMinutes: 60 },
  ];
}

function emptyPayload(): GroomingPayload {
  return {
    name: "",
    category: "grooming",
    petType: "dog",
    shortDescription: "",
    description: "",
    durationMinutes: 60,
    pricingType: "by_size",
    prices: defaultPrices("by_size"),
    status: "active",
    isPackageEligible: false,
    isPromoEligible: true,
    galleryUrls: [],
    foto_layanan: "",
    internalNote: "",
    sortOrder: 0,
  };
}

function mapServiceToPayload(service: GroomingServiceItem): GroomingPayload {
  return {
    name: service.name,
    category: service.category,
    petType: service.petType,
    shortDescription: service.shortDescription,
    description: service.description,
    durationMinutes: service.durationMinutes,
    pricingType: service.pricingType,
    prices: service.prices.length
      ? service.prices
      : defaultPrices(service.pricingType),
    status: service.status,
    isPackageEligible: service.isPackageEligible,
    isPromoEligible: service.isPromoEligible,
    galleryUrls: service.galleryUrls,
    foto_layanan: service.foto_layanan ?? "",
    internalNote: service.internalNote,
    sortOrder: service.sortOrder,
  };
}

function StatusBadge({ status }: { status: GroomingStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold ${status === "active" ? "bg-[#dafadf] text-[#20b455]" : "bg-[#ffe2e2] text-[#ff4040]"}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function ServiceModal({
  service,
  onClose,
}: {
  service?: GroomingServiceItem | null;
  onClose: () => void;
}) {
  const createService = useCreateGroomingService();
  const updateService = useUpdateGroomingService();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<GroomingPayload>(() =>
    service ? mapServiceToPayload(service) : emptyPayload(),
  );
  const [previewUrl, setPreviewUrl] = useState(
    toPublicAssetUrl(service?.foto_layanan || service?.galleryUrls?.[0]),
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const isEditing = Boolean(service);
  const isPending = createService.isPending || updateService.isPending;

  const update = <K extends keyof GroomingPayload>(
    field: K,
    value: GroomingPayload[K],
  ) => setForm((current) => ({ ...current, [field]: value }));
  const updatePrice = (index: number, patch: Partial<GroomingPriceRule>) =>
    setForm((current) => ({
      ...current,
      prices: current.prices.map((price, priceIndex) =>
        priceIndex === index ? { ...price, ...patch } : price,
      ),
    }));

  async function uploadServicePhoto(file: File) {
    if (file.size > MAX_SERVICE_PHOTO_SIZE) {
      setUploadError(SERVICE_PHOTO_SIZE_MESSAGE);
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
      const photoPath = response.data.data.path ?? response.data.data.url ?? "";
      update("foto_layanan", photoPath);
      setPreviewUrl(toPublicAssetUrl(photoPath));
    } catch {
      setUploadError("Gagal upload foto. Coba lagi.");
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      ...form,
      prices: form.prices.filter((price) => price.label.trim()),
    };
    if (isEditing && service) {
      await updateService.mutateAsync({ id: service.id, payload });
    } else {
      await createService.mutateAsync(payload);
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[3px] sm:items-center sm:px-4 sm:py-6">
      <form
        onSubmit={submit}
        className="flex max-h-[92dvh] w-full max-w-full sm:max-w-[720px] md:max-w-[900px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_32px_90px_rgba(15,23,42,0.35)] sm:rounded-[28px]"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[20px] font-extrabold tracking-[-0.04em]">
              {isEditing ? "Edit Layanan" : "Tambah Layanan"}
            </h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Kelola master layanan, harga, dan durasi grooming.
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
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid gap-6 px-6 py-6 lg:grid-cols-[1fr_0.9fr]">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-[13px] font-extrabold">
                  Nama Layanan
                  <input
                    required
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                    placeholder="Full Grooming"
                  />
                </label>
                <label className="block text-[13px] font-extrabold">
                  Kategori
                  <div className="mt-2">
                    <AppDropdown<GroomingCategory>
                      value={form.category}
                      options={(
                        Object.entries(categoryLabels) as [
                          GroomingCategory,
                          string,
                        ][]
                      ).map(([value, label]) => ({ value, label }))}
                      onChange={(value) => update("category", value)}
                    />
                  </div>
                </label>
                <label className="block text-[13px] font-extrabold">
                  Hewan
                  <div className="mt-2">
                    <AppDropdown<GroomingPetType>
                      value={form.petType}
                      options={(
                        Object.entries(petLabels) as [GroomingPetType, string][]
                      ).map(([value, label]) => ({ value, label }))}
                      onChange={(value) => update("petType", value)}
                    />
                  </div>
                </label>
                <label className="block text-[13px] font-extrabold">
                  Durasi Default
                  <NumberInput
                    value={form.durationMinutes}
                    onChange={(v) => update("durationMinutes", v)}
                    className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                  />
                </label>
              </div>
              <label className="block text-[13px] font-extrabold">
                Deskripsi Singkat
                <input
                  required
                  value={form.shortDescription}
                  onChange={(event) =>
                    update("shortDescription", event.target.value)
                  }
                  className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                  placeholder="Mandi, potong, kering, styling"
                />
              </label>
              <label className="block text-[13px] font-extrabold">
                Deskripsi Lengkap
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    update("description", event.target.value)
                  }
                  className="mt-2 min-h-24 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                  placeholder="Detail layanan dan ketentuan..."
                />
              </label>
              <div>
                <p className="mb-2 text-[13px] font-extrabold">
                  Foto Layanan{" "}
                  <span className="font-semibold text-[#6b7280]">
                    (untuk APK)
                  </span>
                </p>
                <div className="flex items-start gap-4 rounded-[18px] border border-[#e7eaf1] bg-[#f8f9fc] p-4">
                  <div className="relative h-[96px] w-[96px] shrink-0 overflow-hidden rounded-[16px] border border-[#e0e4ef] bg-white shadow-sm">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Foto layanan"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-2xl">
                        🐾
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
                      className="flex h-10 w-max items-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-4 text-[12px] font-extrabold text-white"
                    >
                      <ImagePlus size={14} /> Pilih Foto
                    </button>
                    <p className="text-[11px] font-semibold text-[#9ca3af]">
                      Format JPG, PNG, WebP. Maksimal 2MB. Disimpan sebagai path
                      /uploads/...
                    </p>
                    {uploadError && (
                      <p className="text-[12px] font-semibold text-red-500">
                        {uploadError}
                      </p>
                    )}
                    {form.foto_layanan && (
                      <button
                        type="button"
                        onClick={() => {
                          update("foto_layanan", "");
                          setPreviewUrl("");
                          setUploadError("");
                        }}
                        className="w-max text-[12px] font-extrabold text-[#ff4040]"
                      >
                        Hapus foto
                      </button>
                    )}
                  </div>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void uploadServicePhoto(file);
                    event.target.value = "";
                  }}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-[13px] font-extrabold">
                  Status
                  <div className="mt-2">
                    <AppDropdown<GroomingStatus>
                      value={form.status}
                      options={[
                        { value: "active" as GroomingStatus, label: "Aktif" },
                        {
                          value: "inactive" as GroomingStatus,
                          label: "Nonaktif",
                        },
                      ]}
                      onChange={(value) => update("status", value)}
                    />
                  </div>
                </label>
                <label className="block text-[13px] font-extrabold">
                  Mode Harga
                  <div className="mt-2">
                    <AppDropdown<GroomingPricingType>
                      value={form.pricingType}
                      options={(
                        Object.entries(pricingLabels) as [
                          GroomingPricingType,
                          string,
                        ][]
                      ).map(([value, label]) => ({ value, label }))}
                      onChange={(value) => {
                        update("pricingType", value);
                        update("prices", defaultPrices(value));
                      }}
                    />
                  </div>
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 rounded-[16px] border border-[#dde2ec] px-4 py-3 text-[13px] font-bold">
                  <input
                    type="checkbox"
                    checked={form.isPackageEligible}
                    onChange={(event) =>
                      update("isPackageEligible", event.target.checked)
                    }
                  />{" "}
                  Bisa masuk paket
                </label>
                <label className="flex items-center gap-2 rounded-[16px] border border-[#dde2ec] px-4 py-3 text-[13px] font-bold">
                  <input
                    type="checkbox"
                    checked={form.isPromoEligible}
                    onChange={(event) =>
                      update("isPromoEligible", event.target.checked)
                    }
                  />{" "}
                  Bisa promo
                </label>
              </div>
            </div>
            <div className="space-y-4">
              <div className="rounded-[22px] bg-[#f7f8fb] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-extrabold">Aturan Harga</p>
                    <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                      {pricingLabels[form.pricingType]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      update("prices", [
                        ...form.prices,
                        {
                          label: "",
                          condition: "",
                          price: 0,
                          durationMinutes: form.durationMinutes,
                        },
                      ])
                    }
                    className="rounded-full bg-[#6100e8] px-3 py-2 text-[11px] font-extrabold text-white"
                  >
                    Tambah
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {form.prices.map((price, index) => (
                    <div
                      key={index}
                      className="rounded-[18px] border border-[#e1e5ee] bg-white p-3"
                    >
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          value={price.label}
                          onChange={(event) =>
                            updatePrice(index, { label: event.target.value })
                          }
                          className="h-10 rounded-full border border-[#dde2ec] px-3 text-[12px] font-bold outline-none"
                          placeholder="Small"
                        />
                        <input
                          value={price.condition ?? ""}
                          onChange={(event) =>
                            updatePrice(index, {
                              condition: event.target.value,
                            })
                          }
                          className="h-10 rounded-full border border-[#dde2ec] px-3 text-[12px] font-bold outline-none"
                          placeholder="< 5 kg"
                        />
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_0.8fr_36px]">
                        <CurrencyInput
                          value={price.price}
                          onChange={(v) => updatePrice(index, { price: v })}
                          className="h-10 rounded-full border border-[#dde2ec] px-3 text-[12px] font-bold outline-none"
                          placeholder="Harga"
                        />
                        <NumberInput
                          value={price.durationMinutes ?? form.durationMinutes}
                          onChange={(v) =>
                            updatePrice(index, { durationMinutes: v })
                          }
                          className="h-10 rounded-full border border-[#dde2ec] px-3 text-[12px] font-bold outline-none"
                          placeholder="Durasi"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            update(
                              "prices",
                              form.prices.filter(
                                (_, priceIndex) => priceIndex !== index,
                              ),
                            )
                          }
                          className="grid h-10 w-10 place-items-center rounded-full text-[#ff4040] hover:bg-[#ffe2e2]"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <label className="block text-[13px] font-extrabold">
                Catatan Internal
                <textarea
                  value={form.internalNote}
                  onChange={(event) =>
                    update("internalNote", event.target.value)
                  }
                  className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                  placeholder="Harga dapat berbeda tergantung kondisi bulu..."
                />
              </label>
            </div>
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
            {isPending
              ? "Menyimpan..."
              : isEditing
                ? "Simpan Perubahan"
                : "Simpan Layanan"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function GroomingPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const [selectedTab, setSelectedTab] = useState<"all" | GroomingCategory>(
    "all",
  );
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState<"10" | "20" | "50">("10");
  const [selectedService, setSelectedService] =
    useState<GroomingServiceItem | null>(null);
  const [detailTab, setDetailTab] =
    useState<(typeof detailTabs)[number]>("Harga");
  const [modalService, setModalService] = useState<
    GroomingServiceItem | null | undefined
  >(undefined);
  const deactivateService = useDeactivateGroomingService();
  const category = selectedTab !== "all" ? selectedTab : undefined;
  const servicesQuery = useGroomingServices({
    category,
    search: search || undefined,
  });
  const summaryQuery = useGroomingSummary();
  const services = useMemo(
    () => servicesQuery.data ?? [],
    [servicesQuery.data],
  );
  const summary = summaryQuery.data ?? {
    total: 0,
    active: 0,
    packages: 0,
    inactive: 0,
  };
  const totalPages = Math.max(1, Math.ceil(services.length / Number(perPage)));
  const pagedServices = useMemo(
    () => services.slice((page - 1) * Number(perPage), page * Number(perPage)),
    [services, page, perPage],
  );
  const detail = selectedService
    ? (services.find((service) => service.id === selectedService.id) ??
      selectedService)
    : null;

  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const stats = [
    {
      title: "Total Layanan",
      value: summary.total,
      note: "Semua layanan tersedia",
      icon: Scissors,
      tone: "bg-[#f1ecff] text-[#642cff]",
    },
    {
      title: "Layanan Aktif",
      value: summary.active,
      note: summary.total
        ? `${Math.round((summary.active / summary.total) * 100)}% dari total layanan`
        : "Belum ada layanan aktif",
      icon: CheckCircle2,
      tone: "bg-[#d9fbdf] text-[#22b94e]",
    },
    {
      title: "Paket Grooming",
      value: summary.packages,
      note: "Paket bundling tersedia",
      icon: Tag,
      tone: "bg-[#fff1c9] text-[#f2a900]",
    },
    {
      title: "Layanan Nonaktif",
      value: summary.inactive,
      note: "Tidak ditampilkan",
      icon: Package,
      tone: "bg-[#ffe1df] text-[#ff3b35]",
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white shadow-none"}`}
      >
        <div className="min-w-0">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">
            Grooming (Layanan)
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Grooming
            (Layanan)
          </p>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 md:w-auto md:justify-end">
          <button
            type="button"
            className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#dde2ec] bg-white text-[#111827] shadow-sm"
          >
            <Bell size={18} />
            <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#ff3347] text-[10px] font-extrabold text-white">
              3
            </span>
          </button>
          <div className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-[8px] border border-[#dfe4ef] bg-white px-3 text-[13px] font-semibold text-[#19213d] shadow-sm sm:flex-initial sm:px-4">
            <CalendarDays size={16} className="shrink-0 text-[#4f5875]" />
            <span className="truncate">{todayLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => setModalService(null)}
            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] sm:w-auto"
          >
            <Plus size={17} />
            Tambah Layanan
          </button>
        </div>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner">
          <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <section
                  key={stat.title}
                  className="rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${stat.tone}`}
                    >
                      <Icon size={22} />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-[#6b7280]">
                        {stat.title}
                      </p>
                      <p className="mt-1 text-[24px] font-extrabold tracking-[-0.04em]">
                        {stat.value}
                      </p>
                      <p className="mt-2 text-[12px] font-bold text-[#6b7280]">
                        {stat.note}
                      </p>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
          <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,34%)] 2xl:grid-cols-[minmax(0,1fr)_360px]">
            <section className="flex min-h-[620px] min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#e1e5ee] bg-white p-4 shadow-[0_16px_40px_rgba(18,24,48,0.04)] sm:p-5">
              <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-full bg-[#eef1f6] p-1.5 [-webkit-overflow-scrolling:touch]">
                  <div className="flex w-max min-w-0 gap-1.5">
                    {tabs.map((tab) => (
                      <button
                        key={tab}
                        onClick={() => {
                          setSelectedTab(tab);
                          setPage(1);
                        }}
                        className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-extrabold ${selectedTab === tab ? "bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-white shadow-lg shadow-purple-200" : "text-[#6b7280]"}`}
                      >
                        {tab === "all" ? "Semua Layanan" : categoryLabels[tab]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
                  <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#dde2ec] px-4 text-[#8a91a1] sm:min-w-[200px] sm:flex-initial">
                    <Search size={16} className="shrink-0" />
                    <input
                      value={search}
                      onChange={(event) => {
                        setSearch(event.target.value);
                        setPage(1);
                      }}
                      className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold outline-none placeholder:text-[#8a91a1]"
                      placeholder="Cari layanan..."
                    />
                  </label>
                </div>
              </div>
              <div className="admin-table-x -mx-1 mt-4 flex-1 min-h-0 px-1 sm:mx-0 sm:px-0">
                <table className="min-w-[1020px] w-full border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                      {[
                        "No",
                        "Nama Layanan",
                        "Kategori",
                        "Hewan",
                        "Durasi",
                        "Harga Mulai",
                        "Status",
                        "Aksi",
                      ].map((head, index) => (
                        <th
                          key={head}
                          className={`px-4 py-4 ${index === 0 ? "rounded-l-full" : ""} ${index === 7 ? "rounded-r-full text-right" : ""}`}
                        >
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedServices.map((service, index) => (
                      <tr
                        key={service.id}
                        onClick={() => {
                          setSelectedService(service);
                          setDetailTab("Harga");
                        }}
                        className="group cursor-pointer"
                      >
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === service.id ? "bg-[#faf8ff]" : ""} rounded-l-[22px]`}
                        >
                          {(page - 1) * Number(perPage) + index + 1}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === service.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <div className="flex items-center gap-3">
                            <ServiceThumb service={service} />
                            <div>
                              <p className="text-[13px] font-extrabold">
                                {service.name}
                              </p>
                              <p className="text-[12px] font-medium text-[#6b7280]">
                                {service.shortDescription}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === service.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {categoryLabels[service.category]}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === service.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {petLabels[service.petType]}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === service.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {service.durationMinutes} Menit
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-extrabold transition group-hover:bg-[#faf8ff] ${detail?.id === service.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {formatCurrency(service.startingPrice)}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === service.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <StatusBadge status={service.status} />
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-right transition group-hover:bg-[#faf8ff] ${detail?.id === service.id ? "bg-[#faf8ff]" : ""} rounded-r-[22px]`}
                        >
                          <div className="flex items-center justify-end gap-3">
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                setModalService(service);
                              }}
                              className="text-[#6100e8]"
                            >
                              <Edit3 size={17} />
                            </button>
                            <button
                              disabled={deactivateService.isPending}
                              onClick={(event) => {
                                event.stopPropagation();
                                void deactivateService.mutateAsync(service.id);
                              }}
                              className="text-[#ff4040] disabled:opacity-50"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {servicesQuery.isLoading && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Memuat layanan...
                  </p>
                )}
                {!servicesQuery.isLoading && services.length === 0 && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Belum ada data layanan grooming.
                  </p>
                )}
              </div>
              <TablePagination
                page={page}
                totalPages={totalPages}
                pageSize={perPage}
                totalItems={services.length}
                onPageChange={setPage}
                onPageSizeChange={(v) => setPerPage(v as typeof perPage)}
              />
            </section>
            <aside className="min-w-0 rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold">Detail Layanan</h3>
                {detail && (
                  <button
                    onClick={() => setSelectedService(null)}
                    className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f4f6fb]"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              {detail ? (
                <div className="mt-5">
                  <div className="flex items-start gap-3">
                    <ServiceThumb
                      service={detail}
                      className="h-14 w-14 rounded-full text-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[16px] font-extrabold">
                          {detail.name}
                        </p>
                        <StatusBadge status={detail.status} />
                      </div>
                      <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                        {categoryLabels[detail.category]} •{" "}
                        {petLabels[detail.petType]}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-4 rounded-full bg-[#eef1f6] p-1">
                    {detailTabs.map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setDetailTab(tab)}
                        className={`rounded-full px-2 py-2 text-[11px] font-extrabold ${detailTab === tab ? "bg-white text-[#6100e8] shadow-sm" : "text-[#6b7280]"}`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  {detailTab === "Informasi" && (
                    <div className="mt-5 space-y-3 text-[13px]">
                      <div>
                        <p className="font-bold text-[#6b7280]">Durasi</p>
                        <p className="font-extrabold">
                          {detail.durationMinutes} Menit
                        </p>
                      </div>
                      <div>
                        <p className="font-bold text-[#6b7280]">Mode Harga</p>
                        <p className="font-extrabold">
                          {pricingLabels[detail.pricingType]}
                        </p>
                      </div>
                      <div>
                        <p className="font-bold text-[#6b7280]">Eligibility</p>
                        <p className="font-extrabold">
                          {detail.isPackageEligible
                            ? "Bisa masuk paket"
                            : "Tidak untuk paket"}{" "}
                          •{" "}
                          {detail.isPromoEligible
                            ? "Bisa promo"
                            : "Tidak promo"}
                        </p>
                      </div>
                    </div>
                  )}
                  {detailTab === "Harga" && (
                    <div className="mt-5">
                      <p className="mb-3 text-[13px] font-extrabold">
                        Harga Berdasarkan{" "}
                        {detail.pricingType === "fixed"
                          ? "Layanan"
                          : detail.pricingType === "by_size"
                            ? "Ukuran"
                            : "Tipe Bulu"}
                      </p>
                      <div className="space-y-3">
                        {detail.prices.map((price) => (
                          <div
                            key={`${price.label}-${price.price}`}
                            className="flex items-center justify-between rounded-full border border-[#e1e5ee] px-4 py-3"
                          >
                            <div>
                              <p className="text-[13px] font-extrabold">
                                {price.label}{" "}
                                {price.condition ? `(${price.condition})` : ""}
                              </p>
                              {price.durationMinutes && (
                                <p className="text-[11px] font-semibold text-[#6b7280]">
                                  {price.durationMinutes} Menit
                                </p>
                              )}
                            </div>
                            <p className="text-[13px] font-extrabold">
                              {formatCurrency(price.price)}
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 rounded-[18px] bg-[#f1f0ff] p-4">
                        <p className="text-[12px] font-bold text-[#303852]">
                          Catatan
                        </p>
                        <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                          {detail.internalNote ||
                            "Harga dapat berbeda tergantung kondisi bulu dan perilaku hewan."}
                        </p>
                      </div>
                    </div>
                  )}
                  {detailTab === "Deskripsi" && (
                    <div className="mt-5 rounded-[18px] bg-[#fafbff] p-4 text-[13px] font-semibold leading-relaxed text-[#4f5875]">
                      {detail.description || detail.shortDescription}
                    </div>
                  )}
                  {detailTab === "Galeri" && (
                    <ServiceGalleryPreview service={detail} />
                  )}
                  <button
                    onClick={() => setModalService(detail)}
                    className="mt-5 h-11 w-full rounded-full border border-[#6100e8] text-[13px] font-extrabold text-[#6100e8]"
                  >
                    Edit Layanan
                  </button>
                </div>
              ) : (
                <div className="mt-12 rounded-[18px] border border-dashed border-[#d9deea] bg-[#fafbff] p-6 text-center">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#f1ecff] text-xl">
                    ✂️
                  </div>
                  <p className="mt-4 text-[13px] font-bold text-[#111827]">
                    Pilih layanan dulu
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-[#6b7280]">
                    Klik salah satu layanan di tabel untuk melihat detailnya.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
      {modalService !== undefined && (
        <ServiceModal
          service={modalService}
          onClose={() => setModalService(undefined)}
        />
      )}
    </div>
  );
}
