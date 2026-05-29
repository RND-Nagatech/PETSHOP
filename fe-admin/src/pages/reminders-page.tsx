import { useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Bell,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Send,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { TablePagination } from "../components/ui/table-pagination";
import { useCustomerPets } from "../hooks/use-customer-pets";
import {
  useCompleteReminder,
  useCreateReminder,
  useDeleteReminder,
  useReminders,
  useSendReminderNow,
  useUpdateReminder,
} from "../hooks/use-reminders";
import { useScrollHeader } from "../hooks/use-scroll-header";
import type { CustomerPet } from "../services/customer-pet-service";
import type {
  Reminder,
  ReminderPayload,
  ReminderRepeat,
  ReminderStatus,
  ReminderTab,
  ReminderType,
} from "../services/reminder-service";

const typeOptions: DropdownOption<ReminderType | "all">[] = [
  { value: "all", label: "Semua Tipe" },
  { value: "grooming", label: "Grooming" },
  { value: "health", label: "Kesehatan" },
  { value: "membership", label: "Membership" },
  { value: "stock", label: "Stok" },
  { value: "custom", label: "Custom" },
];

const statusOptions: DropdownOption<ReminderStatus | "all">[] = [
  { value: "all", label: "Semua Status" },
  { value: "scheduled", label: "Akan Datang" },
  { value: "failed", label: "Gagal" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

const repeatOptions: DropdownOption<ReminderRepeat>[] = [
  { value: "none", label: "Sekali" },
  { value: "daily", label: "Harian" },
  { value: "weekly", label: "Mingguan" },
  { value: "monthly", label: "Bulanan" },
  { value: "yearly", label: "Tahunan" },
];

const tabOptions: { value: ReminderTab; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "upcoming", label: "Akan Datang" },
  { value: "overdue", label: "Terlambat" },
  { value: "completed", label: "Selesai" },
];

function formatDateTime(value?: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatDate(value?: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatTime(value?: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function toLocalInput(value?: string) {
  const date = value ? new Date(value) : new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function statusLabel(status: ReminderStatus) {
  const map: Record<ReminderStatus, string> = {
    scheduled: "Akan Datang",
    processing: "Diproses",
    sent: "Selesai",
    failed: "Gagal",
    completed: "Selesai",
    cancelled: "Dibatalkan",
  };
  return map[status];
}

function typeLabel(type: ReminderType) {
  const map: Record<ReminderType, string> = {
    grooming: "Grooming",
    health: "Kesehatan",
    membership: "Membership",
    stock: "Stok",
    custom: "Custom",
  };
  return map[type];
}

function StatusBadge({ status }: { status: ReminderStatus }) {
  const style: Record<ReminderStatus, string> = {
    scheduled: "bg-[#dff0ff] text-[#1d7eea]",
    processing: "bg-[#fff2d6] text-[#e48900]",
    sent: "bg-[#dafadf] text-[#20b455]",
    completed: "bg-[#dafadf] text-[#20b455]",
    failed: "bg-[#ffe2e2] text-[#ff4040]",
    cancelled: "bg-[#eef1f6] text-[#6b7280]",
  };
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold ${style[status]}`}
    >
      {statusLabel(status)}
    </span>
  );
}

function TypeBadge({ type }: { type: ReminderType }) {
  const style: Record<ReminderType, string> = {
    grooming: "bg-[#f1ecff] text-[#6100e8]",
    health: "bg-[#ffe2e2] text-[#ff4040]",
    membership: "bg-[#dafadf] text-[#18a957]",
    stock: "bg-[#fff2d6] text-[#e48900]",
    custom: "bg-[#eaf3ff] text-[#327bff]",
  };
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold ${style[type]}`}
    >
      {typeLabel(type)}
    </span>
  );
}

type ConfirmTone = "primary" | "danger" | "success";

type ConfirmState = {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: ConfirmTone;
  onConfirm: () => Promise<void> | void;
};

const finalStatuses: ReminderStatus[] = ["sent", "completed", "cancelled"];

function isFinalReminder(reminder?: Reminder | null) {
  return Boolean(reminder && finalStatuses.includes(reminder.status));
}

function canSendManual(reminder: Reminder) {
  return reminder.status === "failed";
}

function canEditReminder(reminder: Reminder) {
  return !isFinalReminder(reminder) && reminder.status !== "processing";
}

function actionButtonClass(color: "blue" | "purple" | "green" | "red") {
  const style = {
    blue: "text-[#327bff] hover:bg-[#eaf3ff]",
    purple: "text-[#6100e8] hover:bg-[#f1ecff]",
    green: "text-[#20b455] hover:bg-[#dafadf]",
    red: "text-[#ff4040] hover:bg-[#ffe2e2]",
  };
  return `grid h-9 w-9 cursor-pointer place-items-center rounded-full transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(18,24,48,0.12)] ${style[color]}`;
}

function ConfirmDialog({
  confirm,
  onClose,
}: {
  confirm: ConfirmState;
  onClose: () => void;
}) {
  const [isRunning, setIsRunning] = useState(false);
  const tone = confirm.tone ?? "primary";
  const buttonStyle: Record<ConfirmTone, string> = {
    primary: "bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-white",
    danger: "bg-[#ff4040] text-white",
    success: "bg-[#20b455] text-white",
  };

  async function runConfirm() {
    setIsRunning(true);
    try {
      await confirm.onConfirm();
      onClose();
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-[#111827]/45 px-4 backdrop-blur-[4px]">
      <div className="w-full max-w-[420px] rounded-[26px] border border-white/70 bg-white p-6 shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
        <div className="flex items-start gap-4">
          <div
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-[16px] ${
              tone === "danger"
                ? "bg-[#ffe2e2] text-[#ff4040]"
                : tone === "success"
                  ? "bg-[#dafadf] text-[#20b455]"
                  : "bg-[#f1ecff] text-[#6100e8]"
            }`}
          >
            <AlertTriangle size={22} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[20px] font-extrabold tracking-[-0.04em] text-[#111827]">
              {confirm.title}
            </h3>
            <p className="mt-2 text-[13px] font-semibold leading-6 text-[#6b7280]">
              {confirm.description}
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isRunning}
            className="h-11 rounded-full border border-[#dde2ec] px-6 text-[13px] font-extrabold text-[#4f5875] transition hover:border-[#c9d0dc] hover:bg-[#f7f8fb] disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => void runConfirm()}
            disabled={isRunning}
            className={`h-11 rounded-full px-6 text-[13px] font-extrabold transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(97,0,232,0.22)] disabled:opacity-60 ${buttonStyle[tone]}`}
          >
            {isRunning ? "Memproses..." : confirm.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function ReminderModal({
  reminder,
  onClose,
}: {
  reminder?: Reminder | null;
  onClose: () => void;
}) {
  const createReminder = useCreateReminder();
  const updateReminder = useUpdateReminder();
  const [petSearch, setPetSearch] = useState("");
  const petsQuery = useCustomerPets({ search: petSearch, limit: 10 });
  const pets = petsQuery.data ?? [];
  const [form, setForm] = useState({
    title: reminder?.title ?? "",
    description: reminder?.description ?? "",
    type: reminder?.type ?? "grooming",
    petId: reminder?.petId ?? "",
    customerId: reminder?.customerId ?? "",
    targetName: reminder?.targetName ?? "",
    phone: reminder?.phone ?? "",
    scheduledAt: toLocalInput(reminder?.scheduledAt),
    repeat: reminder?.repeat ?? "none",
    remindBeforeMinutes: String(reminder?.remindBeforeMinutes ?? 0),
    message: reminder?.message ?? "",
  });
  const selectedPet = pets.find((pet) => pet.id === form.petId);
  const isPending = createReminder.isPending || updateReminder.isPending;

  function applyPet(pet: CustomerPet) {
    const lastDate = pet.last_grooming_at
      ? formatDate(pet.last_grooming_at)
      : "belum ada riwayat grooming";
    const message = [
      `Halo ${pet.customer.nama_customer}, ini pengingat dari PawCare.`,
      "",
      `${pet.nama_hewan} terakhir grooming pada ${lastDate}${pet.last_grooming_service ? ` dengan layanan ${pet.last_grooming_service}` : ""}.`,
      "Yuk segera jadwalkan grooming kembali agar hewan kesayangan tetap sehat, bersih, dan nyaman.",
      "",
      "PawCare Petshop & Grooming",
    ].join("\n");
    setForm((value) => ({
      ...value,
      petId: pet.id,
      customerId: pet.customer.id,
      targetName: `${pet.nama_hewan} - ${pet.customer.nama_customer}`,
      phone: pet.customer.no_hp,
      title: value.title || `Pengingat Grooming ${pet.nama_hewan}`,
      description:
        value.description || `Grooming rutin untuk ${pet.nama_hewan}`,
      message: value.message || message,
    }));
    setPetSearch(`${pet.nama_hewan} - ${pet.customer.nama_customer}`);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: ReminderPayload = {
      title: form.title,
      description: form.description,
      type: form.type as ReminderType,
      petId: form.petId || undefined,
      customerId: form.customerId || undefined,
      targetName: form.targetName,
      phone: form.phone,
      scheduledAt: new Date(form.scheduledAt).toISOString(),
      repeat: form.repeat as ReminderRepeat,
      remindBeforeMinutes: Number(form.remindBeforeMinutes) || 0,
      message: form.message,
    };
    if (reminder)
      await updateReminder.mutateAsync({ id: reminder.id, payload });
    else await createReminder.mutateAsync(payload);
    toast.success(reminder ? "Pengingat diperbarui" : "Pengingat dibuat");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="flex max-h-[90dvh] w-full max-w-full flex-col overflow-hidden rounded-t-[26px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-w-[760px] sm:rounded-[26px]"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[21px] font-extrabold tracking-[-0.04em]">
              {reminder ? "Edit Pengingat" : "Buat Pengingat"}
            </h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Atur pesan WhatsApp otomatis lewat Fonnte.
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
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-[13px] font-extrabold md:col-span-2">
              Cari Hewan / Customer
              <div className="relative mt-2">
                <input
                  value={petSearch}
                  onChange={(e) => setPetSearch(e.target.value)}
                  className="h-11 w-full rounded-[14px] border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6100e8]"
                  placeholder="Ketik nama hewan, customer, atau no HP"
                />
                {petSearch && pets.length > 0 && (
                  <div className="absolute z-20 mt-2 max-h-[260px] w-full overflow-y-auto rounded-[18px] border border-[#e1e5ee] bg-white p-2 shadow-[0_18px_50px_rgba(18,24,48,0.16)]">
                    {pets.slice(0, 8).map((pet) => (
                      <button
                        key={pet.id}
                        type="button"
                        onClick={() => applyPet(pet)}
                        className="flex w-full items-center gap-3 rounded-[14px] px-3 py-3 text-left hover:bg-[#faf8ff]"
                      >
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f1ecff]">
                          🐾
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-extrabold">
                            {pet.nama_hewan}{" "}
                            <span className="text-[#6b7280]">
                              - {pet.customer.nama_customer}
                            </span>
                          </span>
                          <span className="block text-[12px] font-semibold text-[#6b7280]">
                            {pet.ras || pet.jenis} • {pet.customer.no_hp}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </label>
            <label className="text-[13px] font-extrabold">
              Judul <span className="text-red-500">*</span>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm((v) => ({ ...v, title: e.target.value }))
                }
                className="mt-2 h-11 w-full rounded-[14px] border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6100e8]"
              />
            </label>
            <label className="text-[13px] font-extrabold">
              Tipe
              <div className="mt-2">
                <AppDropdown
                  value={form.type as ReminderType}
                  options={
                    typeOptions.filter(
                      (item) => item.value !== "all",
                    ) as DropdownOption<ReminderType>[]
                  }
                  onChange={(type) => setForm((v) => ({ ...v, type }))}
                />
              </div>
            </label>
            <label className="text-[13px] font-extrabold">
              No. WhatsApp <span className="text-red-500">*</span>
              <input
                required
                value={form.phone}
                onChange={(e) =>
                  setForm((v) => ({ ...v, phone: e.target.value }))
                }
                className="mt-2 h-11 w-full rounded-[14px] border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6100e8]"
                placeholder="0821xxxx"
              />
            </label>
            <label className="text-[13px] font-extrabold">
              Target
              <input
                value={form.targetName}
                onChange={(e) =>
                  setForm((v) => ({ ...v, targetName: e.target.value }))
                }
                className="mt-2 h-11 w-full rounded-[14px] border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6100e8]"
                placeholder="Milo - Dewi"
              />
            </label>
            <label className="text-[13px] font-extrabold">
              Tanggal & Jam Kirim <span className="text-red-500">*</span>
              <input
                required
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) =>
                  setForm((v) => ({ ...v, scheduledAt: e.target.value }))
                }
                className="mt-2 h-11 w-full rounded-[14px] border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6100e8]"
              />
            </label>
            <label className="text-[13px] font-extrabold">
              Pengulangan
              <div className="mt-2">
                <AppDropdown
                  value={form.repeat as ReminderRepeat}
                  options={repeatOptions}
                  onChange={(repeat) => setForm((v) => ({ ...v, repeat }))}
                />
              </div>
            </label>
            <label className="text-[13px] font-extrabold md:col-span-2">
              Deskripsi
              <input
                value={form.description}
                onChange={(e) =>
                  setForm((v) => ({ ...v, description: e.target.value }))
                }
                className="mt-2 h-11 w-full rounded-[14px] border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6100e8]"
                placeholder="Vaksin rabies tahunan / grooming rutin"
              />
            </label>
            <label className="text-[13px] font-extrabold md:col-span-2">
              Isi Pesan WhatsApp <span className="text-red-500">*</span>
              <textarea
                required
                value={form.message}
                onChange={(e) =>
                  setForm((v) => ({ ...v, message: e.target.value }))
                }
                className="mt-2 min-h-[150px] w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-semibold outline-none focus:border-[#6100e8]"
              />
            </label>
          </div>
          {selectedPet && (
            <p className="rounded-[14px] bg-[#faf8ff] px-4 py-3 text-[12px] font-bold text-[#4f5875]">
              Nomor akan dikirim ke owner {selectedPet.customer.nama_customer}:{" "}
              <span className="text-[#6100e8]">
                {selectedPet.customer.no_hp}
              </span>
            </p>
          )}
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
            {isPending ? "Menyimpan..." : "Simpan Pengingat"}
          </button>
        </div>
      </form>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  note,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  note: string;
  color: string;
}) {
  return (
    <div className="rounded-[18px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
      <div className="flex items-center gap-4">
        <div
          className={`grid h-12 w-12 place-items-center rounded-[14px] ${color}`}
        >
          {icon}
        </div>
        <div>
          <p className="text-[13px] font-bold text-[#6b7280]">{label}</p>
          <p className="mt-1 text-[28px] font-extrabold tracking-[-0.05em]">
            {value}
          </p>
          <p className="mt-1 text-[12px] font-semibold text-[#4f5875]">
            {note}
          </p>
        </div>
      </div>
    </div>
  );
}

export function RemindersPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<ReminderTab>("all");
  const [type, setType] = useState<ReminderType | "all">("all");
  const [status, setStatus] = useState<ReminderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState("10");
  const [selected, setSelected] = useState<Reminder | null>(null);
  const [modal, setModal] = useState<Reminder | null | undefined>(undefined);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const remindersQuery = useReminders({
    search,
    tab,
    type,
    status,
    page,
    limit: Number(pageSize),
  });
  const sendNow = useSendReminderNow();
  const complete = useCompleteReminder();
  const remove = useDeleteReminder();
  const data = remindersQuery.data;
  const reminders = data?.items ?? [];
  const summary = data?.summary ?? {
    total: 0,
    upcoming: 0,
    overdue: 0,
    completed: 0,
  };
  const totalPages = data?.pagination.totalPages ?? 1;
  const totalItems = data?.pagination.total ?? 0;
  const detail = useMemo(
    () => reminders.find((item) => item.id === selected?.id) ?? selected,
    [reminders, selected],
  );

  function requestSendNow(reminder: Reminder) {
    setConfirm({
      title: "Kirim manual pengingat?",
      description: `Pesan akan dikirim sekarang ke nomor ${reminder.phone}. Aksi ini hanya untuk pengingat yang sebelumnya gagal terkirim.`,
      confirmLabel: "Kirim Manual",
      onConfirm: async () => {
        await sendNow.mutateAsync(reminder.id);
        toast.success(`Pengingat dikirim ke ${reminder.phone}`);
      },
    });
  }

  function requestComplete(reminder: Reminder) {
    setConfirm({
      title: "Tandai pengingat selesai?",
      description: `Pengingat "${reminder.title}" akan dikunci sebagai selesai dan tidak bisa diedit lagi.`,
      confirmLabel: "Tandai Selesai",
      tone: "success",
      onConfirm: async () => {
        await complete.mutateAsync(reminder.id);
        toast.success("Pengingat ditandai selesai");
      },
    });
  }

  function requestDelete(reminder: Reminder) {
    setConfirm({
      title: "Hapus pengingat?",
      description: `Pengingat "${reminder.title}" akan dihapus dari daftar aktif. Data final yang sudah selesai tidak bisa dihapus.`,
      confirmLabel: "Hapus",
      tone: "danger",
      onConfirm: async () => {
        await remove.mutateAsync(reminder.id);
        if (selected?.id === reminder.id) setSelected(null);
        toast.success("Pengingat dihapus");
      },
    });
  }

  function requestEdit(reminder: Reminder) {
    setConfirm({
      title: "Edit pengingat?",
      description: `Kamu akan mengubah jadwal atau isi pesan untuk "${reminder.title}".`,
      confirmLabel: "Lanjut Edit",
      onConfirm: () => setModal(reminder),
    });
  }

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white shadow-none"}`}
      >
        <div>
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">
            Pengingat
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Pengingat
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex h-10 min-w-[260px] items-center gap-2 rounded-[12px] border border-[#dde2ec] bg-white px-4 text-[#8a91a1]">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold outline-none"
              placeholder="Cari pengingat, hewan, customer..."
            />
          </label>
          <button
            onClick={() => setModal(null)}
            className="flex h-10 items-center justify-center gap-2 rounded-[12px] bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)]"
          >
            <Plus size={16} /> Buat Pengingat
          </button>
        </div>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner space-y-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              icon={<Bell size={23} />}
              label="Total Pengingat"
              value={summary.total}
              note="Semua pengingat"
              color="bg-[#f1ecff] text-[#6100e8]"
            />
            <SummaryCard
              icon={<CalendarCheck size={23} />}
              label="Akan Datang"
              value={summary.upcoming}
              note="Dalam 7 hari ke depan"
              color="bg-[#dafadf] text-[#20b455]"
            />
            <SummaryCard
              icon={<Clock3 size={23} />}
              label="Terlambat"
              value={summary.overdue}
              note="Perlu perhatian"
              color="bg-[#fff2d6] text-[#e48900]"
            />
            <SummaryCard
              icon={<CheckCircle2 size={23} />}
              label="Selesai"
              value={summary.completed}
              note="Pengingat selesai"
              color="bg-[#eaf3ff] text-[#327bff]"
            />
          </div>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
            <section className="flex min-h-[680px] min-w-0 flex-col rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
              <div className="flex gap-5 overflow-x-auto border-b border-[#e1e5ee] text-[13px] font-extrabold text-[#4f5875]">
                {tabOptions.map((item) => (
                  <button
                    key={item.value}
                    onClick={() => {
                      setTab(item.value);
                      setPage(1);
                    }}
                    className={`h-10 shrink-0 border-b-2 ${tab === item.value ? "border-[#6100e8] text-[#6100e8]" : "border-transparent"}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-[180px_180px_minmax(220px,1fr)_110px]">
                <AppDropdown
                  value={type}
                  options={typeOptions}
                  onChange={(value) => {
                    setType(value);
                    setPage(1);
                  }}
                />
                <AppDropdown
                  value={status}
                  options={statusOptions}
                  onChange={(value) => {
                    setStatus(value);
                    setPage(1);
                  }}
                />
                <label className="flex h-11 items-center gap-2 rounded-[12px] border border-[#dde2ec] px-4 text-[#8a91a1]">
                  <Search size={16} />
                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold outline-none"
                    placeholder="Cari pengingat..."
                  />
                </label>
                <button
                  onClick={() => {
                    setSearch("");
                    setType("all");
                    setStatus("all");
                    setTab("all");
                  }}
                  className="flex h-11 items-center justify-center gap-2 rounded-[12px] border border-[#dde2ec] text-[13px] font-extrabold text-[#4f5875]"
                >
                  <RotateCcw size={15} /> Reset
                </button>
              </div>
              <div className="admin-table-x mt-5">
                <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                      <th className="rounded-l-full px-4 py-4">Pengingat</th>
                      <th className="px-4 py-4">Tipe</th>
                      <th className="px-4 py-4">Hewan / Customer</th>
                      <th className="px-4 py-4">Waktu</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="rounded-r-full px-4 py-4 text-right">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {reminders.map((reminder) => (
                      <tr
                        key={reminder.id}
                        onClick={() => setSelected(reminder)}
                        className="group cursor-pointer"
                      >
                        <td
                          className={`rounded-l-[18px] border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === reminder.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#f1ecff] text-[#6100e8]">
                              <CalendarCheck size={18} />
                            </span>
                            <span>
                              <span className="block text-[13px] font-extrabold">
                                {reminder.title}
                              </span>
                              <span className="mt-0.5 block text-[12px] font-semibold text-[#6b7280]">
                                {reminder.description ||
                                  reminder.message.slice(0, 48)}
                              </span>
                            </span>
                          </div>
                        </td>
                        <td className="border-b border-[#edf0f5] px-4 py-4">
                          <TypeBadge type={reminder.type} />
                        </td>
                        <td className="border-b border-[#edf0f5] px-4 py-4 text-[12px] font-bold text-[#4f5875]">
                          <p className="text-[13px] text-[#111827]">
                            {reminder.pet?.nama_hewan || reminder.targetName}
                          </p>
                          <p>
                            {reminder.customer?.nama_customer || reminder.phone}
                          </p>
                        </td>
                        <td className="border-b border-[#edf0f5] px-4 py-4 text-[12px] font-bold text-[#4f5875]">
                          <p>{formatDate(reminder.scheduledAt)}</p>
                          <p>{formatTime(reminder.scheduledAt)}</p>
                        </td>
                        <td className="border-b border-[#edf0f5] px-4 py-4">
                          <StatusBadge status={reminder.status} />
                        </td>
                        <td
                          className={`rounded-r-[18px] border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === reminder.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {isFinalReminder(reminder) ? (
                            <p className="text-right text-[12px] font-extrabold text-[#8a91a1]">
                              Dikunci
                            </p>
                          ) : (
                            <div className="flex justify-end gap-2">
                              {canSendManual(reminder) && (
                                <button
                                  type="button"
                                  title="Kirim manual"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    requestSendNow(reminder);
                                  }}
                                  className={actionButtonClass("blue")}
                                >
                                  <Send size={16} />
                                </button>
                              )}
                              {canEditReminder(reminder) && (
                                <>
                                  <button
                                    type="button"
                                    title="Edit pengingat"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      requestEdit(reminder);
                                    }}
                                    className={actionButtonClass("purple")}
                                  >
                                    <Edit3 size={16} />
                                  </button>
                                  <button
                                    type="button"
                                    title="Hapus pengingat"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      requestDelete(reminder);
                                    }}
                                    className={actionButtonClass("red")}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                    {!reminders.length && (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-12 text-center text-[13px] font-bold text-[#6b7280]"
                        >
                          Belum ada pengingat.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-auto pt-5">
                <TablePagination
                  page={page}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={totalItems}
                  pageSizeOptions={["10", "20", "50"]}
                  onPageChange={setPage}
                  onPageSizeChange={(value) => {
                    setPageSize(value);
                    setPage(1);
                  }}
                />
              </div>
            </section>
            <aside className="rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
              <div className="flex items-center justify-between">
                <h3 className="text-[17px] font-extrabold">Detail Pengingat</h3>
                {detail && (
                  <button
                    onClick={() => setSelected(null)}
                    className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f7f8fb]"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
              {detail ? (
                <div className="mt-5 space-y-5">
                  <div className="flex items-start gap-4">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-[16px] bg-[#f1ecff] text-[#6100e8]">
                      <Bell size={24} />
                    </div>
                    <div className="min-w-0">
                      <StatusBadge status={detail.status} />
                      <h4 className="mt-2 text-[18px] font-extrabold tracking-[-0.03em]">
                        {detail.title}
                      </h4>
                      <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                        {detail.description}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4 text-[13px] font-bold text-[#111827]">
                    <p>
                      <span className="block text-[12px] text-[#6b7280]">
                        Tipe
                      </span>
                      {typeLabel(detail.type)}
                    </p>
                    <p>
                      <span className="block text-[12px] text-[#6b7280]">
                        Hewan
                      </span>
                      {detail.pet
                        ? `${detail.pet.nama_hewan} (${detail.pet.ras || detail.pet.jenis})`
                        : "-"}
                    </p>
                    <p>
                      <span className="block text-[12px] text-[#6b7280]">
                        Customer
                      </span>
                      {detail.customer?.nama_customer || detail.targetName}
                    </p>
                    <p>
                      <span className="block text-[12px] text-[#6b7280]">
                        No. WhatsApp
                      </span>
                      {detail.phone}
                    </p>
                    <p>
                      <span className="block text-[12px] text-[#6b7280]">
                        Waktu Kirim
                      </span>
                      {formatDateTime(detail.scheduledAt)}
                    </p>
                    <p>
                      <span className="block text-[12px] text-[#6b7280]">
                        Pengulangan
                      </span>
                      {
                        repeatOptions.find(
                          (item) => item.value === detail.repeat,
                        )?.label
                      }
                    </p>
                    <div>
                      <span className="block text-[12px] text-[#6b7280]">
                        Isi Pesan
                      </span>
                      <p className="mt-2 whitespace-pre-line rounded-[16px] bg-[#f7f8fb] p-4 text-[12px] leading-5 text-[#4f5875]">
                        {detail.message}
                      </p>
                    </div>
                    {detail.failedReason && (
                      <p className="rounded-[14px] bg-[#ffe2e2] p-3 text-[#ff4040]">
                        {detail.failedReason}
                      </p>
                    )}
                  </div>
                  {isFinalReminder(detail) ? (
                    <div className="rounded-[16px] border border-[#dde2ec] bg-[#f7f8fb] px-4 py-3 text-center text-[12px] font-extrabold text-[#6b7280]">
                      Pengingat sudah selesai/terkirim dan dikunci.
                    </div>
                  ) : detail.status === "processing" ? (
                    <div className="rounded-[16px] border border-[#fff2d6] bg-[#fffaf0] px-4 py-3 text-center text-[12px] font-extrabold text-[#e48900]">
                      Pengingat sedang diproses oleh sistem.
                    </div>
                  ) : detail.status === "failed" ? (
                    <button
                      type="button"
                      onClick={() => requestSendNow(detail)}
                      className="h-11 w-full cursor-pointer rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-[13px] font-extrabold text-white transition hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(97,0,232,0.25)]"
                    >
                      Kirim Manual
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => requestEdit(detail)}
                        className="h-10 cursor-pointer rounded-full border border-[#9b7cff] text-[13px] font-extrabold text-[#6100e8] transition hover:-translate-y-0.5 hover:bg-[#f1ecff] hover:shadow-[0_12px_24px_rgba(97,0,232,0.14)]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => requestComplete(detail)}
                        className="h-10 cursor-pointer rounded-full border border-[#20b455] text-[13px] font-extrabold text-[#20b455] transition hover:-translate-y-0.5 hover:bg-[#dafadf] hover:shadow-[0_12px_24px_rgba(32,180,85,0.14)]"
                      >
                        Tandai Selesai
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDelete(detail)}
                        className="col-span-2 h-10 cursor-pointer rounded-full border border-[#ffb6b6] text-[13px] font-extrabold text-[#ff4040] transition hover:-translate-y-0.5 hover:bg-[#ffe2e2] hover:shadow-[0_12px_24px_rgba(255,64,64,0.14)]"
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-12 rounded-[18px] border border-dashed border-[#d9deea] bg-[#fafbff] p-6 text-center">
                  <UserRound className="mx-auto text-[#6100e8]" size={30} />
                  <p className="mt-4 text-[13px] font-bold">
                    Pilih pengingat dulu
                  </p>
                  <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                    Klik salah satu row untuk melihat detailnya.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
      {modal !== undefined && (
        <ReminderModal
          reminder={modal ?? undefined}
          onClose={() => setModal(undefined)}
        />
      )}
      {confirm && (
        <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}
