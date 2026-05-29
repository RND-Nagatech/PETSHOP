import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  EllipsisVertical,
  Plus,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { useScrollHeader } from "../hooks/use-scroll-header";
import {
  useAddBookingPayment,
  useBookingSummary,
  useBookings,
  useCreateBooking,
  useUpdateBooking,
  useUpdateBookingStatus,
} from "../hooks/use-bookings";
import { useCustomerPets } from "../hooks/use-customer-pets";
import { useGroomingServices } from "../hooks/use-groomings";
import { useGroomers } from "../hooks/use-groomers";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { api } from "../services/api";
import generateBookingInvoicePDF from "../lib/invoice";
import { useAuthStore } from "../store/auth-store";
import { CurrencyInput } from "../components/ui/currency-input";
import { NumberInput } from "../components/ui/number-input";
import type {
  Booking,
  BookingDeliveryStatus,
  BookingServiceSelectionPayload,
  BookingStatus,
  CreateBookingPayload,
  UpdateBookingPayload,
} from "../services/booking-service";
import type { CustomerPet, PetSpecies } from "../services/customer-pet-service";
import type {
  GroomingPriceRule,
  GroomingServiceItem,
} from "../services/grooming-service";
import { NotificationBell } from "../components/notifications/notification-bell";

const tabs: Array<"Semua" | BookingStatus> = [
  "Semua",
  "Menunggu",
  "Sedang Mandi",
  "Sedang Grooming",
  "Pengeringan",
  "Selesai",
  "Dibatalkan",
];
const statusFlow: BookingStatus[] = [
  "Menunggu",
  "Sedang Mandi",
  "Sedang Grooming",
  "Pengeringan",
  "Selesai",
];
const petSpeciesLabels: Record<PetSpecies, string> = {
  dog: "Anjing",
  cat: "Kucing",
  other: "Lainnya",
};

const statusTone: Record<BookingStatus, string> = {
  Menunggu: "bg-[#eff2f6] text-[#6b7280]",
  "Sedang Mandi": "bg-[#dff4ff] text-[#1b87ff]",
  "Sedang Grooming": "bg-[#fff0cf] text-[#f08a00]",
  Pengeringan: "bg-[#f1ecff] text-[#6100e8]",
  Selesai: "bg-[#daf6e4] text-[#19a55a]",
  Dibatalkan: "bg-[#ffe1df] text-[#ff3b35]",
};

const deliveryFlow: BookingDeliveryStatus[] = [
  "Menunggu Jemput",
  "Dijemput",
  "Diantar ke Rumah",
  "Selesai",
];

function getNextDeliveryStatus(
  status?: BookingDeliveryStatus,
): BookingDeliveryStatus | null {
  const currentIndex = deliveryFlow.indexOf(status ?? "Menunggu Jemput");
  if (currentIndex < 0 || currentIndex >= deliveryFlow.length - 1) return null;
  return deliveryFlow[currentIndex + 1];
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function todayInputDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function getNextStatus(status: BookingStatus) {
  if (status === "Dibatalkan" || status === "Selesai") return null;
  const index = statusFlow.indexOf(status);
  return statusFlow[index + 1] ?? null;
}

function StatusBadge({ booking }: { booking: Pick<Booking, "status"> }) {
  return (
    <span
      className={`inline-flex w-max rounded-full px-3 py-1 text-[12px] font-bold ${statusTone[booking.status]}`}
    >
      {booking.status}
    </span>
  );
}

function PaymentStatusBadge({ status }: { status: Booking["paymentStatus"] }) {
  const isPaid = status === "Lunas";
  return (
    <span
      className={`inline-flex w-max rounded-full px-3 py-1 text-[12px] font-extrabold ${isPaid ? "bg-[#daf6e4] text-[#19a55a]" : "bg-[#ffe1df] text-[#ff3b35]"}`}
    >
      {status}
    </span>
  );
}

function getTotalPaid(booking: Booking) {
  return booking.payments.reduce((total, payment) => total + payment.amount, 0);
}

function isWeightMatchedByCondition(weight: number, rawCondition?: string) {
  const condition = (rawCondition ?? "")
    .toLowerCase()
    .replace(/,/g, ".")
    .replace(/kg/g, "")
    .trim();
  const numbers = condition.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];

  if (/[<≤]/.test(condition) && numbers[0] !== undefined) {
    return condition.includes("=") || condition.includes("≤")
      ? weight <= numbers[0]
      : weight < numbers[0];
  }

  if (/[>≥]/.test(condition) && numbers[0] !== undefined) {
    return condition.includes("=") || condition.includes("≥")
      ? weight >= numbers[0]
      : weight > numbers[0];
  }

  if (numbers.length >= 2) {
    return weight >= numbers[0] && weight <= numbers[1];
  }

  return false;
}

function getPricingRule(
  service: GroomingServiceItem | undefined,
  petWeightKg: number | "",
  selectedRuleIndex: string,
) {
  if (!service) return undefined;
  if (service.pricingType === "fixed") return service.prices[0];
  if (service.pricingType === "by_coat")
    return selectedRuleIndex
      ? service.prices[Number(selectedRuleIndex)]
      : undefined;
  if (petWeightKg === "") return undefined;
  return service.prices.find((rule) =>
    isWeightMatchedByCondition(petWeightKg, rule.condition || rule.label),
  );
}

function getPricingHint(service: GroomingServiceItem | undefined) {
  if (!service) return "Pilih layanan untuk melihat aturan harga.";
  if (service.pricingType === "fixed")
    return "Harga layanan tetap dari master layanan.";
  if (service.pricingType === "by_coat")
    return "Harga mengikuti tipe bulu yang dipilih dari master layanan.";
  return "Harga mengikuti berat hewan dan aturan master layanan.";
}

function getPetTypeLabel(pet: CustomerPet) {
  return pet.ras || petSpeciesLabels[pet.jenis];
}

