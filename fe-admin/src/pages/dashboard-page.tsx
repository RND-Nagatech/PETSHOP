import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  Package,
  Scissors,
  ShoppingCart,
  Syringe,
} from "lucide-react";
import { useScrollHeader } from "../hooks/use-scroll-header";
import { useDashboard } from "../hooks/use-dashboard";
import type { Booking } from "../services/booking-service";
import { NotificationBell } from "../components/notifications/notification-bell";

function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[12px] border border-[#e5e8f0] bg-white shadow-[0_8px_22px_rgba(18,24,48,0.03)] ${className}`}
    >
      {children}
    </section>
  );
}

function CardHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-[#eef1f6] px-5 py-4">
      <h3 className="text-[16px] font-bold tracking-[-0.02em] text-[#111827]">
        {title}
      </h3>
      {action}
    </div>
  );
}

export function DashboardPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const dashboardQuery = useDashboard();
  const dashboard = dashboardQuery.data;
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);
  const formatTime = (value: string) =>
    new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(value));
  const statusTone = (status: Booking["status"]) => {
    if (status === "Selesai") return "bg-[#daf6e4] text-[#19a55a]";
    if (status === "Sedang Mandi") return "bg-[#e8f2ff] text-[#2478f2]";
    if (status === "Dibatalkan") return "bg-[#ffe1df] text-[#ff3b35]";
    if (status === "Menunggu") return "bg-[#eef0f4] text-[#4b5563]";
    return "bg-[#fff0cf] text-[#f08a00]";
  };
  const dashboardStats = [
    {
      title: "Total Pendapatan Hari Ini",
      value: formatCurrency(dashboard?.metrics.revenueToday ?? 0),
      note: "",
      icon: CalendarCheck,
      tone: "from-[#ede7ff] to-[#f8f5ff]",
      iconTone: "text-[#6334ff]",
    },
    {
      title: "Booking Hari Ini",
      value: String(dashboard?.metrics.bookingsToday ?? 0),
      note: "",
      icon: CalendarCheck,
      tone: "from-[#def9e8] to-[#f5fff8]",
      iconTone: "text-[#18b95d]",
    },
    {
      title: "Grooming Selesai Hari Ini",
      value: String(dashboard?.metrics.completedToday ?? 0),
      note: "",
      icon: Scissors,
      tone: "from-[#e7f0ff] to-[#f7fbff]",
      iconTone: "text-[#3388ff]",
    },
    {
      title: "Booking Aktif Hari Ini",
      value: String(dashboard?.metrics.activeBookings ?? 0),
      note: "",
      icon: ShoppingCart,
      tone: "from-[#fff3d8] to-[#fffaf0]",
      iconTone: "text-[#ff9d13]",
    },
    {
      title: "Stok Hampir Habis",
      value: String(dashboard?.metrics.lowStockItems ?? 0),
      icon: Package,
      tone: "from-[#ffe4ee] to-[#fff5f9]",
      iconTone: "text-[#ff4f82]",
    },
  ];
  const dashboardSchedule = (dashboard?.todaySchedule ?? []).map((booking) => ({
    time: formatTime(booking.bookingAt),
    pet: booking.petName,
    type: booking.petType,
    service: booking.service,
    status: booking.status,
    staff: booking.groomer,
    avatar: "🐾",
    tone: "bg-[#f1f0ff]",
    statusTone: statusTone(booking.status),
  }));
  const dashboardRevenueData = (dashboard?.revenueChart ?? []).map((point) => ({
    day: point.day,
    value: point.value,
  }));
  const revenueLast7Days = dashboardRevenueData.reduce(
    (total, point) => total + point.value,
    0,
  );
  const formatCompactCurrency = (value: number) => {
    if (value >= 1_000_000) return `${Math.round(value / 1_000_000)}jt`;
    if (value >= 1_000) return `${Math.round(value / 1_000)}rb`;
    return String(value);
  };
  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const dashboardServiceData = (dashboard?.serviceBreakdown ?? []).map(
    (item) => ({
      name: item.name,
      value: item.value,
      color: item.color,
      amount: formatCurrency(item.amount),
    }),
  );
  const dashboardLowStocks = dashboard?.lowStocks ?? [];
  const dashboardUpcomingBookings = (dashboard?.upcomingBookings ?? []).map(
    (booking) => ({
      date: new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(booking.bookingAt)),
      time: formatTime(booking.bookingAt),
      pet: booking.petName,
      type: booking.petType,
      service: booking.service,
      staff: booking.groomer,
      avatar: "🐾",
      tone: "bg-[#f1f0ff]",
    }),
  );
  const dashboardTopGroomers = dashboard?.topGroomers ?? [];
  const dashboardReminders = dashboard?.reminders ?? [];

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled
          ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]"
          : "border-[#e1e5ee] bg-white shadow-none"
          }`}
      >
        <div className="min-w-0">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em] text-[#111827]">
            Dashboard
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Dashboard
          </p>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 md:w-auto md:justify-end">
          <div className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-[8px] border border-[#dfe4ef] bg-white px-3 text-[13px] font-semibold text-[#19213d] shadow-sm sm:flex-initial sm:px-4">
            <CalendarDays size={16} className="shrink-0 text-[#4f5875]" />
            <span className="truncate">{todayLabel}</span>
          </div>
          <NotificationBell />
        </div>
      </header>

      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner space-y-5">
          <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-4">
            {dashboardStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.title} className="p-4 2xl:p-5">
                  <div className="flex items-start gap-3 2xl:gap-4">
                    <div
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-[10px] bg-gradient-to-br ${stat.tone}`}
                    >
                      <Icon
                        className={stat.iconTone}
                        size={24}
                        strokeWidth={2}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold leading-snug text-[#303852]">
                        {stat.title}
                      </p>
                      <p className="mt-2 whitespace-nowrap text-[20px] font-extrabold tracking-[-0.04em] text-[#111827] 2xl:text-[22px]">
                        {stat.value}
                      </p>
                      <p
                        className={`mt-3 text-[12px] font-semibold ${stat.title === "Stok Hampir Habis" ? "text-[#5b2eff]" : "text-[#13a34a]"}`}
                      >
                        {stat.note}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="grid min-w-0 gap-4 xl:grid-cols-2 2xl:grid-cols-[1.22fr_1fr_0.98fr]">
            <Card className="overflow-hidden xl:col-span-2 2xl:col-span-1">
              <CardHeader
                title="Jadwal Grooming Hari Ini"
                action={
                  <Link
                    to="/bookings"
                    className="text-[12px] font-bold text-[#5b2eff]"
                  >
                    Lihat Semua
                  </Link>
                }
              />
              <div>
                {dashboardSchedule.map((item) => (
                  <div
                    key={`${item.time}-${item.pet}`}
                    className="grid grid-cols-[54px_1fr] gap-3 border-b border-[#eef1f6] px-5 py-3 last:border-b-0 sm:grid-cols-[58px_1fr_auto_46px] sm:items-center"
                  >
                    <p className="text-[15px] font-bold text-[#111827]">
                      {item.time}
                    </p>
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-[10px] text-2xl ${item.tone}`}
                      >
                        {item.avatar}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-[#111827]">
                          {item.pet}{" "}
                          <span className="font-medium text-[#4f5875]">
                            ({item.type})
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-[12px] font-medium text-[#4f5875]">
                          {item.service}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`ml-[70px] w-max rounded-[6px] px-3 py-1 text-[11px] font-bold sm:ml-0 ${item.statusTone}`}
                    >
                      {item.status}
                    </span>
                    <p className="hidden text-right text-[12px] font-semibold text-[#4f5875] sm:block">
                      {item.staff}
                    </p>
                  </div>
                ))}
                {!dashboardQuery.isLoading &&
                  dashboardSchedule.length === 0 && (
                    <p className="px-5 py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                      Belum ada jadwal booking hari ini.
                    </p>
                  )}
              </div>
            </Card>

            <Card className="p-5">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[16px] font-bold tracking-[-0.02em] text-[#111827]">
                    Ringkasan Pendapatan
                  </h3>
                  <p className="mt-6 text-[25px] font-extrabold tracking-[-0.03em]">
                    {formatCurrency(revenueLast7Days)}
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#4f5875]">
                    Total pendapatan 7 hari terakhir
                  </p>
                </div>
                <span className="flex h-8 shrink-0 items-center rounded-[7px] border border-[#dfe4ef] bg-[#f8f9fc] px-3 text-[12px] font-semibold text-[#303852]">
                  7 Hari Terakhir
                </span>
              </div>
              <div className="h-[170px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={dashboardRevenueData}
                    margin={{ left: -16, right: 18, top: 10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="revenueFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#6d4cff"
                          stopOpacity={0.22}
                        />
                        <stop
                          offset="100%"
                          stopColor="#6d4cff"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="day"
                      interval={0}
                      minTickGap={0}
                      padding={{ left: 8, right: 18 }}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10, fill: "#4f5875" }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "#4f5875" }}
                      tickFormatter={(value) =>
                        formatCompactCurrency(Number(value))
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        borderColor: "#e5e8f0",
                      }}
                      formatter={(value) => [
                        formatCurrency(Number(value)),
                        "Pendapatan",
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#6d4cff"
                      strokeWidth={3}
                      fill="url(#revenueFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_110px] sm:items-center">
                <div>
                  <h4 className="mb-3 text-[14px] font-bold text-[#111827]">
                    Pendapatan Berdasarkan Layanan
                  </h4>
                  <div className="space-y-2">
                    {dashboardServiceData.map((item) => (
                      <div
                        key={item.name}
                        className="grid grid-cols-[1fr_42px_90px] items-center gap-2 text-[12px]"
                      >
                        <div className="flex items-center gap-2 font-medium text-[#4f5875]">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          {item.name}
                        </div>
                        <span className="font-bold text-[#4f5875]">
                          {item.value}%
                        </span>
                        <span className="text-right font-medium text-[#4f5875]">
                          {item.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-[100px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dashboardServiceData}
                        innerRadius={28}
                        outerRadius={46}
                        paddingAngle={0}
                        dataKey="value"
                      >
                        {dashboardServiceData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader
                title="Stok Hampir Habis"
                action={
                  <Link
                    to="/products"
                    className="text-[12px] font-bold text-[#5b2eff]"
                  >
                    Lihat Semua
                  </Link>
                }
              />
              <div className="p-5 pt-3">
                {dashboardLowStocks.map((stock) => {
                  const Icon = Package;
                  return (
                    <div
                      key={stock.item}
                      className="flex items-center gap-3 py-3"
                    >
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] bg-[#f1ecff] text-[#6d4cff]">
                        <Icon size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-[#303852]">
                          {stock.item}
                        </p>
                        <p className="mt-1 text-[12px] font-medium text-[#4f5875]">
                          Stok: {stock.stock}
                        </p>
                      </div>
                      <span className="rounded-[6px] bg-[#fff3db] px-2 py-1 text-[11px] font-bold text-[#d98b00]">
                        {stock.level}
                      </span>
                    </div>
                  );
                })}
                {dashboardLowStocks.length === 0 && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Belum ada stok hampir habis.
                  </p>
                )}
              </div>
            </Card>
          </div>

          <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-[1.02fr_1.12fr_1fr]">
            <Card className="overflow-hidden">
              <CardHeader
                title="Booking Mendatang"
                action={
                  <Link
                    to="/bookings"
                    className="text-[12px] font-bold text-[#5b2eff]"
                  >
                    Lihat Semua
                  </Link>
                }
              />
              <div className="p-5 pt-3">
                {dashboardUpcomingBookings.map((booking) => (
                  <div
                    key={`${booking.pet}-${booking.time}`}
                    className="grid grid-cols-[72px_1fr_40px] gap-3 border-b border-[#eef1f6] py-3 last:border-b-0"
                  >
                    <div className="self-center leading-tight">
                      <p className="whitespace-nowrap text-[13px] font-extrabold text-[#111827]">
                        {booking.date}
                      </p>
                      <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
                        {booking.time}
                      </p>
                    </div>
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-[10px] text-2xl ${booking.tone}`}
                      >
                        {booking.avatar}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-[#111827]">
                          {booking.pet}{" "}
                          <span className="font-medium text-[#4f5875]">
                            ({booking.type})
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-[12px] font-medium text-[#4f5875]">
                          {booking.service}
                        </p>
                      </div>
                    </div>
                    <p className="self-center text-right text-[12px] font-semibold text-[#303852]">
                      {booking.staff}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader
                title="Groomer Top"
                action={
                  <span className="flex h-8 items-center rounded-[7px] border border-[#dfe4ef] bg-[#f8f9fc] px-3 text-[12px] font-semibold text-[#303852]">
                    7 Hari Terakhir
                  </span>
                }
              />
              <div className="p-5 pt-3">
                {dashboardTopGroomers.map((groomer) => (
                  <div
                    key={groomer.name}
                    className="grid grid-cols-[24px_1fr_70px_110px] items-center gap-3 border-b border-[#eef1f6] py-3 last:border-b-0"
                  >
                    <span className="text-[14px] font-bold text-[#111827]">
                      {groomer.rank}
                    </span>
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#bcd5ff] to-[#efe8ff] text-[15px] font-extrabold text-[#19213d]">
                        {groomer.name[0] ?? "G"}
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-[#111827]">
                          {groomer.name}
                        </p>
                        <p className="text-[12px] font-medium text-[#4f5875]">
                          Groomer
                        </p>
                      </div>
                    </div>
                    <div className="text-[13px] font-bold text-[#111827]">
                      <p>{groomer.done}</p>
                      <p className="text-[11px] font-medium text-[#4f5875]">
                        Selesai
                      </p>
                    </div>
                    <p className="text-right text-[14px] font-extrabold text-[#111827]">
                      {formatCurrency(groomer.revenue)}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader
                title="Pengingat"
                action={
                  <Link
                    to="/reminders"
                    className="text-[12px] font-bold text-[#5b2eff]"
                  >
                    Lihat Semua
                  </Link>
                }
              />
              <div className="p-5 pt-3">
                {dashboardReminders.slice(0, 3).map((reminder) => {
                  const Icon = Syringe;
                  return (
                    <div
                      key={reminder.title}
                      className="grid grid-cols-[40px_1fr_auto_16px] items-center gap-3 border-b border-[#eef1f6] py-4 last:border-b-0"
                    >
                      <div className="grid h-10 w-10 place-items-center rounded-[8px] bg-[#fff3db] text-[#ff9d13]">
                        <Icon size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-[#111827]">
                          {reminder.title}
                        </p>
                        <p className="mt-1 text-[12px] font-medium text-[#4f5875]">
                          {reminder.due}
                        </p>
                      </div>
                      <p className="text-[12px] font-bold text-[#ff8a00]">
                        {reminder.time}
                      </p>
                      <ChevronRight size={16} className="text-[#4f5875]" />
                    </div>
                  );
                })}
                {dashboardReminders.length === 0 && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Belum ada pengingat.
                  </p>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
