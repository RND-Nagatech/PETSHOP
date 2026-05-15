import { useMemo, useState, type FormEvent } from "react";
import {
  Bell,
  CalendarDays,
  Cat,
  CheckCircle2,
  Dog,
  Edit3,
  Import,
  PawPrint,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { NumberInput } from "../components/ui/number-input";
import { TablePagination } from "../components/ui/table-pagination";
import { useScrollHeader } from "../hooks/use-scroll-header";
import {
  useAddCustomerPet,
  useCreateCustomerPet,
  useCustomerPetSummary,
  useCustomerPets,
  useDeletePet,
  useSendPetGroomingReminder,
  useUpdateCustomer,
  useUpdatePet,
} from "../hooks/use-customer-pets";
import type {
  CreateCustomerPetPayload,
  CreatePetPayload,
  CustomerPet,
  PetGender,
  PetSpecies,
  PetStatus,
} from "../services/customer-pet-service";
import { useCreateBooking } from "../hooks/use-bookings";
import { useGroomingServices } from "../hooks/use-groomings";
import { useGroomers } from "../hooks/use-groomers";
import type { CreateBookingPayload } from "../services/booking-service";
import type {
  GroomingPriceRule,
  GroomingServiceItem,
} from "../services/grooming-service";

const speciesLabels: Record<PetSpecies, string> = {
  dog: "Anjing",
  cat: "Kucing",
  other: "Lainnya",
};

function formatCurrencyLocal(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function todayInputDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function isWeightMatched(weight: number, rawCondition?: string) {
  const condition = (rawCondition ?? "")
    .toLowerCase()
    .replace(/,/g, ".")
    .replace(/kg/g, "")
    .trim();
  const numbers = condition.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (/[<≤]/.test(condition) && numbers[0] !== undefined)
    return condition.includes("=") || condition.includes("≤")
      ? weight <= numbers[0]
      : weight < numbers[0];
  if (/[>≥]/.test(condition) && numbers[0] !== undefined)
    return condition.includes("=") || condition.includes("≥")
      ? weight >= numbers[0]
      : weight > numbers[0];
  if (numbers.length >= 2) return weight >= numbers[0] && weight <= numbers[1];
  return false;
}

function getPricingRule(
  service: GroomingServiceItem | undefined,
  petWeightKg: number | "",
  selectedRuleIndex: string,
): GroomingPriceRule | undefined {
  if (!service) return undefined;
  if (service.pricingType === "fixed") return service.prices[0];
  if (service.pricingType === "by_coat")
    return selectedRuleIndex
      ? service.prices[Number(selectedRuleIndex)]
      : undefined;
  if (petWeightKg === "") return undefined;
  return service.prices.find((rule) =>
    isWeightMatched(petWeightKg, rule.condition || rule.label),
  );
}

function getPricingHint(service: GroomingServiceItem | undefined) {
  if (!service) return "Pilih layanan untuk melihat aturan harga.";
  if (service.pricingType === "fixed")
    return "Harga layanan tetap dari master layanan.";
  if (service.pricingType === "by_coat")
    return "Harga mengikuti tipe bulu yang dipilih.";
  return "Harga mengikuti berat hewan dan aturan master layanan.";
}

function PricingPreviewLocal({
  service,
  rule,
  petWeightKg,
}: {
  service?: GroomingServiceItem;
  rule?: GroomingPriceRule;
  petWeightKg?: number | "";
}) {
  return (
    <div className="rounded-[18px] border border-[#e5defd] bg-[linear-gradient(135deg,#fbfaff,#f3eeff)] p-4 md:col-span-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[12px] font-extrabold text-[#6b7280]">
            Estimasi Harga
          </p>
          <p className="mt-1 text-[24px] font-extrabold tracking-[-0.04em] text-[#6100e8]">
            {rule ? formatCurrencyLocal(rule.price) : "-"}
          </p>
        </div>
        <div className="rounded-full bg-white px-4 py-2 text-[12px] font-extrabold text-[#303852] shadow-sm">
          {rule
            ? `${rule.label}${rule.condition ? ` • ${rule.condition}` : ""}`
            : "Rule belum cocok"}
        </div>
      </div>
      <p className="mt-3 text-[12px] font-semibold leading-relaxed text-[#6b7280]">
        {getPricingHint(service)}
        {service?.pricingType === "by_size" && petWeightKg !== "" && !rule
          ? " Berat ini belum masuk ke rule harga manapun."
          : ""}
      </p>
    </div>
  );
}

function QuickBookingModal({
  pet,
  onClose,
}: {
  pet: CustomerPet;
  onClose: () => void;
}) {
  const createBooking = useCreateBooking();
  const groomingServicesQuery = useGroomingServices({ status: "active" });
  const groomingServices = groomingServicesQuery.data ?? [];
  const groomersQuery = useGroomers();
  const serviceOptions: DropdownOption[] = groomingServices.map((s) => ({
    value: s.id,
    label: s.name,
    description: `${s.shortDescription} • mulai ${formatCurrencyLocal(s.startingPrice)}`,
    meta: s.durationMinutes ? `${s.durationMinutes}m` : undefined,
  }));
  const groomerOptions: DropdownOption[] = (groomersQuery.data ?? []).map(
    (g) => ({
      value: g.nama_groomer,
      label: g.nama_groomer,
      meta: g.kode_groomer,
    }),
  );

  const [form, setForm] = useState({
    serviceId: "",
    service: "",
    petWeightKg: pet.berat ?? ("" as number | ""),
    selectedRuleIndex: "",
    groomer: "",
    date: todayInputDate(),
    time: "",
    notes: "",
  });
  const update = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const selectedService = groomingServices.find((s) => s.id === form.serviceId);
  const selectedRule = getPricingRule(
    selectedService,
    form.petWeightKg,
    form.selectedRuleIndex,
  );
  const coatOptions: DropdownOption[] = (selectedService?.prices ?? []).map(
    (rule, index) => ({
      value: String(index),
      label: rule.label,
      description: rule.condition || selectedService?.shortDescription,
      meta: formatCurrencyLocal(rule.price),
    }),
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: CreateBookingPayload = {
      customerId: pet.customer.id,
      petId: pet.id,
      petName: pet.nama_hewan,
      petType: pet.ras || speciesLabels[pet.jenis],
      ownerName: pet.customer.nama_customer,
      ownerPhone: pet.customer.no_hp,
      serviceId: form.serviceId,
      service: selectedService?.name ?? form.service,
      petWeightKg: form.petWeightKg === "" ? undefined : form.petWeightKg,
      selectedPriceRuleIndex: form.selectedRuleIndex
        ? Number(form.selectedRuleIndex)
        : undefined,
      selectedPriceRuleLabel: selectedRule?.label,
      groomer: form.groomer,
      bookingAt: new Date(`${form.date}T${form.time}:00`).toISOString(),
      notes: form.notes,
    };
    await createBooking.mutateAsync(payload);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="flex max-h-[90dvh] w-full max-w-full sm:max-w-[520px] md:max-w-[640px] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)]"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[18px] font-extrabold tracking-[-0.03em]">
              Booking Grooming
            </h3>
            <p className="mt-1 text-[13px] font-medium text-[#6b7280]">
              Untuk {pet.nama_hewan} • {pet.customer.nama_customer}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full hover:bg-[#f4f6fb]"
          >
            <X size={17} />
          </button>
        </div>

        {/* Pet info banner */}
        <div className="mx-6 mt-5 flex items-center gap-3 rounded-[14px] bg-[#f1ecff] px-4 py-3">
          <span className="text-2xl">
            {pet.jenis === "dog" ? "🐶" : pet.jenis === "cat" ? "🐱" : "🐾"}
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-extrabold text-[#6100e8]">
              {pet.nama_hewan} {pet.ras ? `• ${pet.ras}` : ""}
              {pet.berat ? ` • ${pet.berat} kg` : ""}
            </p>
            <p className="text-[11px] font-semibold text-[#6b7280]">
              {pet.customer.nama_customer} • {pet.customer.no_hp} •{" "}
              {pet.customer.kode_customer}
            </p>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid gap-5 px-6 py-5 md:grid-cols-2">
            <label className="block text-[13px] font-extrabold">
              Layanan <span className="text-red-500">*</span>
              <div className="mt-2">
                <AppDropdown
                  value={form.serviceId}
                  options={serviceOptions}
                  placeholder={
                    groomingServicesQuery.isLoading
                      ? "Memuat layanan..."
                      : "Pilih Layanan"
                  }
                  disabled={groomingServicesQuery.isLoading}
                  onChange={(serviceId) => {
                    const svc = groomingServices.find(
                      (s) => s.id === serviceId,
                    );
                    setForm((current) => ({
                      ...current,
                      serviceId,
                      service: svc?.name ?? current.service,
                      petWeightKg: current.petWeightKg,
                      selectedRuleIndex: "",
                    }));
                  }}
                />
              </div>
              <input
                required
                tabIndex={-1}
                value={form.serviceId}
                onChange={() => undefined}
                className="sr-only"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Groomer <span className="text-red-500">*</span>
              <div className="mt-2">
                <AppDropdown
                  value={form.groomer}
                  options={groomerOptions}
                  placeholder="Pilih Groomer"
                  onChange={(groomer) => update("groomer", groomer)}
                />
              </div>
              <input
                required
                tabIndex={-1}
                value={form.groomer}
                onChange={() => undefined}
                className="sr-only"
              />
            </label>
            {selectedService?.pricingType === "by_size" && (
              <label className="block text-[13px] font-extrabold">
                Berat Hewan (kg) <span className="text-red-500">*</span>
                <NumberInput
                  required
                  allowDecimal
                  value={form.petWeightKg}
                  onChange={(petWeightKg) =>
                    setForm((current) => ({ ...current, petWeightKg }))
                  }
                  className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
                  placeholder="Contoh: 4,5"
                />
              </label>
            )}
            {selectedService?.pricingType === "by_coat" && (
              <label className="block text-[13px] font-extrabold">
                Tipe Bulu <span className="text-red-500">*</span>
                <div className="mt-2">
                  <AppDropdown
                    value={form.selectedRuleIndex}
                    options={coatOptions}
                    placeholder="Pilih tipe bulu"
                    onChange={(selectedRuleIndex) =>
                      update("selectedRuleIndex", selectedRuleIndex)
                    }
                  />
                </div>
                <input
                  required
                  tabIndex={-1}
                  value={form.selectedRuleIndex}
                  onChange={() => undefined}
                  className="sr-only"
                />
              </label>
            )}
            <label className="block text-[13px] font-extrabold">
              Tanggal <span className="text-red-500">*</span>
              <input
                required
                type="date"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Waktu <span className="text-red-500">*</span>
              <input
                required
                type="time"
                value={form.time}
                onChange={(e) => update("time", e.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <PricingPreviewLocal
              service={selectedService}
              rule={selectedRule}
              petWeightKg={form.petWeightKg}
            />
            <label className="block text-[13px] font-extrabold md:col-span-2">
              Catatan
              <textarea
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
          </div>
        </div>
        <div className="flex shrink-0 justify-end gap-3 border-t border-[#e7eaf1] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-full border border-[#dde2ec] px-6 text-[13px] font-extrabold"
          >
            Batal
          </button>
          <button
            disabled={createBooking.isPending || !selectedRule}
            className="h-10 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-7 text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            {createBooking.isPending ? "Menyimpan..." : "Simpan Booking"}
          </button>
        </div>
      </form>
    </div>
  );
}
const genderLabels: Record<PetGender, string> = {
  male: "Jantan",
  female: "Betina",
};
const statusLabels: Record<PetStatus, string> = {
  active: "Aktif",
  inactive: "Nonaktif",
};
const speciesOptions: DropdownOption<PetSpecies | "all">[] = [
  { value: "all", label: "Semua Jenis" },
  { value: "dog", label: "Anjing" },
  { value: "cat", label: "Kucing" },
  { value: "other", label: "Lainnya" },
];
const petSpeciesOptions: DropdownOption<PetSpecies>[] = speciesOptions.filter(
  (item): item is DropdownOption<PetSpecies> => item.value !== "all",
);
const statusOptions: DropdownOption<PetStatus | "all">[] = [
  { value: "all", label: "Semua Status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];
const petStatusOptions: DropdownOption<PetStatus>[] = statusOptions.filter(
  (item): item is DropdownOption<PetStatus> => item.value !== "all",
);
const genderOptions: DropdownOption<PetGender>[] = [
  { value: "male", label: "Jantan" },
  { value: "female", label: "Betina" },
];

function formatDate(value?: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function getReminderMessage(pet: CustomerPet) {
  const lastGroomingDate = pet.last_grooming_at
    ? formatDate(pet.last_grooming_at)
    : "belum tercatat";
  return [
    `Halo ${pet.customer.nama_customer}, ini pengingat dari PawCare.`,
    "",
    `Terakhir kali ${pet.nama_hewan} grooming pada ${lastGroomingDate}${pet.last_grooming_service ? ` dengan layanan ${pet.last_grooming_service}` : ""}.`,
    "Ayo segera ke PawCare untuk melakukan grooming kembali agar hewan kesayangan tetap sehat, bersih, dan nyaman.",
    "",
    "Terima kasih.",
  ].join("\n");
}

function getAge(value?: string) {
  if (!value) return "-";
  const birthDate = new Date(value);
  const now = new Date();
  let age = now.getFullYear() - birthDate.getFullYear();
  const monthDiff = now.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate()))
    age -= 1;
  return age <= 0 ? "< 1 Tahun" : `${age} Tahun`;
}

function PetStatusBadge({ status }: { status: PetStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[12px] font-bold ${status === "active" ? "bg-[#daf6e4] text-[#19a55a]" : "bg-[#ffe1df] text-[#ff3b35]"}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function EmptyDetail() {
  return (
    <div className="mt-12 rounded-[18px] border border-dashed border-[#d9deea] bg-[#fafbff] p-6 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#f1ecff] text-[#6100e8]">
        <PawPrint size={24} />
      </div>
      <p className="mt-4 text-[13px] font-bold text-[#111827]">
        Pilih hewan dulu
      </p>
      <p className="mt-1 text-[12px] font-medium text-[#6b7280]">
        Klik salah satu data di tabel untuk melihat detail hewan dan owner.
      </p>
    </div>
  );
}

function CustomerPetFormModal({
  initial,
  mode,
  onClose,
}: {
  initial?: CustomerPet;
  mode: "create" | "edit";
  onClose: () => void;
}) {
  const createMutation = useCreateCustomerPet();
  const updateCustomerMutation = useUpdateCustomer();
  const updatePetMutation = useUpdatePet();
  const isEdit = mode === "edit" && !!initial;
  const [form, setForm] = useState<
    CreateCustomerPetPayload & { status: PetStatus }
  >({
    nama_customer: initial?.customer.nama_customer ?? "",
    no_hp: initial?.customer.no_hp ?? "",
    email: initial?.customer.email ?? "",
    alamat: initial?.customer.alamat ?? "",
    source: initial?.customer.source ?? "admin",
    nama_hewan: initial?.nama_hewan ?? "",
    jenis: initial?.jenis ?? "dog",
    ras: initial?.ras ?? "",
    gender: initial?.gender,
    tanggal_lahir: initial?.tanggal_lahir?.slice(0, 10) ?? "",
    berat: initial?.berat ?? undefined,
    warna: initial?.warna ?? "",
    foto_url: initial?.foto_url ?? "",
    catatan_khusus: initial?.catatan_khusus ?? "",
    status: initial?.status ?? "active",
  });
  const isPending =
    createMutation.isPending ||
    updateCustomerMutation.isPending ||
    updatePetMutation.isPending;
  const update = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = { ...form, tanggal_lahir: form.tanggal_lahir || undefined };
    if (isEdit && initial) {
      await updateCustomerMutation.mutateAsync({
        id: initial.customer.id,
        payload: {
          nama_customer: form.nama_customer,
          no_hp: form.no_hp,
          email: form.email,
          alamat: form.alamat,
        },
      });
      await updatePetMutation.mutateAsync({
        id: initial.id,
        payload: {
          nama_hewan: form.nama_hewan,
          jenis: form.jenis,
          ras: form.ras,
          gender: form.gender,
          tanggal_lahir: form.tanggal_lahir || undefined,
          berat: form.berat,
          warna: form.warna,
          foto_url: form.foto_url,
          catatan_khusus: form.catatan_khusus,
          status: form.status,
        },
      });
    } else {
      await createMutation.mutateAsync(payload);
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 px-4 backdrop-blur-[3px] sm:items-center">
      <form
        onSubmit={submit}
        className="flex max-h-[92dvh] w-full max-w-full sm:max-w-[520px] md:max-w-[760px] flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:rounded-[24px]"
      >
        <div className="flex items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[18px] font-extrabold tracking-[-0.03em]">
              {isEdit
                ? "Edit Customer & Hewan"
                : "Tambah Data Customer & Hewan"}
            </h3>
            <p className="mt-1 text-[13px] font-medium text-[#6b7280]">
              Customer code dibuat otomatis agar pelanggan tetap unik.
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
            <h4 className="text-[14px] font-extrabold md:col-span-2">
              Informasi Customer
            </h4>
            {isEdit && (
              <div className="rounded-full bg-[#f1ecff] px-4 py-3 text-[12px] font-extrabold text-[#6100e8] md:col-span-2">
                Kode Customer: {initial?.customer.kode_customer}
              </div>
            )}
            <label className="block text-[13px] font-extrabold">
              Nama Customer <span className="text-red-500">*</span>
              <input
                required
                value={form.nama_customer}
                onChange={(event) =>
                  update("nama_customer", event.target.value)
                }
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              No. HP <span className="text-red-500">*</span>
              <input
                required
                value={form.no_hp}
                onChange={(event) => update("no_hp", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Email
              <input
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Alamat
              <input
                value={form.alamat}
                onChange={(event) => update("alamat", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <h4 className="mt-2 text-[14px] font-extrabold md:col-span-2">
              Informasi Hewan
            </h4>
            <label className="block text-[13px] font-extrabold">
              Nama Hewan <span className="text-red-500">*</span>
              <input
                required
                value={form.nama_hewan}
                onChange={(event) => update("nama_hewan", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Jenis <span className="text-red-500">*</span>
              <div className="mt-2">
                <AppDropdown
                  value={form.jenis}
                  options={petSpeciesOptions}
                  onChange={(value) => update("jenis", value)}
                />
              </div>
            </label>
            <label className="block text-[13px] font-extrabold">
              Ras
              <input
                value={form.ras}
                onChange={(event) => update("ras", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Gender
              <div className="mt-2">
                <AppDropdown
                  value={form.gender ?? ""}
                  options={genderOptions}
                  placeholder="Pilih gender"
                  onChange={(value) => update("gender", value)}
                />
              </div>
            </label>
            <label className="block text-[13px] font-extrabold">
              Tanggal Lahir
              <input
                type="date"
                value={form.tanggal_lahir}
                onChange={(event) =>
                  update("tanggal_lahir", event.target.value)
                }
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Berat (kg)
              <NumberInput
                allowDecimal
                value={form.berat}
                onChange={(value) => update("berat", value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Warna
              <input
                value={form.warna}
                onChange={(event) => update("warna", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            {isEdit && (
              <label className="block text-[13px] font-extrabold">
                Status
                <div className="mt-2">
                  <AppDropdown
                    value={form.status}
                    options={petStatusOptions}
                    onChange={(value) => update("status", value)}
                  />
                </div>
              </label>
            )}
            <label className="block text-[13px] font-extrabold md:col-span-2">
              Catatan Khusus
              <textarea
                value={form.catatan_khusus}
                onChange={(event) =>
                  update("catatan_khusus", event.target.value)
                }
                className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
          </div>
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
            disabled={isPending}
            className="h-10 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-7 text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            {isPending ? "Menyimpan..." : "Simpan Data"}
          </button>
        </div>
      </form>
    </div>
  );
}

function AddPetModal({
  customer,
  onClose,
}: {
  customer: CustomerPet["customer"];
  onClose: () => void;
}) {
  const addMutation = useAddCustomerPet();
  const [form, setForm] = useState<CreatePetPayload>({
    nama_hewan: "",
    jenis: "dog",
    ras: "",
    berat: undefined,
    warna: "",
    catatan_khusus: "",
  });
  const update = <K extends keyof CreatePetPayload>(
    key: K,
    value: CreatePetPayload[K],
  ) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await addMutation.mutateAsync({
      customerId: customer.id,
      payload: { ...form, tanggal_lahir: form.tanggal_lahir || undefined },
    });
    onClose();
  }
  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-full sm:max-w-[420px] md:max-w-[520px] overflow-hidden rounded-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)]"
      >
        <div className="flex items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[18px] font-extrabold">Tambah Hewan</h3>
            <p className="mt-1 text-[13px] font-medium text-[#6b7280]">
              Untuk {customer.nama_customer} • {customer.kode_customer}
            </p>
          </div>
          <button type="button" onClick={onClose}>
            <X size={17} />
          </button>
        </div>
        <div className="grid gap-4 px-6 py-6 sm:grid-cols-2">
          <label className="block text-[13px] font-extrabold">
            Nama Hewan <span className="text-red-500">*</span>
            <input
              required
              value={form.nama_hewan}
              onChange={(event) => update("nama_hewan", event.target.value)}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold">
            Jenis
            <div className="mt-2">
              <AppDropdown
                value={form.jenis ?? "dog"}
                options={petSpeciesOptions}
                onChange={(value) => update("jenis", value)}
              />
            </div>
          </label>
          <label className="block text-[13px] font-extrabold">
            Ras
            <input
              value={form.ras ?? ""}
              onChange={(event) => update("ras", event.target.value)}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold">
            Berat (kg)
            <NumberInput
              allowDecimal
              value={form.berat}
              onChange={(value) => update("berat", value)}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold sm:col-span-2">
            Catatan
            <textarea
              value={form.catatan_khusus ?? ""}
              onChange={(event) => update("catatan_khusus", event.target.value)}
              className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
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
            disabled={addMutation.isPending}
            className="h-10 rounded-full bg-[#6100e8] px-7 text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            Tambah Hewan
          </button>
        </div>
      </form>
    </div>
  );
}

function ReminderConfirmModal({
  pet,
  onClose,
  onConfirm,
  isSending,
}: {
  pet: CustomerPet;
  onClose: () => void;
  onConfirm: () => void;
  isSending: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <div className="w-full max-w-full overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-w-[440px] sm:rounded-[24px]">
        <div className="flex items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[18px] font-extrabold tracking-[-0.03em]">
              Kirim Pengingat Grooming?
            </h3>
            <p className="mt-1 text-[13px] font-medium text-[#6b7280]">
              Pesan WhatsApp akan dikirim otomatis via Fonnte.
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
        <div className="px-6 py-5">
          <div className="rounded-[18px] bg-[#f7f4ff] p-4">
            <p className="text-[12px] font-bold text-[#6b7280]">Nomor tujuan</p>
            <p className="mt-1 text-[18px] font-extrabold text-[#111827]">
              {pet.customer.no_hp}
            </p>
            <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
              {pet.customer.nama_customer} • {pet.nama_hewan}
            </p>
          </div>
          <div className="mt-4 rounded-[18px] border border-[#e1e5ee] bg-white p-4">
            <p className="text-[12px] font-bold text-[#6b7280]">
              Preview pesan
            </p>
            <p className="mt-3 whitespace-pre-line text-[13px] font-semibold leading-relaxed text-[#303852]">
              {getReminderMessage(pet)}
            </p>
          </div>
        </div>
        <div className="flex gap-3 border-t border-[#e7eaf1] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 flex-1 rounded-full border border-[#dde2ec] text-[13px] font-extrabold"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSending}
            onClick={onConfirm}
            className="h-10 flex-1 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            {isSending ? "Mengirim..." : "Kirim Pesan"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CustomerPetsPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const [search, setSearch] = useState("");
  const [jenis, setJenis] = useState<PetSpecies | "all">("all");
  const [status, setStatus] = useState<PetStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState("10");
  const [selectedPet, setSelectedPet] = useState<CustomerPet | null>(null);
  const [modal, setModal] = useState<
    "create" | "edit" | "addPet" | "booking" | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomerPet | null>(null);
  const [reminderTarget, setReminderTarget] = useState<CustomerPet | null>(
    null,
  );
  const petsQuery = useCustomerPets({
    search: search || undefined,
    jenis: jenis === "all" ? undefined : jenis,
    status: status === "all" ? undefined : status,
  });
  const summaryQuery = useCustomerPetSummary();
  const pets = useMemo(() => petsQuery.data ?? [], [petsQuery.data]);
  const totalPages = Math.max(1, Math.ceil(pets.length / Number(pageSize)));
  const safePage = Math.min(page, totalPages);
  const paginatedPets = useMemo(
    () =>
      pets.slice(
        (safePage - 1) * Number(pageSize),
        safePage * Number(pageSize),
      ),
    [pets, pageSize, safePage],
  );
  const detail = selectedPet
    ? (pets.find((pet) => pet.id === selectedPet.id) ?? selectedPet)
    : null;
  const summary = summaryQuery.data ?? {
    total: 0,
    dogs: 0,
    cats: 0,
    active: 0,
    inactive: 0,
  };
  const deleteMutation = useDeletePet();
  const reminderMutation = useSendPetGroomingReminder();
  const dogPercent = summary.total
    ? Math.round((summary.dogs / summary.total) * 1000) / 10
    : 0;
  const catPercent = summary.total
    ? Math.round((summary.cats / summary.total) * 1000) / 10
    : 0;

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function updateJenis(value: PetSpecies | "all") {
    setJenis(value);
    setPage(1);
  }

  function updateStatus(value: PetStatus | "all") {
    setStatus(value);
    setPage(1);
  }

  function updatePageSize(value: string) {
    setPageSize(value);
    setPage(1);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget.id);
    if (selectedPet?.id === deleteTarget.id) setSelectedPet(null);
    setDeleteTarget(null);
  }

  async function confirmReminder() {
    if (!reminderTarget) return;
    try {
      await reminderMutation.mutateAsync(reminderTarget.id);
      toast.success(`Pengingat terkirim ke ${reminderTarget.customer.no_hp}`);
      setReminderTarget(null);
    } catch {
      toast.error(
        "Gagal mengirim pengingat. Cek token Fonnte atau nomor tujuan.",
      );
    }
  }

  const cards = [
    {
      title: "Total Hewan",
      value: summary.total,
      note: "Semua hewan terdaftar",
      icon: PawPrint,
      tone: "bg-[#f1ecff] text-[#642cff]",
    },
    {
      title: "Anjing",
      value: summary.dogs,
      note: `${dogPercent}% dari total`,
      icon: Dog,
      tone: "bg-[#fff2de] text-[#b86a00]",
    },
    {
      title: "Kucing",
      value: summary.cats,
      note: `${catPercent}% dari total`,
      icon: Cat,
      tone: "bg-[#ffe8f5] text-[#ff40ad]",
    },
    {
      title: "Hewan Aktif",
      value: summary.active,
      note: "Masih aktif",
      icon: CheckCircle2,
      tone: "bg-[#defbe8] text-[#18a957]",
    },
    {
      title: "Hewan Nonaktif",
      value: summary.inactive,
      note: "Tidak aktif",
      icon: XCircle,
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
            Hewan & Customer
          </h2>
          <p className="mt-1 text-[12px] font-medium text-[#4f5875]">
            Kelola data hewan peliharaan dan pelanggan
          </p>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 md:w-auto md:justify-end">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[10px] border border-[#dde2ec] bg-white px-4 text-[#8a91a1] sm:min-w-[200px] sm:flex-initial md:w-[320px]">
            <Search size={16} className="shrink-0" />
            <input
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Cari nama hewan, owner, atau no. HP..."
              className="min-w-0 flex-1 bg-transparent text-[12px] font-semibold outline-none"
            />
          </label>
          <button
            type="button"
            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[#dde2ec] bg-white px-4 text-[13px] font-bold text-[#5b2eff] sm:w-auto"
          >
            <Import size={16} />
            Import Data
          </button>
          <button
            type="button"
            onClick={() => setModal("create")}
            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] sm:w-auto"
          >
            <Plus size={17} />
            Tambah Data
          </button>
        </div>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner">
          <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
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
                      <Icon size={23} />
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
          <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,34%)] 2xl:grid-cols-[minmax(0,1fr)_330px]">
            <section className="flex min-h-[620px] min-w-0 flex-col overflow-hidden rounded-[18px] border border-[#e1e5ee] bg-white p-4 shadow-[0_16px_40px_rgba(18,24,48,0.04)] sm:p-5">
              <div className="flex min-w-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <label className="flex h-10 min-w-0 w-full items-center gap-2 rounded-[10px] border border-[#dde2ec] bg-white px-4 text-[#8a91a1] xl:w-[360px] xl:flex-initial">
                  <Search size={15} className="shrink-0" />
                  <input
                    value={search}
                    onChange={(event) => updateSearch(event.target.value)}
                    placeholder="Cari nama hewan, jenis, ras, atau owner..."
                    className="min-w-0 flex-1 bg-transparent text-[12px] font-semibold outline-none"
                  />
                </label>
                <div className="flex min-w-0 w-full flex-wrap gap-3 xl:w-auto">
                  <div className="min-w-0 w-full sm:w-40">
                    <AppDropdown
                      value={jenis}
                      options={speciesOptions}
                      onChange={updateJenis}
                    />
                  </div>
                  <div className="min-w-0 w-full sm:w-40">
                    <AppDropdown
                      value={status}
                      options={statusOptions}
                      onChange={updateStatus}
                    />
                  </div>
                </div>
              </div>
              <div className="admin-table-x -mx-1 mt-4 flex-1 min-h-0 px-1 sm:mx-0 sm:px-0">
                <table className="min-w-[980px] w-full border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                      {[
                        "No",
                        "Foto",
                        "Nama Hewan & Owner",
                        "Jenis & Ras",
                        "Umur & Berat",
                        "No. HP Owner",
                        "Terakhir Grooming & Layanan",
                        "Status",
                        "Aksi",
                      ].map((head, index) => (
                        <th
                          key={head}
                          className={`px-4 py-4 ${index === 0 ? "rounded-l-full" : ""} ${index === 8 ? "rounded-r-full text-right" : ""}`}
                        >
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedPets.map((pet, index) => (
                      <tr
                        key={pet.id}
                        onClick={() => setSelectedPet(pet)}
                        className="group cursor-pointer"
                      >
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === pet.id ? "bg-[#faf8ff]" : ""} rounded-l-[22px]`}
                        >
                          {(safePage - 1) * Number(pageSize) + index + 1}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === pet.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <div className="grid h-11 w-11 place-items-center rounded-[10px] bg-[#f1f0ff] text-xl">
                            {pet.jenis === "dog"
                              ? "🐶"
                              : pet.jenis === "cat"
                                ? "🐱"
                                : "🐾"}
                          </div>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === pet.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <p className="text-[13px] font-extrabold">
                            {pet.nama_hewan}
                          </p>
                          <p className="mt-1 text-[12px] font-medium text-[#4f5875]">
                            {pet.customer.nama_customer} •{" "}
                            {pet.customer.kode_customer}
                          </p>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === pet.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <p className="text-[13px] font-bold">
                            {speciesLabels[pet.jenis]}
                          </p>
                          <p className="mt-1 text-[12px] font-medium text-[#4f5875]">
                            {pet.ras || "-"}
                          </p>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[12px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === pet.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <p>{getAge(pet.tanggal_lahir)}</p>
                          <p className="mt-1 text-[#4f5875]">
                            {pet.berat ? `${pet.berat} Kg` : "-"}
                          </p>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === pet.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {pet.customer.no_hp}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[12px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === pet.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <p>{formatDate(pet.last_grooming_at)}</p>
                          <p className="mt-1 text-[#4f5875]">
                            {pet.last_grooming_service || "-"}
                          </p>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === pet.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <PetStatusBadge status={pet.status} />
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-right transition group-hover:bg-[#faf8ff] ${detail?.id === pet.id ? "bg-[#faf8ff]" : ""} rounded-r-[22px]`}
                        >
                          <div className="flex items-center justify-end gap-3">
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                setSelectedPet(pet);
                                setModal("edit");
                              }}
                              className="text-[#6100e8]"
                            >
                              <Edit3 size={17} />
                            </button>
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                setDeleteTarget(pet);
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
                {petsQuery.isLoading && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Memuat data customer dan hewan...
                  </p>
                )}
                {!petsQuery.isLoading && pets.length === 0 && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Belum ada data customer dan hewan.
                  </p>
                )}
              </div>
              {!petsQuery.isLoading && pets.length > 0 && (
                <TablePagination
                  page={safePage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={pets.length}
                  onPageChange={setPage}
                  onPageSizeChange={updatePageSize}
                />
              )}
            </section>
            <aside className="min-w-0 rounded-[18px] border border-[#e1e5ee] bg-white shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
              <div className="flex items-center justify-between px-5 py-4">
                <h3 className="text-[16px] font-extrabold">Detail Hewan</h3>
                {detail && (
                  <button onClick={() => setSelectedPet(null)}>
                    <X size={17} />
                  </button>
                )}
              </div>
              {!detail ? (
                <div className="px-5">
                  <EmptyDetail />
                </div>
              ) : (
                <div>
                  <div className="flex items-start gap-4 border-t border-[#eef1f6] px-5 py-5">
                    <div className="grid h-16 w-16 place-items-center rounded-[14px] bg-[#f1ecff] text-3xl">
                      {detail.jenis === "dog"
                        ? "🐶"
                        : detail.jenis === "cat"
                          ? "🐱"
                          : "🐾"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[20px] font-extrabold">
                          {detail.nama_hewan}
                        </p>
                        <PetStatusBadge status={detail.status} />
                      </div>
                      <p className="mt-1 text-[12px] font-semibold text-[#4f5875]">
                        {speciesLabels[detail.jenis]}{" "}
                        {detail.ras ? `• ${detail.ras}` : ""} •{" "}
                        {getAge(detail.tanggal_lahir)} •{" "}
                        {detail.berat ? `${detail.berat} Kg` : "-"}
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-[#eef1f6] px-5 py-4">
                    <p className="text-[13px] font-extrabold">
                      Informasi Hewan
                    </p>
                    <div className="mt-4 space-y-3 text-[12px]">
                      <p>
                        <span className="font-bold text-[#6b7280]">
                          Kode Hewan
                        </span>
                        <br />
                        <span className="font-extrabold">
                          {detail.kode_hewan}
                        </span>
                      </p>
                      <p>
                        <span className="font-bold text-[#6b7280]">
                          Jenis Kelamin
                        </span>
                        <br />
                        <span className="font-extrabold">
                          {detail.gender ? genderLabels[detail.gender] : "-"}
                        </span>
                      </p>
                      <p>
                        <span className="font-bold text-[#6b7280]">Warna</span>
                        <br />
                        <span className="font-extrabold">
                          {detail.warna || "-"}
                        </span>
                      </p>
                      <p>
                        <span className="font-bold text-[#6b7280]">
                          Tanggal Lahir
                        </span>
                        <br />
                        <span className="font-extrabold">
                          {formatDate(detail.tanggal_lahir)}
                        </span>
                      </p>
                      <p>
                        <span className="font-bold text-[#6b7280]">
                          Catatan Khusus
                        </span>
                        <br />
                        <span className="block rounded-[12px] bg-[#f7f8fb] p-3 font-semibold leading-relaxed">
                          {detail.catatan_khusus || "-"}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-[#eef1f6] px-5 py-4">
                    <p className="text-[13px] font-extrabold">
                      Informasi Owner
                    </p>
                    <div className="mt-4 space-y-3 text-[12px]">
                      <p>
                        <span className="font-bold text-[#6b7280]">
                          Kode Customer
                        </span>
                        <br />
                        <span className="font-extrabold text-[#6100e8]">
                          {detail.customer.kode_customer}
                        </span>
                      </p>
                      <p>
                        <span className="font-bold text-[#6b7280]">
                          Nama Owner
                        </span>
                        <br />
                        <span className="font-extrabold">
                          {detail.customer.nama_customer}
                        </span>
                      </p>
                      <p>
                        <span className="font-bold text-[#6b7280]">No. HP</span>
                        <br />
                        <span className="font-extrabold">
                          {detail.customer.no_hp}
                        </span>
                      </p>
                      <p>
                        <span className="font-bold text-[#6b7280]">Alamat</span>
                        <br />
                        <span className="font-extrabold">
                          {detail.customer.alamat || "-"}
                        </span>
                      </p>
                    </div>
                    <div className="mt-5 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setModal("booking")}
                        className="cursor-pointer rounded-[12px] border border-[#dde2ec] p-3 text-[11px] font-bold text-[#5b2eff] hover:bg-[#f1ecff] transition"
                      >
                        <CalendarDays className="mx-auto mb-1" size={18} />
                        Booking
                      </button>
                      <button
                        onClick={() => setReminderTarget(detail)}
                        className="cursor-pointer rounded-[12px] border border-[#dde2ec] p-3 text-[11px] font-bold text-[#5b2eff] transition hover:bg-[#f1ecff]"
                      >
                        <Bell className="mx-auto mb-1" size={18} />
                        Pengingat
                      </button>
                      <button
                        onClick={() => setModal("edit")}
                        className="cursor-pointer rounded-[12px] border border-[#dde2ec] p-3 text-[11px] font-bold text-[#5b2eff] hover:bg-[#f1ecff] transition"
                      >
                        <Edit3 className="mx-auto mb-1" size={18} />
                        Edit
                      </button>
                    </div>
                    <button
                      onClick={() => setModal("addPet")}
                      className="mt-3 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f1ecff] text-[12px] font-extrabold text-[#6100e8] hover:bg-[#e9e0ff] transition"
                    >
                      <Plus size={16} />
                      Tambah Hewan Owner Ini
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
      {modal === "create" && (
        <CustomerPetFormModal mode="create" onClose={() => setModal(null)} />
      )}
      {modal === "edit" && detail && (
        <CustomerPetFormModal
          mode="edit"
          initial={detail}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "addPet" && detail && (
        <AddPetModal
          customer={detail.customer}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "booking" && detail && (
        <QuickBookingModal pet={detail} onClose={() => setModal(null)} />
      )}
      {reminderTarget && (
        <ReminderConfirmModal
          pet={reminderTarget}
          onClose={() => setReminderTarget(null)}
          onConfirm={() => {
            void confirmReminder();
          }}
          isSending={reminderMutation.isPending}
        />
      )}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
          <div className="w-full max-w-full max-h-[90dvh] overflow-y-auto rounded-t-[22px] bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-h-none sm:max-w-[320px] sm:rounded-[22px] md:max-w-[380px]">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#ffe1df] text-[#ff3347]">
              <Trash2 size={22} />
            </div>
            <h3 className="mt-4 text-center text-[18px] font-extrabold">
              Hapus Hewan?
            </h3>
            <p className="mt-2 text-center text-[13px] font-medium text-[#6b7280]">
              Data{" "}
              <span className="font-bold text-[#111827]">
                {deleteTarget.nama_hewan}
              </span>{" "}
              akan soft delete dengan mengubah{" "}
              <span className="font-bold">status_delete</span> menjadi true.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="h-10 flex-1 rounded-full border border-[#dde2ec] text-[13px] font-extrabold"
              >
                Batal
              </button>
              <button
                disabled={deleteMutation.isPending}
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
