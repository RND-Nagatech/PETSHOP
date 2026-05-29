import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  Eye,
  Search,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { TablePagination } from "../components/ui/table-pagination";
import { useScrollHeader } from "../hooks/use-scroll-header";
import { usePesanan, useUpdatePesananStatus } from "../hooks/use-pesanan";
import { api } from "../services/api";
import type { PesananData, PesananStatus } from "../services/pesanan-service";

const statusOptions: DropdownOption<PesananStatus | "all">[] = [
  { value: "all", label: "Semua Status" },
  { value: "menunggu_pembayaran", label: "Menunggu Pembayaran" },
  { value: "menunggu", label: "Menunggu" },
  { value: "diproses", label: "Diproses" },
  { value: "dikirim", label: "Dikirim" },
  { value: "selesai", label: "Selesai" },
  { value: "dibatalkan", label: "Dibatalkan" },
];

const updateStatusOptions: DropdownOption<PesananStatus>[] = statusOptions
  .filter((item): item is DropdownOption<PesananStatus> => item.value !== "all")
  .map((item) => ({ ...item, description: "Ubah status pesanan" }));

function getApiOrigin() {
  const baseUrl = api.defaults.baseURL ?? "http://localhost:3000/api/v1";
  return baseUrl.replace(/\/api\/v1\/?$/, "");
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
  }).format(value || 0);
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

function getPaymentRemaining(order: PesananData) {
  if (
    order.paymentMethod !== "qris" ||
    order.status !== "menunggu_pembayaran" ||
    order.paymentStatus !== "menunggu_pembayaran" ||
    !order.paymentExpiresAt
  ) {
    return 0;
  }
  return Math.max(0, new Date(order.paymentExpiresAt).getTime() - Date.now());
}

function formatCountdown(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function statusLabel(status: PesananStatus) {
  return statusOptions.find((item) => item.value === status)?.label ?? status;
}

function StatusBadge({ status }: { status: PesananStatus }) {
  const tone: Record<PesananStatus, string> = {
    menunggu_pembayaran: "bg-[#fff2d9] text-[#f08a00]",
    menunggu: "bg-[#fff2d9] text-[#f08a00]",
    diproses: "bg-[#e7f2ff] text-[#2f8cff]",
    dikirim: "bg-[#f1ecff] text-[#6100e8]",
    selesai: "bg-[#daf6e4] text-[#19a55a]",
    dibatalkan: "bg-[#ffe1df] text-[#ff3b35]",
  };
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold ${tone[status]}`}
    >
      {statusLabel(status)}
    </span>
  );
}

function PaymentBadge({ order }: { order: PesananData }) {
  const label = order.paymentMethod === "qris" ? "QRIS" : "COD";
  const tone =
    order.paymentStatus === "lunas"
      ? "bg-[#daf6e4] text-[#19a55a]"
      : order.paymentStatus === "gagal"
        ? "bg-[#ffe1df] text-[#ff3b35]"
        : "bg-[#f1ecff] text-[#6100e8]";
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold ${tone}`}
    >
      {label}
    </span>
  );
}

function PaymentCountdown({ order }: { order: PesananData }) {
  const [, setNow] = useState(Date.now());

  useEffect(() => {
    if (getPaymentRemaining(order) <= 0) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [order.id, order.paymentExpiresAt, order.status, order.paymentStatus]);

  const remaining = getPaymentRemaining(order);
  if (remaining <= 0) return null;

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#fff0cf] px-2.5 py-1 text-[11px] font-black text-[#b86b00]">
      <Clock3 size={13} /> {formatCountdown(remaining)}
    </span>
  );
}

