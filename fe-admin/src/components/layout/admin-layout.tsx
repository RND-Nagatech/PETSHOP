import { useEffect, useState, type ComponentType } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BadgePercent,
  Bell,
  BriefcaseMedical,
  CalendarCheck,
  ChevronDown,
  ClipboardList,
  Home,
  LogOut,
  Menu,
  PackageCheck,
  PawPrint,
  Percent,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Truck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useI18n, type TranslationKey } from "../../lib/i18n";
import { queryClient } from "../../app/query-client";
import { useRealtimeNotifications } from "../../hooks/use-realtime-notifications";
import { logout as logoutRequest } from "../../services/auth-service";
import { useAuthStore } from "../../store/auth-store";

type MenuItem = {
  path: string;
  labelKey: TranslationKey;
  icon: ComponentType<{
    size?: number;
    strokeWidth?: number;
    className?: string;
  }>;
  children?: { path: string; label: string }[];
};

const groupedMenus: { title: string; items: MenuItem[] }[] = [
  {
    title: "Menu Utama",
    items: [
      { path: "dashboard", labelKey: "nav.dashboard", icon: Home },
      { path: "products", labelKey: "nav.products", icon: BriefcaseMedical },
      { path: "orders", labelKey: "nav.orders", icon: ShoppingBag },
      { path: "pesanan", labelKey: "nav.pesanan", icon: PackageCheck },
      { path: "customers", labelKey: "nav.customers", icon: Users },
      { path: "promotions", labelKey: "nav.promotions", icon: BadgePercent },
      { path: "reports", labelKey: "nav.reports", icon: ClipboardList },
      { path: "suppliers", labelKey: "nav.suppliers", icon: Truck },
      { path: "purchases", labelKey: "nav.purchases", icon: ShoppingCart },
    ],
  },
  {
    title: "Layanan",
    items: [
      { path: "bookings", labelKey: "nav.bookings", icon: CalendarCheck },
      { path: "groomings", labelKey: "nav.groomings", icon: Percent },
      { path: "groomers", labelKey: "nav.groomers", icon: UserCog },
    ],
  },
  {
    title: "Sistem",
    items: [
      { path: "reminders", labelKey: "nav.reminders", icon: Bell },
      { path: "settings", labelKey: "nav.settings", icon: Settings },
    ],
  },
];

const modalOverlayClass =
  "fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] lg:hidden";