function CustomerPetPicker({
  search,
  selectedLabel,
  items,
  isLoading,
  onSearchChange,
  onSelect,
}: {
  search: string;
  selectedLabel: string;
  items: CustomerPet[];
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onSelect: (pet: CustomerPet) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const hasSearch = search.trim().length >= 2;

  return (
    <div
      className="relative"
      onBlur={(event) =>
        !event.currentTarget.contains(event.relatedTarget) && setIsOpen(false)
      }
    >
      <div className="flex h-11 items-center gap-2 rounded-full border border-[#dde2ec] bg-white px-4 text-[#8a91a1] transition focus-within:border-[#6a2cff]">
        <Search size={16} />
        <input
          value={isOpen ? search : selectedLabel || search}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            onSearchChange(event.target.value);
            setIsOpen(true);
          }}
          placeholder="Ketik nama customer / hewan / no. HP..."
          className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold text-[#111827] outline-none placeholder:text-[#8a91a1]"
        />
      </div>
      {isOpen && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[80] overflow-hidden rounded-[18px] border border-[#e1e5ee] bg-white shadow-[0_18px_40px_rgba(18,24,48,0.18)]">
          {!hasSearch ? (
            <div className="p-4 text-[12px] font-semibold text-[#6b7280]">
              Ketik minimal 2 huruf untuk mencari customer atau hewan.
            </div>
          ) : isLoading ? (
            <div className="p-4 text-[12px] font-semibold text-[#6b7280]">
              Mencari data customer & hewan...
            </div>
          ) : items.length === 0 ? (
            <div className="p-4 text-[12px] font-semibold text-[#6b7280]">
              Data tidak ditemukan. Kamu tetap bisa input manual.
            </div>
          ) : (
            <div className="max-h-[310px] overflow-y-auto p-2">
              {items.map((pet) => (
                <button
                  key={pet.id}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onSelect(pet);
                    setIsOpen(false);
                  }}
                  className="flex w-full items-start gap-3 rounded-[14px] px-3 py-3 text-left transition hover:bg-[#f7f8fb]"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f1f0ff] text-[17px]">
                    {pet.jenis === "dog"
                      ? "🐶"
                      : pet.jenis === "cat"
                        ? "🐱"
                        : "🐾"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-extrabold text-[#111827]">
                      {pet.nama_hewan} • {pet.customer.nama_customer}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] font-semibold text-[#6b7280]">
                      {pet.customer.kode_customer} • {getPetTypeLabel(pet)}
                      {pet.berat ? ` • ${pet.berat} kg` : ""} •{" "}
                      {pet.customer.no_hp}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PricingPreview({
  items,
  petWeightKg,
}: {
  items: Array<{
    service: GroomingServiceItem;
    rule?: GroomingPriceRule;
  }>;
  petWeightKg?: number | "";
}) {
  const total = items.reduce((sum, item) => sum + (item.rule?.price ?? 0), 0);
  const hasInvalidRule = items.some((item) => !item.rule);
  return (
    <div className="rounded-[18px] border border-[#e5defd] bg-[linear-gradient(135deg,#fbfaff,#f3eeff)] p-4 md:col-span-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[12px] font-extrabold text-[#6b7280]">
            Total Estimasi Harga
          </p>
          <p className="mt-1 text-[24px] font-extrabold tracking-[-0.04em] text-[#6100e8]">
            {items.length && !hasInvalidRule ? formatCurrency(total) : "-"}
          </p>
        </div>
        <div className="rounded-full bg-white px-4 py-2 text-[12px] font-extrabold text-[#303852] shadow-sm">
          {items.length} layanan dipilih
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {items.length === 0 ? (
          <p className="text-[12px] font-semibold leading-relaxed text-[#6b7280]">
            Pilih minimal satu layanan untuk melihat harga.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.service.id}
              className="flex items-center justify-between gap-3 rounded-[12px] bg-white/75 px-3 py-2 text-[12px] font-bold"
            >
              <span className="min-w-0 flex-1 truncate">
                {item.service.name}
                {item.rule
                  ? ` • ${item.rule.label}${item.rule.condition ? ` (${item.rule.condition})` : ""}`
                  : " • rule belum cocok"}
              </span>
              <span className="shrink-0 text-[#6100e8]">
                {item.rule ? formatCurrency(item.rule.price) : "-"}
              </span>
            </div>
          ))
        )}
      </div>
      {items.some((item) => item.service.pricingType === "by_size") && (
        <p className="mt-3 text-[12px] font-semibold leading-relaxed text-[#6b7280]">
          Harga layanan berbasis berat mengikuti berat hewan{" "}
          {petWeightKg !== "" ? `${petWeightKg} kg` : "yang diinput"}.
        </p>
      )}
    </div>
  );
}

type SelectedBookingService = {
  serviceId: string;
  selectedRuleIndex: string;
};

function getSelectedServiceItems(
  selectedServices: SelectedBookingService[],
  groomingServices: GroomingServiceItem[],
  petWeightKg: number | "",
) {
  return selectedServices
    .map((selected) => {
      const service = groomingServices.find(
        (item) => item.id === selected.serviceId,
      );
      if (!service) return undefined;
      return {
        selected,
        service,
        rule: getPricingRule(service, petWeightKg, selected.selectedRuleIndex),
      };
    })
    .filter(Boolean) as Array<{
    selected: SelectedBookingService;
    service: GroomingServiceItem;
    rule?: GroomingPriceRule;
  }>;
}

function buildBookingServicesPayload(
  items: ReturnType<typeof getSelectedServiceItems>,
  petWeightKg: number | "",
): BookingServiceSelectionPayload[] {
  return items.map(({ selected, service, rule }) => ({
    serviceId: service.id,
    service: service.name,
    petWeightKg:
      service.pricingType === "by_size" && petWeightKg !== ""
        ? petWeightKg
        : undefined,
    selectedPriceRuleIndex: selected.selectedRuleIndex
      ? Number(selected.selectedRuleIndex)
      : undefined,
    selectedPriceRuleLabel: rule?.label,
  }));
}

function MultiServicePicker({
  services,
  selectedServices,
  isLoading,
  petWeightKg,
  onChange,
}: {
  services: GroomingServiceItem[];
  selectedServices: SelectedBookingService[];
  isLoading?: boolean;
  petWeightKg: number | "";
  onChange: (services: SelectedBookingService[]) => void;
}) {
  const availableOptions: DropdownOption[] = services
    .filter(
      (service) =>
        !selectedServices.some((selected) => selected.serviceId === service.id),
    )
    .map((service) => ({
      value: service.id,
      label: service.name,
      description: `${service.shortDescription} • mulai ${formatCurrency(service.startingPrice)}`,
      meta: service.durationMinutes ? `${service.durationMinutes}m` : undefined,
    }));
  const selectedItems = getSelectedServiceItems(
    selectedServices,
    services,
    petWeightKg,
  );

  return (
    <div className="rounded-[18px] border border-[#dde2ec] bg-white p-3">
      <AppDropdown
        value=""
        options={availableOptions}
        placeholder={isLoading ? "Memuat layanan..." : "Tambah layanan"}
        disabled={isLoading}
        onChange={(serviceId) =>
          onChange([...selectedServices, { serviceId, selectedRuleIndex: "" }])
        }
      />
      <div className="mt-3 space-y-2">
        {selectedItems.length === 0 ? (
          <p className="rounded-[14px] bg-[#f7f8fb] px-3 py-3 text-[12px] font-semibold text-[#6b7280]">
            Belum ada layanan dipilih. Kamu bisa pilih lebih dari satu layanan.
          </p>
        ) : (
          selectedItems.map(({ selected, service, rule }) => {
            const coatOptions: DropdownOption[] = service.prices.map(
              (priceRule, index) => ({
                value: String(index),
                label: priceRule.label,
                description: priceRule.condition || service.shortDescription,
                meta: formatCurrency(priceRule.price),
              }),
            );
            return (
              <div
                key={service.id}
                className="rounded-[14px] border border-[#eee8ff] bg-[#fbfaff] p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-extrabold">
                      {service.name}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-[#6b7280]">
                      {rule
                        ? `${rule.label}${rule.condition ? ` • ${rule.condition}` : ""}`
                        : getPricingHint(service)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[12px] font-extrabold text-[#6100e8]">
                      {rule ? formatCurrency(rule.price) : "-"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange(
                          selectedServices.filter(
                            (item) => item.serviceId !== service.id,
                          ),
                        )
                      }
                      className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#ff3347]"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
                {service.pricingType === "by_coat" && (
                  <div className="mt-3">
                    <AppDropdown
                      value={selected.selectedRuleIndex}
                      options={coatOptions}
                      placeholder="Pilih tipe bulu"
                      onChange={(selectedRuleIndex) =>
                        onChange(
                          selectedServices.map((item) =>
                            item.serviceId === service.id
                              ? { ...item, selectedRuleIndex }
                              : item,
                          ),
                        )
                      }
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function EditBookingModal({
  booking,
  onClose,
}: {
  booking: Booking;
  onClose: () => void;
}) {
  const updateBooking = useUpdateBooking();
  const groomingServicesQuery = useGroomingServices({ status: "active" });
  const groomingServices = groomingServicesQuery.data ?? [];
  const groomersQuery = useGroomers();
  const groomerOptions: DropdownOption[] = (groomersQuery.data ?? []).map(
    (g) => ({
      value: g.nama_groomer,
      label: g.nama_groomer,
      meta: g.kode_groomer,
    }),
  );
  const bookingDate = booking.bookingAt ? booking.bookingAt.slice(0, 10) : "";
  const bookingTime = booking.bookingAt
    ? new Date(booking.bookingAt).toTimeString().slice(0, 5)
    : "";
  const initialServices =
    booking.services?.length > 0
      ? booking.services
      : booking.serviceSnapshot
        ? [booking.serviceSnapshot]
        : [];
  const [selectedServices, setSelectedServices] = useState<
    SelectedBookingService[]
  >(
    initialServices.map((service) => ({
      serviceId: service.serviceId ?? "",
      selectedRuleIndex:
        service.selectedRuleIndex !== undefined
          ? String(service.selectedRuleIndex)
          : "",
    })),
  );
  const [form, setForm] = useState({
    petName: booking.petName,
    petType: booking.petType,
    ownerName: booking.ownerName,
    ownerPhone: booking.ownerPhone,
    petWeightKg:
      initialServices.find((service) => service.petWeightKg !== undefined)
        ?.petWeightKg ?? ("" as number | ""),
    groomer: booking.groomer,
    date: bookingDate,
    time: bookingTime,
    notes: booking.notes ?? "",
  });
  const update = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const selectedServiceItems = getSelectedServiceItems(
    selectedServices,
    groomingServices,
    form.petWeightKg,
  );
  const needsWeight = selectedServiceItems.some(
    (item) => item.service.pricingType === "by_size",
  );
  const canSubmitServices =
    selectedServiceItems.length > 0 &&
    selectedServiceItems.length === selectedServices.length &&
    selectedServiceItems.every((item) => item.rule);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: UpdateBookingPayload = {
      petName: form.petName,
      petType: form.petType,
      ownerName: form.ownerName,
      ownerPhone: form.ownerPhone,
      services: buildBookingServicesPayload(
        selectedServiceItems,
        form.petWeightKg,
      ),
      petWeightKg: form.petWeightKg === "" ? undefined : form.petWeightKg,
      groomer: form.groomer,
      bookingAt: new Date(`${form.date}T${form.time}:00`).toISOString(),
      notes: form.notes,
    };
    await updateBooking.mutateAsync({ id: booking.id, payload });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[3px] sm:items-center sm:px-4">
      <form
        onSubmit={submit}
        className="flex max-h-[90dvh] w-full max-w-full sm:max-w-[520px] md:max-w-[640px] flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:rounded-[24px]"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#e7eaf1] px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <h3 className="text-[17px] font-extrabold tracking-[-0.03em] sm:text-[18px]">
              Edit Data Booking
            </h3>
            <p className="mt-1 text-[12px] font-medium text-[#6b7280] sm:text-[13px]">
              Ubah data booking {booking.petName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-[#f4f6fb]"
          >
            <X size={17} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid gap-4 px-5 py-5 sm:gap-5 sm:px-6 sm:py-6 md:grid-cols-2">
            <label className="block text-[13px] font-extrabold">
              Nama Hewan <span className="text-red-500">*</span>
              <input
                required
                value={form.petName}
                onChange={(event) => update("petName", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Ras / Jenis <span className="text-red-500">*</span>
              <input
                required
                value={form.petType}
                onChange={(event) => update("petType", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Nama Owner <span className="text-red-500">*</span>
              <input
                required
                value={form.ownerName}
                onChange={(event) => update("ownerName", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              No. HP Owner <span className="text-red-500">*</span>
              <input
                required
                value={form.ownerPhone}
                onChange={(event) => update("ownerPhone", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
                placeholder="0812-xxxx-xxxx"
              />
            </label>
            <div className="block text-[13px] font-extrabold md:col-span-2">
              Layanan <span className="text-red-500">*</span>
              <div className="mt-2">
                <MultiServicePicker
                  services={groomingServices}
                  selectedServices={selectedServices}
                  isLoading={groomingServicesQuery.isLoading}
                  petWeightKg={form.petWeightKg}
                  onChange={setSelectedServices}
                />
              </div>
            </div>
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
            {needsWeight && (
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
            <label className="block text-[13px] font-extrabold">
              Tanggal <span className="text-red-500">*</span>
              <input
                required
                type="date"
                value={form.date}
                onChange={(event) => update("date", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Waktu <span className="text-red-500">*</span>
              <input
                required
                type="time"
                value={form.time}
                onChange={(event) => update("time", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <PricingPreview
              items={selectedServiceItems}
              petWeightKg={form.petWeightKg}
            />
            <label className="block text-[13px] font-extrabold md:col-span-2">
              Catatan
              <textarea
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
          </div>
        </div>
        <div className="flex shrink-0 justify-end gap-3 border-t border-[#e7eaf1] px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-10 flex-1 rounded-full border border-[#dde2ec] px-6 text-[13px] font-extrabold sm:flex-none"
          >
            Batal
          </button>
          <button
            disabled={updateBooking.isPending || !canSubmitServices}
            className="h-10 flex-1 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-7 text-[13px] font-extrabold text-white disabled:opacity-60 sm:flex-none"
          >
            {updateBooking.isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}

function BookingModal({ onClose }: { onClose: () => void }) {
  const createBooking = useCreateBooking();
  const [customerPetSearch, setCustomerPetSearch] = useState("");
  const [selectedCustomerPetLabel, setSelectedCustomerPetLabel] = useState("");
  const customerPetsQuery = useCustomerPets({
    status: "active",
    search:
      customerPetSearch.trim().length >= 2
        ? customerPetSearch.trim()
        : undefined,
    limit: 5,
  });
  const customerPets = customerPetsQuery.data ?? [];
  const groomingServicesQuery = useGroomingServices({ status: "active" });
  const groomingServices = groomingServicesQuery.data ?? [];
  const groomersQuery = useGroomers();
  const groomerOptions: DropdownOption[] = (groomersQuery.data ?? []).map(
    (g) => ({
      value: g.nama_groomer,
      label: g.nama_groomer,
      meta: g.kode_groomer,
    }),
  );
  const [form, setForm] = useState({
    customerId: "",
    petId: "",
    petName: "",
    petType: "",
    ownerName: "",
    ownerPhone: "",
    petWeightKg: "" as number | "",
    groomer: "",
    date: todayInputDate(),
    time: "",
    notes: "",
  });
  const update = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));
  const [selectedServices, setSelectedServices] = useState<
    SelectedBookingService[]
  >([]);
  const selectedServiceItems = getSelectedServiceItems(
    selectedServices,
    groomingServices,
    form.petWeightKg,
  );
  const needsWeight = selectedServiceItems.some(
    (item) => item.service.pricingType === "by_size",
  );
  const canSubmitServices =
    selectedServiceItems.length > 0 &&
    selectedServiceItems.length === selectedServices.length &&
    selectedServiceItems.every((item) => item.rule);

  function selectCustomerPet(pet: CustomerPet) {
    setSelectedCustomerPetLabel(
      `${pet.nama_hewan} • ${pet.customer.nama_customer}`,
    );
    setCustomerPetSearch("");
    setForm((current) => ({
      ...current,
      customerId: pet.customer.id,
      petId: pet.id,
      petName: pet.nama_hewan,
      petType: getPetTypeLabel(pet),
      ownerName: pet.customer.nama_customer,
      ownerPhone: pet.customer.no_hp,
      petWeightKg: pet.berat ?? current.petWeightKg,
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: CreateBookingPayload = {
      customerId: form.customerId || undefined,
      petId: form.petId || undefined,
      petName: form.petName,
      petType: form.petType,
      ownerName: form.ownerName,
      ownerPhone: form.ownerPhone,
      services: buildBookingServicesPayload(
        selectedServiceItems,
        form.petWeightKg,
      ),
      petWeightKg: form.petWeightKg === "" ? undefined : form.petWeightKg,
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
              Booking Baru
            </h3>
            <p className="mt-1 text-[13px] font-medium text-[#6b7280]">
              Tambahkan booking grooming baru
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
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid gap-5 px-6 py-6 md:grid-cols-2">
            <label className="block text-[13px] font-extrabold md:col-span-2">
              Pilih Customer & Hewan{" "}
              <span className="text-[12px] font-semibold text-[#8a91a1]">
                (opsional)
              </span>
              <div className="mt-2">
                <CustomerPetPicker
                  search={customerPetSearch}
                  selectedLabel={selectedCustomerPetLabel}
                  items={
                    customerPetSearch.trim().length >= 2 ? customerPets : []
                  }
                  isLoading={customerPetsQuery.isLoading}
                  onSearchChange={(value) => {
                    setCustomerPetSearch(value);
                    setSelectedCustomerPetLabel("");
                  }}
                  onSelect={selectCustomerPet}
                />
              </div>
              <p className="mt-2 text-[12px] font-semibold text-[#6b7280]">
                Ketik minimal 2 huruf. Hasil dibatasi 5 data dan bisa discroll.
                Tetap bisa input manual untuk customer walk-in.
              </p>
            </label>
            <label className="block text-[13px] font-extrabold">
              Nama Hewan <span className="text-red-500">*</span>
              <input
                required
                value={form.petName}
                onChange={(event) => update("petName", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
                placeholder="Contoh: Mochi"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Ras / Jenis <span className="text-red-500">*</span>
              <input
                required
                value={form.petType}
                onChange={(event) => update("petType", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
                placeholder="Contoh: Persia"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Nama Owner <span className="text-red-500">*</span>
              <input
                required
                value={form.ownerName}
                onChange={(event) => update("ownerName", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              No. HP Owner <span className="text-red-500">*</span>
              <input
                required
                value={form.ownerPhone}
                onChange={(event) => update("ownerPhone", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
                placeholder="0812-xxxx-xxxx"
              />
            </label>
            <div className="block text-[13px] font-extrabold md:col-span-2">
              Layanan <span className="text-red-500">*</span>
              <div className="mt-2">
                <MultiServicePicker
                  services={groomingServices}
                  selectedServices={selectedServices}
                  isLoading={groomingServicesQuery.isLoading}
                  petWeightKg={form.petWeightKg}
                  onChange={setSelectedServices}
                />
              </div>
            </div>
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
            {needsWeight && (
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
            <label className="block text-[13px] font-extrabold">
              Tanggal <span className="text-red-500">*</span>
              <input
                required
                type="date"
                value={form.date}
                onChange={(event) => update("date", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <label className="block text-[13px] font-extrabold">
              Waktu <span className="text-red-500">*</span>
              <input
                required
                type="time"
                value={form.time}
                onChange={(event) => update("time", event.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
              />
            </label>
            <PricingPreview
              items={selectedServiceItems}
              petWeightKg={form.petWeightKg}
            />
            <label className="block text-[13px] font-extrabold md:col-span-2">
              Catatan
              <textarea
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
                placeholder="Catatan khusus grooming..."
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
            disabled={createBooking.isPending || !canSubmitServices}
            className="h-10 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-7 text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            {createBooking.isPending ? "Menyimpan..." : "Simpan Booking"}
          </button>
        </div>
      </form>
    </div>
  );
}

function PaymentModal({
  booking,
  onClose,
}: {
  booking: Booking;
  onClose: () => void;
}) {
  const addPayment = useAddBookingPayment();
  const [method, setMethod] = useState<"cash" | "non_cash">("cash");
  const remaining = Math.max(booking.price - getTotalPaid(booking), 0);
  const [amountNum, setAmountNum] = useState<number>(
    Math.max(booking.price - getTotalPaid(booking), 0) || booking.price,
  );

  async function submitPayment() {
    if (!amountNum || amountNum < 1) return;
    await addPayment.mutateAsync({
      id: booking.id,
      payload: { method, amount: amountNum },
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <div className="w-full max-w-full sm:max-w-[360px] md:max-w-[460px] overflow-hidden rounded-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)]">
        <div className="flex items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[18px] font-extrabold tracking-[-0.03em]">
              Pembayaran Booking
            </h3>
            <p className="mt-1 text-[13px] font-medium text-[#6b7280]">
              {booking.petName} • {booking.service}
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
        <div className="space-y-5 px-6 py-6">
          <div className="grid gap-3 rounded-[18px] bg-[#f7f8fb] p-4">
            <div>
              <p className="text-[12px] font-bold text-[#6b7280]">
                Total Bayar
              </p>
              <p className="mt-1 text-[28px] font-extrabold text-[#6100e8]">
                {formatCurrency(booking.price)}
              </p>
            </div>
            <div className="flex items-center justify-between text-[12px] font-bold text-[#6b7280]">
              <span>Sudah dibayar</span>
              <span>{formatCurrency(getTotalPaid(booking))}</span>
            </div>
            <div className="flex items-center justify-between text-[12px] font-bold text-[#111827]">
              <span>Sisa bayar</span>
              <span>{formatCurrency(remaining)}</span>
            </div>
          </div>
          <div>
            <p className="text-[13px] font-extrabold">Metode Pembayaran</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod("cash")}
                className={`h-11 rounded-full border text-[13px] font-extrabold ${method === "cash" ? "border-[#6100e8] bg-[#f1ecff] text-[#6100e8]" : "border-[#dde2ec] text-[#303852]"}`}
              >
                Cash
              </button>
              <button
                type="button"
                onClick={() => setMethod("non_cash")}
                className={`h-11 rounded-full border text-[13px] font-extrabold ${method === "non_cash" ? "border-[#6100e8] bg-[#f1ecff] text-[#6100e8]" : "border-[#dde2ec] text-[#303852]"}`}
              >
                Non Cash
              </button>
            </div>
          </div>
          <label className="block text-[13px] font-extrabold">
            Nominal Diterima
            <div className="mt-2">
              <CurrencyInput
                value={amountNum}
                onChange={(v) => setAmountNum(v)}
                className="h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-medium outline-none focus:border-[#6a2cff]"
                placeholder={formatCurrency(remaining || booking.price)}
              />
            </div>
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
            type="button"
            disabled={addPayment.isPending || !amountNum}
            onClick={submitPayment}
            className="h-10 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-7 text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            {addPayment.isPending ? "Menyimpan..." : "Konfirmasi Bayar"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function BookingPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedTab, setSelectedTab] = useState<"Semua" | BookingStatus>(
    "Semua",
  );
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [paymentBooking, setPaymentBooking] = useState<Booking | null>(null);
  const [editBooking, setEditBooking] = useState<Booking | null>(null);
  const [confirmStatus, setConfirmStatus] = useState<{
    booking: Booking;
    next: BookingStatus;
  } | null>(null);
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState<"10" | "20" | "50">("10");

  useEffect(() => {
    if (!openActionId) return;
    const handler = () => setOpenActionId(null);
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [openActionId]);

  const updateBooking = useUpdateBooking();
  const updateStatus = useUpdateBookingStatus();
  const todayDate = todayInputDate();
  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const status = selectedTab === "Semua" ? undefined : selectedTab;
  const bookingsQuery = useBookings({ status, search: search || undefined });
  const summaryQuery = useBookingSummary(todayDate);
  const bookings = useMemo(
    () => bookingsQuery.data ?? [],
    [bookingsQuery.data],
  );
  const summary = summaryQuery.data ?? {
    total: 0,
    ongoing: 0,
    completed: 0,
    cancelled: 0,
  };
  const totalPages = Math.max(1, Math.ceil(bookings.length / Number(perPage)));
  const pagedBookings = useMemo(
    () => bookings.slice((page - 1) * Number(perPage), page * Number(perPage)),
    [bookings, page, perPage],
  );
  const detail = useMemo(
    () =>
      selectedBooking
        ? (bookings.find((booking) => booking.id === selectedBooking.id) ??
          selectedBooking)
        : null,
    [bookings, selectedBooking],
  );
  const nextStatus = detail ? getNextStatus(detail.status) : null;
  const nextDeliveryStatus =
    detail?.deliveryMode === "pickup"
      ? getNextDeliveryStatus(detail.deliveryStatus)
      : null;

  async function moveToNextStatus(booking: Booking, next: BookingStatus) {
    await updateStatus.mutateAsync({ id: booking.id, status: next });
    setSelectedBooking({ ...booking, status: next });
  }

  async function cancelBooking(booking: Booking) {
    await updateStatus.mutateAsync({ id: booking.id, status: "Dibatalkan" });
    if (selectedBooking?.id === booking.id) {
      setSelectedBooking({ ...booking, status: "Dibatalkan" });
    }
  }

  async function moveToNextDeliveryStatus(
    booking: Booking,
    next: BookingDeliveryStatus,
  ) {
    const updated = await updateBooking.mutateAsync({
      id: booking.id,
      payload: { deliveryStatus: next },
    });
    setSelectedBooking(updated);
  }

  const summaryCards = [
    {
      title: "Total Booking Hari Ini",
      value: summary.total,
      note: "Data hari ini",
      icon: CalendarDays,
      tone: "bg-[#f1ecff] text-[#642cff]",
      noteTone: "text-[#16a34a]",
    },
    {
      title: "Sedang Berlangsung",
      value: summary.ongoing,
      note: "Aktif diproses",
      icon: Clock3,
      tone: "bg-[#fff1c9] text-[#f2a900]",
      noteTone: "text-[#16a34a]",
    },
    {
      title: "Selesai Hari Ini",
      value: summary.completed,
      note: "Selesai grooming",
      icon: Check,
      tone: "bg-[#d9fbdf] text-[#22b94e]",
      noteTone: "text-[#16a34a]",
    },
    {
      title: "Dibatalkan",
      value: summary.cancelled,
      note: "Booking batal",
      icon: XCircle,
      tone: "bg-[#ffe1df] text-[#ff3b35]",
      noteTone: "text-[#ff3b35]",
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white shadow-none"}`}
      >
        <div className="min-w-0">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">
            Booking Grooming
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Booking Grooming
          </p>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 md:w-auto md:justify-end">
          <NotificationBell />
          <div className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-[8px] border border-[#dfe4ef] bg-white px-3 text-[13px] font-semibold text-[#19213d] shadow-sm sm:flex-initial sm:px-4">
            <CalendarDays size={16} className="shrink-0 text-[#4f5875]" />
            <span className="truncate">{todayLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] sm:w-auto"
          >
            <Plus size={17} />
            Booking Baru
          </button>
        </div>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner">
          <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-4">
            {summaryCards.map((item) => {
              const Icon = item.icon;
              return (
                <section
                  key={item.title}
                  className="rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${item.tone}`}
                    >
                      <Icon size={21} />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-[#6b7280]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[23px] font-extrabold tracking-[-0.04em]">
                        {item.value}
                      </p>
                      <p
                        className={`mt-2 text-[12px] font-bold ${item.noteTone}`}
                      >
                        {item.note}
                      </p>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
          <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,34%)] 2xl:grid-cols-[minmax(0,1fr)_330px]">
            <section className="flex min-h-[620px] min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#e1e5ee] bg-white p-4 shadow-[0_16px_40px_rgba(18,24,48,0.04)] sm:p-5">
              <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-full bg-[#eef1f6] p-1.5 [-webkit-overflow-scrolling:touch]">
                  <div className="flex w-max min-w-0 flex-nowrap gap-1.5">
                    {tabs.map((tab) => (
                      <button
                        key={tab}
                        onClick={() => {
                          setSelectedTab(tab);
                          setPage(1);
                        }}
                        className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[11px] font-extrabold 2xl:px-4 2xl:text-[12px] ${selectedTab === tab ? "bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-white shadow-lg shadow-purple-200" : "text-[#6b7280]"}`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="flex h-9 w-full shrink-0 items-center gap-2 rounded-full border border-[#dde2ec] bg-white px-4 text-[#8a91a1] xl:w-[260px] 2xl:w-[310px]">
                  <Search size={15} />
                  <input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    className="min-w-0 flex-1 bg-transparent text-[12px] font-medium outline-none placeholder:text-[#8a91a1]"
                    placeholder="Cari booking, nama hewan..."
                  />
                </label>
              </div>
              <div className="admin-table-x -mx-1 mt-4 flex-1 min-h-0 px-1 sm:mx-0 sm:px-0">
                <table className="min-w-[1120px] w-full border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                      {[
                        "No",
                        "Waktu",
                        "Hewan",
                        "Owner",
                        "Layanan",
                        "Groomer",
                        "Status",
                        "Pembayaran",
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
                    {pagedBookings.map((booking, index) => (
                      <tr
                        key={booking.id}
                        onClick={() => setSelectedBooking(booking)}
                        className="group cursor-pointer"
                      >
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === booking.id ? "bg-[#faf8ff]" : ""} rounded-l-[22px]`}
                        >
                          {(page - 1) * Number(perPage) + index + 1}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-extrabold transition group-hover:bg-[#faf8ff] ${detail?.id === booking.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {formatTime(booking.bookingAt)}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === booking.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#f1f0ff] text-[15px]">
                              🐾
                            </div>
                            <div>
                              <p className="text-[13px] font-extrabold">
                                {booking.petName}
                              </p>
                              <p className="text-[12px] font-medium text-[#6b7280]">
                                {booking.petType}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === booking.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <p className="text-[13px] font-semibold">
                            {booking.ownerName}
                          </p>
                          <p className="text-[12px] font-medium text-[#6b7280]">
                            {booking.ownerPhone}
                          </p>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] ${detail?.id === booking.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {booking.service}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === booking.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#6b35f4] text-[11px] font-extrabold text-white">
                              {booking.groomer[0] ?? "G"}
                            </span>
                            <span className="text-[13px] font-semibold">
                              {booking.groomer}
                            </span>
                          </div>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === booking.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <StatusBadge booking={booking} />
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === booking.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <PaymentStatusBadge status={booking.paymentStatus} />
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-right transition group-hover:bg-[#faf8ff] ${detail?.id === booking.id ? "bg-[#faf8ff]" : ""} rounded-r-[22px]`}
                        >
                          <div className="relative inline-block">
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
                                setOpenActionId((current) =>
                                  current === booking.id ? null : booking.id,
                                );
                              }}
                              className="rounded-full p-1 hover:bg-[#f1ecff]"
                            >
                              <EllipsisVertical size={18} />
                            </button>
                            {openActionId === booking.id && (
                              <div
                                onClick={(event) => event.stopPropagation()}
                                className="absolute right-[calc(100%+10px)] top-1/2 z-50 w-44 -translate-y-1/2 rounded-[14px] border border-[#e1e5ee] bg-white p-2 text-left shadow-[0_18px_40px_rgba(18,24,48,0.18)]"
                              >
                                <button
                                  onClick={() => {
                                    setEditBooking(booking);
                                    setOpenActionId(null);
                                  }}
                                  className="block w-full rounded-[10px] px-3 py-2 text-left text-[12px] font-bold text-[#303852] transition hover:bg-[#efe9ff] hover:text-[#5b2eff]"
                                >
                                  Edit Data Booking
                                </button>
                                <button
                                  disabled={
                                    !(
                                      booking.status === "Selesai" &&
                                      booking.paymentStatus === "Lunas"
                                    )
                                  }
                                  onClick={async () => {
                                    setOpenActionId(null);
                                    if (
                                      !(
                                        booking.status === "Selesai" &&
                                        booking.paymentStatus === "Lunas"
                                      )
                                    )
                                      return;
                                    try {
                                      const res = await api.get(
                                        `/bookings/${booking.id}`,
                                      );
                                      const data = res.data.data;
                                      const cashier =
                                        useAuthStore.getState().user
                                          ?.username ?? "";
                                      await generateBookingInvoicePDF(
                                        data,
                                        cashier,
                                      );
                                    } catch (err) {
                                      console.error(
                                        "Failed to generate invoice",
                                        err,
                                      );
                                      alert("Gagal membuat nota. Coba lagi.");
                                    }
                                  }}
                                  className="block w-full rounded-[10px] px-3 py-2 text-left text-[12px] font-bold text-[#303852] transition hover:bg-[#efe9ff] hover:text-[#5b2eff] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  Cetak Nota
                                </button>
                                {booking.status !== "Dibatalkan" &&
                                  booking.status !== "Selesai" &&
                                  booking.status === "Menunggu" && (
                                    <>
                                      <div className="my-1 h-px bg-[#f0f2f7]" />
                                      <button
                                        onClick={() => {
                                          setOpenActionId(null);
                                          cancelBooking(booking);
                                        }}
                                        className="block w-full rounded-[10px] px-3 py-2 text-left text-[12px] font-bold text-[#ff3b35] transition hover:bg-[#fff1f0]"
                                      >
                                        Batalkan Booking
                                      </button>
                                    </>
                                  )}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {bookingsQuery.isLoading && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Memuat booking...
                  </p>
                )}
                {!bookingsQuery.isLoading && bookings.length === 0 && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Belum ada data booking dari backend.
                  </p>
                )}
              </div>
              <div className="mt-auto flex flex-col gap-3 pt-5 text-[13px] font-medium text-[#6b7280] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <span>Tampilkan</span>
                  <div className="w-24">
                    <AppDropdown
                      value={perPage}
                      options={(["10", "20", "50"] as const).map((v) => ({
                        value: v,
                        label: v,
                      }))}
                      placement="top"
                      onChange={(v) => {
                        setPerPage(v as typeof perPage);
                        setPage(1);
                      }}
                    />
                  </div>
                  <span>per halaman</span>
                </div>
                <div className="flex items-center gap-2">
                  <p>
                    Menampilkan{" "}
                    {bookings.length ? (page - 1) * Number(perPage) + 1 : 0} -{" "}
                    {Math.min(page * Number(perPage), bookings.length)} dari{" "}
                    {bookings.length} data
                  </p>
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-[#dde2ec] disabled:opacity-40"
                  >
                    ‹
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (p) => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`grid h-8 w-8 place-items-center rounded-full ${p === page ? "bg-[#6100e8] font-bold text-white" : "border border-[#dde2ec]"}`}
                      >
                        {p}
                      </button>
                    ),
                  )}
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-[#dde2ec] disabled:opacity-40"
                  >
                    ›
                  </button>
                </div>
              </div>
            </section>
            <aside className="min-w-0 rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-extrabold">Detail Booking</h3>
                {detail && (
                  <button onClick={() => setSelectedBooking(null)}>
                    <X size={17} />
                  </button>
                )}
              </div>
              {!detail ? (
                <div className="mt-12 rounded-[18px] border border-dashed border-[#d9deea] bg-[#fafbff] p-6 text-center">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#f1ecff] text-xl">
                    🐾
                  </div>
                  <p className="mt-4 text-[13px] font-bold text-[#111827]">
                    Pilih booking dulu
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-[#6b7280]">
                    Klik salah satu data booking di tabel untuk melihat
                    detailnya.
                  </p>
                </div>
              ) : (
                <div className="mt-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-14 w-14 place-items-center rounded-full bg-[#f1f0ff] text-xl">
                        🐾
                      </div>
                      <div>
                        <p className="text-[17px] font-extrabold">
                          {detail.petName}
                        </p>
                        <p className="text-[12px] font-semibold text-[#6b7280]">
                          {detail.petType}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <StatusBadge booking={detail} />
                    <PaymentStatusBadge status={detail.paymentStatus} />
                    {detail.deliveryMode === "pickup" && (
                      <span className="rounded-full bg-[#e8f2ff] px-3 py-1 text-[11px] font-extrabold text-[#2563eb]">
                        {detail.deliveryStatus}
                      </span>
                    )}
                  </div>
                  <div className="mt-6 space-y-4">
                    <div>
                      <p className="text-[12px] font-bold text-[#6b7280]">
                        Waktu Booking
                      </p>
                      <p className="text-[13px] font-extrabold">
                        {formatDateTime(detail.bookingAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] font-bold text-[#6b7280]">
                        Layanan
                      </p>
                      <p className="text-[13px] font-extrabold">
                        {detail.service}
                      </p>
                      {detail.serviceSnapshot && (
                        <p className="mt-1 text-[11px] font-bold text-[#6b7280]">
                          {detail.serviceSnapshot.selectedRuleLabel}
                          {detail.serviceSnapshot.selectedRuleCondition
                            ? ` • ${detail.serviceSnapshot.selectedRuleCondition}`
                            : ""}
                          {detail.serviceSnapshot.petWeightKg !== undefined
                            ? ` • ${detail.serviceSnapshot.petWeightKg} kg`
                            : ""}
                        </p>
                      )}
                      <p className="mt-1 text-[12px] font-extrabold text-[#6100e8]">
                        {formatCurrency(detail.price)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] font-bold text-[#6b7280]">
                        Groomer
                      </p>
                      <p className="text-[13px] font-extrabold">
                        {detail.groomer}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] font-bold text-[#6b7280]">
                        Estimasi Selesai
                      </p>
                      <p className="text-[13px] font-extrabold">
                        {formatDateTime(detail.estimatedEndAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] font-bold text-[#6b7280]">
                        Catatan
                      </p>
                      <p className="text-[13px] font-extrabold leading-snug">
                        {detail.notes || "-"}
                      </p>
                    </div>
                    {detail.deliveryMode === "pickup" && (
                      <div>
                        <p className="text-[12px] font-bold text-[#6b7280]">
                          Status Antar Jemput
                        </p>
                        <p className="text-[13px] font-extrabold">
                          {detail.deliveryStatus}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="mt-7">
                    <h4 className="text-[14px] font-extrabold">
                      Status Progress
                    </h4>
                    <div className="mt-4 space-y-3">
                      {statusFlow.map((step) => (
                        <div
                          key={step}
                          className="grid grid-cols-[18px_1fr_auto] items-center gap-2 text-[13px]"
                        >
                          <span
                            className={`h-3.5 w-3.5 rounded-full border ${step === detail.status ? "border-[#6100e8] bg-[#6100e8]" : "border-[#cfd6e3]"}`}
                          />
                          <span
                            className={`font-bold ${step === detail.status ? "text-[#111827]" : "text-[#8a91a1]"}`}
                          >
                            {step}
                          </span>
                          <span className="text-[12px] font-semibold text-[#8a91a1]"></span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-8 grid grid-cols-2 gap-3">
                    {detail.deliveryMode === "pickup" && (
                      <button
                        disabled={
                          !nextDeliveryStatus || updateBooking.isPending
                        }
                        onClick={() =>
                          nextDeliveryStatus &&
                          moveToNextDeliveryStatus(detail, nextDeliveryStatus)
                        }
                        className="col-span-2 h-10 rounded-full border border-[#2563eb] text-[13px] font-extrabold text-[#2563eb] disabled:cursor-not-allowed disabled:border-[#d7dce8] disabled:text-[#9aa3b5] cursor-pointer"
                      >
                        {nextDeliveryStatus
                          ? `Antar Jemput: ${nextDeliveryStatus}`
                          : "Antar Jemput Selesai"}
                      </button>
                    )}
                    <button
                      disabled={!nextStatus || updateStatus.isPending}
                      onClick={() =>
                        nextStatus &&
                        setConfirmStatus({ booking: detail, next: nextStatus })
                      }
                      className="h-10 rounded-full border border-[#6100e8] text-[13px] font-extrabold text-[#6100e8] disabled:cursor-not-allowed disabled:border-[#d7dce8] disabled:text-[#9aa3b5] cursor-pointer"
                    >
                      {nextStatus ? `Ubah ke ${nextStatus}` : "Status Final"}
                    </button>
                    <button
                      disabled={detail.paymentStatus === "Lunas"}
                      onClick={() => {
                        if (detail.paymentStatus !== "Lunas")
                          setPaymentBooking(detail);
                      }}
                      className="h-10 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-[13px] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Bayar Sekarang
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
      {isModalOpen && <BookingModal onClose={() => setIsModalOpen(false)} />}
      {editBooking && (
        <EditBookingModal
          booking={editBooking}
          onClose={() => setEditBooking(null)}
        />
      )}
      {paymentBooking && (
        <PaymentModal
          booking={paymentBooking}
          onClose={() => setPaymentBooking(null)}
        />
      )}
      {confirmStatus && (
        <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
          <div className="w-full max-w-full sm:max-w-[320px] md:max-w-[400px] overflow-hidden rounded-[22px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)]">
            <div className="px-6 pt-6 pb-2">
              <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-[#f1ecff]">
                <Check size={22} className="text-[#6100e8]" />
              </div>
              <h3 className="text-center text-[17px] font-extrabold tracking-[-0.03em]">
                Konfirmasi Ubah Status
              </h3>
              <p className="mt-2 text-center text-[13px] font-medium text-[#6b7280]">
                Ubah status{" "}
                <span className="font-bold text-[#111827]">
                  {confirmStatus.booking.petName}
                </span>{" "}
                dari{" "}
                <span className="font-bold text-[#111827]">
                  {confirmStatus.booking.status}
                </span>{" "}
                ke{" "}
                <span className="font-bold text-[#6100e8]">
                  {confirmStatus.next}
                </span>
                ?
              </p>
            </div>
            <div className="flex gap-3 px-6 py-5">
              <button
                onClick={() => setConfirmStatus(null)}
                className="h-10 flex-1 rounded-full border border-[#dde2ec] text-[13px] font-extrabold cursor-pointer"
              >
                Batal
              </button>
              <button
                disabled={updateStatus.isPending}
                onClick={async () => {
                  await moveToNextStatus(
                    confirmStatus.booking,
                    confirmStatus.next,
                  );
                  setConfirmStatus(null);
                }}
                className="h-10 flex-1 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-[13px] font-extrabold text-white disabled:opacity-60 cursor-pointer"
              >
                {updateStatus.isPending ? "Menyimpan..." : "Ya, Ubah"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