function ProductThumb({ item }: { item?: PesananData["items"][number] }) {
  const src = toPublicAssetUrl(item?.foto_url);
  return (
    <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-[#f1ecff] text-lg sm:h-12 sm:w-12">
      {src ? (
        <img
          src={src}
          alt={item?.nama_produk ?? "Produk"}
          className="h-full w-full object-cover"
        />
      ) : (
        "📦"
      )}
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  caption,
  color,
}: {
  icon: typeof ShoppingBag;
  label: string;
  value: number;
  caption: string;
  color: string;
}) {
  return (
    <div className="rounded-[22px] border border-[#e1e5ee] bg-white p-4 shadow-[0_16px_36px_rgba(18,24,48,0.04)] sm:rounded-[24px] sm:p-5">
      <div className="flex items-center gap-3 sm:gap-4">
        <div
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-[16px] sm:h-14 sm:w-14 sm:rounded-[18px] ${color}`}
        >
          <Icon size={23} strokeWidth={2.6} />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-bold text-[#59627d]">{label}</p>
          <p className="mt-1 text-[24px] font-black leading-none text-[#111827] sm:text-[28px]">
            {value}
          </p>
          <p className="mt-2 text-[11px] font-semibold text-[#59627d] sm:mt-3 sm:text-[12px]">
            {caption}
          </p>
        </div>
      </div>
    </div>
  );
}

function DetailPanel({
  order,
  onClose,
  onViewProof,
}: {
  order?: PesananData | null;
  onClose: () => void;
  onViewProof: (src: string) => void;
}) {
  if (!order) {
    return (
      <aside className="rounded-[24px] border border-[#e1e5ee] bg-white p-4 shadow-sm sm:p-6 2xl:sticky 2xl:top-5 2xl:self-start">
        <h2 className="text-[20px] font-black tracking-[-0.04em] sm:text-[22px]">
          Detail Pesanan
        </h2>
        <div className="mt-8 grid min-h-[220px] place-items-center rounded-[24px] border border-dashed border-[#d8deec] bg-[#fafbff] text-center">
          <div>
            <ShoppingBag className="mx-auto text-[#6100e8]" size={42} />
            <p className="mt-4 text-[16px] font-black text-[#111827]">
              Pilih pesanan dulu
            </p>
            <p className="mt-1 text-[13px] font-semibold text-[#7b849a]">
              Klik row pesanan untuk melihat detailnya.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="rounded-[24px] border border-[#e1e5ee] bg-white p-4 shadow-sm sm:p-6 2xl:sticky 2xl:top-5 2xl:self-start">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-black tracking-[-0.04em] sm:text-[22px]">
            Detail Pesanan
          </h2>
          <p className="mt-1 text-[13px] font-bold text-[#6b7280]">
            {order.no_pesanan}
          </p>
        </div>
        <button
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-full hover:bg-[#f5f6fb]"
        >
          <X size={18} />
        </button>
      </div>
      <div className="mt-5 space-y-4">
        <div className="rounded-[20px] bg-[#f8f6ff] p-4">
          <p className="text-[12px] font-bold text-[#7b849a]">Pelanggan</p>
          <p className="mt-1 text-[17px] font-black text-[#111827]">
            {order.customerName || "-"}
          </p>
          <p className="text-[13px] font-bold text-[#59627d]">
            {order.customerPhone || "-"}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-[13px]">
          <Info label="Tanggal" value={formatDate(order.createdAt)} />
          <Info label="Status" value={statusLabel(order.status)} />
          <Info
            label="Pembayaran"
            value={`${order.paymentMethod.toUpperCase()} · ${order.paymentStatus.replaceAll("_", " ")}`}
          />
          <Info
            label="Batas Bayar"
            value={
              getPaymentRemaining(order) > 0
                ? formatCountdown(getPaymentRemaining(order))
                : order.cancelledAt
                  ? `Batal · ${formatDate(order.cancelledAt)}`
                  : "-"
            }
          />
          <Info label="Total" value={formatCurrency(order.total)} />
        </div>
        {order.cancellationReason ? (
          <div className="rounded-[20px] border border-[#ffd6d3] bg-[#fff6f5] p-4">
            <p className="text-[12px] font-bold text-[#c0362f]">
              Alasan Pembatalan
            </p>
            <p className="mt-1 text-[13px] font-bold text-[#111827]">
              {order.cancellationReason}
            </p>
          </div>
        ) : null}
        <div>
          <p className="mb-2 text-[13px] font-black text-[#111827]">Produk</p>
          <div className="space-y-2">
            {order.items.map((item) => (
              <div
                key={`${item.productId}-${item.nama_produk}`}
                className="flex flex-wrap items-center gap-3 rounded-[16px] border border-[#e7eaf1] p-3 sm:flex-nowrap"
              >
                <ProductThumb item={item} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-black text-[#111827]">
                    {item.nama_produk}
                  </p>
                  <p className="text-[12px] font-semibold text-[#6b7280]">
                    {item.qty} x {formatCurrency(item.harga_jual)}
                  </p>
                </div>
                <p className="shrink-0 text-[13px] font-black text-[#6100e8]">
                  {formatCurrency(item.subtotal)}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[20px] border border-[#e7eaf1] p-4">
          <p className="text-[12px] font-bold text-[#7b849a]">
            Alamat Pengiriman
          </p>
          <p className="mt-1 text-[13px] font-bold text-[#111827]">
            {order.shippingAddress?.address || "-"}
          </p>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            Jarak: {order.shippingAddress?.distanceKm ?? 0} km · Ongkir{" "}
            {formatCurrency(order.shippingFee)}
          </p>
        </div>
        {order.paymentProofPath ? (
          <button
            type="button"
            onClick={() =>
              onViewProof(toPublicAssetUrl(order.paymentProofPath))
            }
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#6a2cff] text-[13px] font-black text-[#6100e8] transition hover:bg-[#f3eeff]"
          >
            <Eye size={16} /> Lihat Bukti Pembayaran
          </button>
        ) : null}
      </div>
    </aside>
  );
}

function MobileOrderCard({
  order,
  selected,
  onSelect,
  onStatus,
}: {
  order: PesananData;
  selected: boolean;
  onSelect: () => void;
  onStatus: (status: PesananStatus) => void;
}) {
  const first = order.items[0];

  return (
    <article
      onClick={onSelect}
      className={`rounded-[22px] border p-4 transition ${
        selected
          ? "border-[#b897ff] bg-[#f6f0ff]"
          : "border-[#e1e5ee] bg-white hover:border-[#c9b7ff] hover:bg-[#fbf9ff]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-black text-[#111827]">
            {order.no_pesanan}
          </p>
          <p className="mt-1 text-[12px] font-bold text-[#667085]">
            {formatDate(order.createdAt)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <ProductThumb item={first} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-black text-[#111827]">
            {first?.nama_produk ?? "-"}
          </p>
          <p className="text-[12px] font-semibold text-[#667085]">
            {first
              ? `${first.qty} x ${formatCurrency(first.harga_jual)}`
              : "-"}
            {order.items.length > 1 ? ` +${order.items.length - 1}` : ""}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-[18px] bg-[#f8f9fd] p-3 text-[12px] min-[460px]:grid-cols-2">
        <div>
          <p className="font-bold text-[#7b849a]">Pelanggan</p>
          <p className="mt-1 truncate font-black text-[#111827]">
            {order.customerName || "-"}
          </p>
          <p className="truncate font-semibold text-[#667085]">
            {order.customerPhone || "-"}
          </p>
        </div>
        <div className="min-[460px]:text-right">
          <p className="font-bold text-[#7b849a]">Total</p>
          <p className="mt-1 font-black text-[#6100e8]">
            {formatCurrency(order.total)}
          </p>
          <div className="mt-1 flex min-[460px]:justify-end">
            <PaymentBadge order={order} />
          </div>
          <div className="mt-2 flex min-[460px]:justify-end">
            <PaymentCountdown order={order} />
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-2 min-[460px]:grid-cols-[minmax(0,1fr)_150px]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#dce2ef] text-[13px] font-black text-[#526086] transition hover:border-[#6a2cff] hover:text-[#6100e8]"
        >
          <Eye size={16} /> Detail
        </button>
        <div onClick={(e) => e.stopPropagation()}>
          <AppDropdown
            value={order.status}
            options={updateStatusOptions}
            portal
            onChange={onStatus}
          />
        </div>
      </div>
    </article>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[16px] bg-[#f7f8fc] p-3">
      <p className="text-[11px] font-bold text-[#7b849a]">{label}</p>
      <p className="mt-1 text-[12px] font-black capitalize text-[#111827]">
        {value}
      </p>
    </div>
  );
}

export function PesananPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PesananStatus | "all">("all");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState("5");
  const [selected, setSelected] = useState<PesananData | null>(null);
  const [proofPreview, setProofPreview] = useState("");
  const { isScrolled, handleScroll } = useScrollHeader();
  const { data = [], isLoading } = usePesanan({ search, status, date });
  const updateStatus = useUpdatePesananStatus();

  const summary = useMemo(
    () => ({
      total: data.length,
      waiting: data.filter(
        (item) =>
          item.status === "menunggu_pembayaran" || item.status === "menunggu",
      ).length,
      processed: data.filter(
        (item) => item.status === "diproses" || item.status === "dikirim",
      ).length,
      done: data.filter((item) => item.status === "selesai").length,
    }),
    [data],
  );
  const totalPages = Math.max(1, Math.ceil(data.length / Number(pageSize)));
  const paged = data.slice(
    (page - 1) * Number(pageSize),
    page * Number(pageSize),
  );

  async function handleStatus(id: string, nextStatus: PesananStatus) {
    const updated = await updateStatus.mutateAsync({ id, status: nextStatus });
    if (selected?.id === id) setSelected(updated);
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white shadow-none"}`}
      >
        <div className="min-w-0">
          <h1 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em] text-[#111827]">
            Pesanan
          </h1>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Pesanan
          </p>
        </div>
      </header>

      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner">
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2 2xl:grid-cols-4">
            <SummaryCard
              icon={ShoppingBag}
              label="Semua Pesanan"
              value={summary.total}
              caption="Total pesanan"
              color="bg-[#f1ecff] text-[#6100e8]"
            />
            <SummaryCard
              icon={Clock3}
              label="Menunggu"
              value={summary.waiting}
              caption="Perlu diproses"
              color="bg-[#fff0cf] text-[#f08a00]"
            />
            <SummaryCard
              icon={Truck}
              label="Diproses"
              value={summary.processed}
              caption="Sedang dikirim"
              color="bg-[#e7f2ff] text-[#2f8cff]"
            />
            <SummaryCard
              icon={Check}
              label="Selesai"
              value={summary.done}
              caption="Pesanan selesai"
              color="bg-[#daf6e4] text-[#19a55a]"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:mt-5 sm:gap-5 2xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="flex min-h-[560px] flex-col rounded-[24px] border border-[#e1e5ee] bg-white p-3 shadow-sm sm:min-h-[620px] sm:p-5">
            <div className="mb-4 grid gap-3 sm:mb-5 lg:grid-cols-[minmax(240px,1fr)_210px_170px] 2xl:grid-cols-[minmax(240px,1fr)_210px_170px_auto]">
              <label className="flex h-11 items-center gap-3 rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold text-[#111827] focus-within:border-[#6a2cff]">
                <Search size={17} className="text-[#8b94a8]" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#a9afbf]"
                  placeholder="Cari nomor pesanan, nama, atau produk..."
                />
              </label>
              <AppDropdown
                value={status}
                options={statusOptions}
                portal
                onChange={(value) => {
                  setStatus(value);
                  setPage(1);
                }}
              />
              <label className="flex h-11 items-center gap-2 rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold text-[#111827] focus-within:border-[#6a2cff]">
                <CalendarDays size={16} className="text-[#8b94a8]" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setPage(1);
                  }}
                  className="min-w-0 bg-transparent outline-none"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                  setDate("");
                  setPage(1);
                }}
                className="h-11 rounded-full border border-[#6a2cff] px-5 text-[13px] font-black text-[#6100e8] transition hover:bg-[#f3eeff] lg:col-span-3 2xl:col-span-1"
              >
                Reset Filter
              </button>
            </div>

            <div className="space-y-3 lg:hidden">
              {isLoading ? (
                <div className="rounded-[22px] border border-[#e1e5ee] bg-[#fafbff] px-4 py-10 text-center text-[13px] font-bold text-[#7b849a]">
                  Memuat pesanan...
                </div>
              ) : paged.length === 0 ? (
                <div className="rounded-[22px] border border-[#e1e5ee] bg-[#fafbff] px-4 py-10 text-center text-[13px] font-bold text-[#7b849a]">
                  Belum ada pesanan.
                </div>
              ) : (
                paged.map((order) => (
                  <MobileOrderCard
                    key={order.id}
                    order={order}
                    selected={selected?.id === order.id}
                    onSelect={() => setSelected(order)}
                    onStatus={(value) => void handleStatus(order.id, value)}
                  />
                ))
              )}
            </div>

            <div className="hidden min-w-0 overflow-x-auto lg:block">
              <table className="w-full min-w-[1080px] border-separate border-spacing-y-1 text-left text-[13px]">
                <thead>
                  <tr className="bg-[#f5f6fa] text-[12px] font-black text-[#6b7280]">
                    <th className="rounded-l-full px-4 py-4">No. Pesanan</th>
                    <th className="px-4 py-4">Pelanggan</th>
                    <th className="px-4 py-4">Produk</th>
                    <th className="px-4 py-4">Tanggal</th>
                    <th className="px-4 py-4">Total</th>
                    <th className="px-4 py-4">Metode Pembayaran</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="rounded-r-full px-4 py-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-10 text-center font-bold text-[#7b849a]"
                      >
                        Memuat pesanan...
                      </td>
                    </tr>
                  ) : paged.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-10 text-center font-bold text-[#7b849a]"
                      >
                        Belum ada pesanan.
                      </td>
                    </tr>
                  ) : (
                    paged.map((order) => {
                      const first = order.items[0];
                      return (
                        <tr
                          key={order.id}
                          onClick={() => setSelected(order)}
                          className={`cursor-pointer rounded-[22px] transition ${selected?.id === order.id ? "bg-[#f3eeff]" : "hover:bg-[#faf8ff]"}`}
                        >
                          <td className="rounded-l-[22px] border-y border-l border-[#edf0f7] px-4 py-4 align-middle font-black text-[#111827] whitespace-nowrap">
                            {order.no_pesanan}
                            <div className="mt-1">
                              <span className="rounded-full bg-[#f1ecff] px-2 py-0.5 text-[10px] font-black text-[#6100e8]">
                                Online
                              </span>
                            </div>
                          </td>
                          <td className="border-y border-[#edf0f7] px-4 py-4 align-middle whitespace-nowrap">
                            <p className="font-black text-[#111827]">
                              {order.customerName || "-"}
                            </p>
                            <p className="font-semibold text-[#667085]">
                              {order.customerPhone || "-"}
                            </p>
                          </td>
                          <td className="border-y border-[#edf0f7] px-4 py-4 align-middle">
                            <div className="flex items-center gap-3">
                              <ProductThumb item={first} />
                              <div className="min-w-0">
                                <p className="truncate font-black text-[#111827]">
                                  {first?.nama_produk ?? "-"}
                                </p>
                                <p className="font-semibold text-[#667085]">
                                  {first
                                    ? `${first.qty} x ${formatCurrency(first.harga_jual)}`
                                    : "-"}
                                  {order.items.length > 1
                                    ? ` +${order.items.length - 1}`
                                    : ""}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="border-y border-[#edf0f7] px-4 py-4 align-middle font-bold text-[#526086] whitespace-nowrap">
                            {formatDate(order.createdAt)}
                          </td>
                          <td className="border-y border-[#edf0f7] px-4 py-4 align-middle whitespace-nowrap">
                            <p className="font-black text-[#111827]">{formatCurrency(order.total)}</p>
                          </td>
                          <td className="border-y border-[#edf0f7] px-4 py-4 align-middle whitespace-nowrap">
                            <PaymentBadge order={order} />
                            <div className="mt-2">
                              <PaymentCountdown order={order} />
                            </div>
                          </td>
                          <td className="border-y border-[#edf0f7] px-4 py-4 align-middle">
                            <StatusBadge status={order.status} />
                          </td>
                          <td className="rounded-r-[22px] border-y border-r border-[#edf0f7] px-4 py-4 align-middle">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelected(order);
                                }}
                                className="grid h-9 w-9 place-items-center rounded-full border border-[#dce2ef] text-[#526086] transition hover:border-[#6a2cff] hover:text-[#6100e8]"
                              >
                                <Eye size={16} />
                              </button>
                              <div
                                className="w-[132px]"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <AppDropdown
                                  value={order.status}
                                  options={updateStatusOptions}
                                  portal
                                  onChange={(value) =>
                                    void handleStatus(order.id, value)
                                  }
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={page}
              totalPages={totalPages}
              pageSize={pageSize}
              totalItems={data.length}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={["5", "10", "20"]}
            />
          </section>
          <DetailPanel
            order={selected}
            onClose={() => setSelected(null)}
            onViewProof={setProofPreview}
          />
          </div>
        </div>
      </div>

      {proofPreview ? (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setProofPreview("")}
        >
          <div
            className="max-h-[88vh] max-w-[560px] overflow-hidden rounded-[24px] bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={proofPreview}
              alt="Bukti pembayaran"
              className="max-h-[78vh] w-full rounded-[18px] object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