export function AdminLayout() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  useRealtimeNotifications();

  useEffect(() => setMobileNavOpen(false), [location.pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileNavOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileNavOpen]);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  async function performLogout() {
    try {
      await logoutRequest();
    } catch {
      // ignore
    } finally {
      clearSession();
      queryClient.clear();
      navigate("/login", { replace: true });
    }
  }

  function handleLogout() {
    setShowLogoutConfirm(true);
  }

  function closeMobileNav() {
    setMobileNavOpen(false);
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f7f8fc]">
      <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-[#e1e5ee] bg-white px-2.5 sm:h-14 sm:px-3 lg:hidden">
        <button
          type="button"
          aria-expanded={mobileNavOpen}
          aria-controls="admin-mobile-nav"
          aria-label="Buka menu navigasi"
          onClick={() => setMobileNavOpen(true)}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e8ecf4] bg-white text-[#1f2937] transition hover:bg-[#f7f8fc]"
        >
          <Menu size={22} strokeWidth={2.2} />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f1ecff]">
            <PawPrint className="text-[#5b2eff]" size={18} strokeWidth={2.6} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[16px] font-extrabold leading-tight tracking-[-0.03em] text-[#5b2eff]">
              PawCare
            </p>
            <p className="truncate text-[9px] font-bold uppercase tracking-[0.06em] text-[#6b7280]">
              Petshop & Grooming
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleLogout()}
          className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full bg-[#fff1f1] text-[#ef4444] transition hover:bg-[#fee2e2]"
          aria-label="Logout"
        >
          <LogOut size={17} strokeWidth={2.4} />
        </button>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[220px_minmax(0,1fr)] 2xl:grid-cols-[236px_minmax(0,1fr)]">
        <aside className="hidden min-h-0 flex-col border-r border-[#e1e5ee] bg-white lg:flex">
          <div className="flex h-[84px] shrink-0 items-center gap-2.5 border-b border-[#e1e5ee] px-4">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#f1ecff]">
              <PawPrint
                className="text-[#5b2eff]"
                size={21}
                strokeWidth={2.7}
              />
            </div>
            <div>
              <h1 className="text-[18px] font-extrabold leading-none tracking-[-0.04em] text-[#5b2eff]">
                PawCare
              </h1>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.06em] text-[#6b7280]">
                Petshop & Grooming
              </p>
            </div>
          </div>

          <nav className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-5 2xl:px-4 2xl:py-6">
            {groupedMenus.map((group) => (
              <div key={group.title}>
                <p className="mt-2 mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#9aa1bd]">
                  {group.title}
                </p>
                {group.items.map((menu) => {
                  const Icon = menu.icon;
                  const hasChildren = Boolean(menu.children?.length);
                  const parentRouteActive =
                    location.pathname === `/${menu.path}`;
                  const childRouteActive = Boolean(
                    menu.children?.some(
                      (child) => location.pathname === `/${child.path}`,
                    ),
                  );
                  const isOpen =
                    openMenus[menu.path] ??
                    (parentRouteActive || childRouteActive);
                  const parentSoftOpen =
                    isOpen || parentRouteActive || childRouteActive;

                  if (hasChildren) {
                    return (
                      <div key={menu.path}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenus((current) => ({
                              ...current,
                              [menu.path]: !(
                                current[menu.path] ??
                                (parentRouteActive || childRouteActive)
                              ),
                            }))
                          }
                          className={`flex min-h-10 w-full items-center gap-2.5 rounded-full px-3.5 py-2 text-left text-[12px] font-bold tracking-[-0.01em] transition-all duration-300 ease-out 2xl:text-[13px] ${parentSoftOpen ? "bg-[#f3eeff] text-[#6100e8]" : "text-[#3f4658] hover:bg-[#f3eeff] hover:text-[#5b2eff]"}`}
                        >
                          <Icon
                            className={
                              parentSoftOpen
                                ? "text-[#6100e8]"
                                : "text-[#3f4658]"
                            }
                            size={16}
                            strokeWidth={2}
                          />
                          <span className="min-w-0 flex-1 truncate">
                            {t(menu.labelKey)}
                          </span>
                          <ChevronDown
                            size={14}
                            className={`shrink-0 transition ${isOpen ? "rotate-180" : ""}`}
                          />
                        </button>
                        <div
                          className={`grid transition-all duration-300 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <div className="space-y-1 py-2 pl-7">
                              {menu.children?.map((child, index) => (
                                <NavLink
                                  key={child.path}
                                  to={`/${child.path}`}
                                  className={({ isActive }) =>
                                    `flex items-center gap-2 rounded-full px-3 py-2 text-[11px] font-extrabold transition-all duration-300 ease-out ${isActive ? "bg-[linear-gradient(135deg,#7A13F8_0%,#6100E8_100%)] text-white shadow-[0_12px_20px_rgba(97,0,232,0.20)]" : "text-[#3f4658] hover:bg-[#f7f3ff] hover:text-[#6100e8]"}`
                                  }
                                >
                                  {({ isActive }) => (
                                    <>
                                      <span
                                        className={`h-2 w-2 rounded-full ${isActive ? "bg-white" : index === 0 ? "bg-[#22c55e]" : "bg-[#ff9900]"}`}
                                      />
                                      {child.label}
                                    </>
                                  )}
                                </NavLink>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <NavLink
                      key={menu.path}
                      to={`/${menu.path}`}
                      className={({ isActive }) =>
                        `flex min-h-10 w-full shrink-0 items-center gap-2.5 rounded-full px-3.5 py-2 text-[12px] font-bold tracking-[-0.01em] transition duration-200 2xl:text-[13px] ${isActive ? "bg-[linear-gradient(135deg,#7A13F8_0%,#6100E8_100%)] text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)]" : "text-[#3f4658] hover:bg-[#f3eeff] hover:text-[#5b2eff]"}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={
                              isActive ? "text-white" : "text-[#3f4658]"
                            }
                            size={16}
                            strokeWidth={2}
                          />
                          <span className="truncate">{t(menu.labelKey)}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="mx-3 mb-5 mt-3 shrink-0 space-y-2 2xl:mx-4">
            <div className="flex items-center gap-2.5 rounded-[22px] border border-[#e0e4ed] bg-white p-2.5 shadow-[0_12px_26px_rgba(18,24,48,0.04)]">
              <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[linear-gradient(135deg,#7A13F8,#7657ff)] text-[13px] font-extrabold text-white ring-2 ring-white">
                {user?.username?.slice(0, 2).toUpperCase() ?? "AD"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-extrabold text-[#111827]">
                  {user?.username ?? "admin"}
                </p>
                <p className="text-[11px] font-medium text-[#6b7280]">
                  {user?.roles?.[0] ?? "Owner"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleLogout()}
              className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#fecaca] bg-[#fff1f1] text-[12px] font-extrabold text-[#ef4444] transition hover:border-[#fca5a5] hover:bg-[#fee2e2] hover:text-[#dc2626]"
            >
              <LogOut size={16} strokeWidth={2.5} />
              Logout
            </button>
          </div>
        </aside>

        <main className="min-h-0 min-w-0 overflow-hidden bg-[#f7f8fc] lg:h-screen">
          <Outlet />
        </main>
      </div>

      {mobileNavOpen ? (
        <>
          <div
            className={modalOverlayClass}
            aria-hidden
            onClick={closeMobileNav}
          />
          <div
            id="admin-mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="fixed inset-y-0 left-0 z-[70] flex w-[min(288px,88vw)] flex-col border-r border-[#e1e5ee] bg-white shadow-[8px_0_40px_rgba(15,23,42,0.12)] lg:hidden"
          >
            <div className="flex h-[52px] shrink-0 items-center justify-between gap-2 border-b border-[#e1e5ee] px-3 sm:h-14">
              <div className="flex min-w-0 items-center gap-2">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f1ecff]">
                  <PawPrint
                    className="text-[#5b2eff]"
                    size={20}
                    strokeWidth={2.6}
                  />
                </div>
                <div>
                  <p className="truncate text-[17px] font-extrabold text-[#5b2eff]">
                    PawCare
                  </p>
                  <p className="text-[9px] font-bold uppercase tracking-[0.06em] text-[#6b7280]">
                    Petshop & Grooming
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={closeMobileNav}
              >
                <X size={20} />
              </button>
            </div>

            <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 py-4">
              {groupedMenus.map((group) => (
                <div key={group.title}>
                  <p className="mt-2 mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#9aa1bd]">
                    {group.title}
                  </p>
                  {group.items.map((menu) => {
                    const Icon = menu.icon;
                    const parentRouteActive =
                      location.pathname === `/${menu.path}`;
                    const childRouteActive = Boolean(
                      menu.children?.some(
                        (child) => location.pathname === `/${child.path}`,
                      ),
                    );
                    const isOpen =
                      openMenus[menu.path] ??
                      (parentRouteActive || childRouteActive);
                    const parentSoftOpen =
                      isOpen || parentRouteActive || childRouteActive;

                    if (menu.children && menu.children.length) {
                      return (
                        <div key={menu.path}>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenus((c) => ({
                                ...c,
                                [menu.path]: !c[menu.path],
                              }))
                            }
                            className={`flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-[14px] font-bold transition ${parentSoftOpen ? "bg-[#f3eeff] text-[#6100e8]" : "text-[#3f4658] hover:bg-[#f3eeff]"}`}
                          >
                            <Icon size={18} strokeWidth={2} />
                            <span className="min-w-0 flex-1 truncate">
                              {t(menu.labelKey)}
                            </span>
                            <ChevronDown
                              size={16}
                              className={`shrink-0 transition ${isOpen ? "rotate-180" : ""}`}
                            />
                          </button>
                          <div
                            className={`grid pl-2 transition ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                          >
                            <div className="min-h-0 overflow-hidden">
                              <div className="space-y-1 py-2 pl-4">
                                {menu.children.map((child, index) => (
                                  <NavLink
                                    key={child.path}
                                    to={`/${child.path}`}
                                    onClick={closeMobileNav}
                                    className={({ isActive }) =>
                                      `flex items-center gap-2 rounded-full px-3 py-2 text-[13px] font-extrabold ${isActive ? "bg-[linear-gradient(135deg,#7A13F8_0%,#6100E8_100%)] text-white" : "text-[#3f4658] hover:bg-[#f7f3ff]"}`
                                    }
                                  >
                                    {({ isActive }) => (
                                      <>
                                        <span
                                          className={`h-2 w-2 rounded-full ${isActive ? "bg-white" : index === 0 ? "bg-[#22c55e]" : "bg-[#ff9900]"}`}
                                        />
                                        {child.label}
                                      </>
                                    )}
                                  </NavLink>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <NavLink
                        key={menu.path}
                        to={`/${menu.path}`}
                        onClick={closeMobileNav}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-full px-3.5 py-2.5 text-[14px] font-bold transition ${isActive ? "bg-[linear-gradient(135deg,#7A13F8_0%,#6100E8_100%)] text-white shadow-[0_12px_22px_rgba(97,0,232,0.2)]" : "text-[#3f4658] hover:bg-[#f3eeff] hover:text-[#5b2eff]"}`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={
                                isActive ? "text-white" : "text-[#3f4658]"
                              }
                              size={18}
                              strokeWidth={2}
                            />
                            <span className="truncate">{t(menu.labelKey)}</span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="mx-3 mb-5 mt-3 shrink-0 space-y-2">
              <div className="flex items-center gap-2.5 rounded-[22px] border border-[#e0e4ed] bg-white p-2.5 shadow-[0_12px_26px_rgba(18,24,48,0.04)]">
                <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[linear-gradient(135deg,#7A13F8,#7657ff)] text-[13px] font-extrabold text-white ring-2 ring-white">
                  {user?.username?.slice(0, 2).toUpperCase() ?? "AD"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-extrabold text-[#111827]">
                    {user?.username ?? "admin"}
                  </p>
                  <p className="text-[11px] font-medium text-[#6b7280]">
                    {user?.roles?.[0] ?? "Owner"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleLogout()}
                className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#fecaca] bg-[#fff1f1] text-[12px] font-extrabold text-[#ef4444] transition hover:border-[#fca5a5] hover:bg-[#fee2e2] hover:text-[#dc2626]"
              >
                <LogOut size={16} strokeWidth={2.5} />
                Logout
              </button>
            </div>
          </div>
        </>
      ) : null}

      {showLogoutConfirm ? (
        <div className="fixed inset-0 z-[80] grid place-items-center">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setShowLogoutConfirm(false)}
          />
          <div className="z-20 w-[min(420px,92vw)] rounded-lg bg-white p-6">
            <p className="text-[16px] font-extrabold">Konfirmasi Logout</p>
            <p className="mt-2 text-[13px] text-[#6b7280]">
              Anda yakin ingin keluar dari akun ini?
            </p>
            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="rounded-md border border-[#e6e9f2] px-4 py-2 text-[13px] font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  performLogout();
                }}
                className="rounded-md bg-[#ef4444] px-4 py-2 text-[13px] font-bold text-white"
              >
                Ya
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
