import { useMemo, useState, type FormEvent } from "react";
import {
  Edit3,
  KeyRound,
  Plus,
  Save,
  Search,
  Trash2,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { TablePagination } from "../components/ui/table-pagination";
import {
  useCreateRole,
  useCreateUser,
  useDeleteRole,
  useDeleteUser,
  usePermissionMenus,
  useRoles,
  useUpdateRole,
  useUpdateUser,
  useUsers,
} from "../hooks/use-users";
import { useScrollHeader } from "../hooks/use-scroll-header";
import {
  BusinessSettingsPanel,
  GeneralSettingsPanel,
  SettingsComingSoonPanel,
} from "./settings-panels";
import type {
  AdminUser,
  PermissionMap,
  UserRole,
} from "../services/user-service";

const statusOptions: DropdownOption<"all" | "active" | "inactive">[] = [
  { value: "all", label: "Semua Status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

function initials(value: string) {
  return (
    value
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U"
  );
}

function formatDateTime(value?: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 rounded-full transition ${checked ? "bg-[#6100e8]" : "bg-[#d6dbe7]"}`}
      aria-pressed={checked}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-6" : "left-1"}`}
      />
    </button>
  );
}

function RoleBadge({ role }: { role: string }) {
  return (
    <span className="inline-flex rounded-full bg-[#f1ecff] px-3 py-1 text-[11px] font-extrabold text-[#6100e8]">
      {role}
    </span>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold ${active ? "bg-[#dafadf] text-[#20b455]" : "bg-[#ffe2e2] text-[#ff4040]"}`}
    >
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}

function UserModal({
  user,
  roles,
  onClose,
}: {
  user?: AdminUser | null;
  roles: UserRole[];
  onClose: () => void;
}) {
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const [form, setForm] = useState({
    username: user?.username ?? "",
    email: user?.email ?? "",
    password: "",
    role: user?.role ?? roles[0]?.name ?? "",
    isActive: user?.isActive ?? true,
  });
  const isEditing = Boolean(user);
  const isPending = createUser.isPending || updateUser.isPending;
  const roleOptions = roles
    .filter((role) => role.isActive)
    .map((role) => ({
      value: role.name,
      label: role.name,
      description: role.description,
    }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      username: form.username,
      email: form.email,
      role: form.role,
      isActive: form.isActive,
      ...(form.password ? { password: form.password } : {}),
    };
    if (isEditing && user)
      await updateUser.mutateAsync({ id: user.id, payload });
    else await createUser.mutateAsync({ ...payload, password: form.password });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="flex max-h-[88dvh] w-full max-w-full flex-col overflow-hidden rounded-t-[26px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-h-[92dvh] sm:max-w-[420px] sm:rounded-[26px] md:max-w-[560px]"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[20px] font-extrabold tracking-[-0.04em]">
              {isEditing ? "Edit Pengguna" : "Buat Akun Baru"}
            </h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Akun ini dipakai untuk login ke web admin.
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
        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto px-6 py-6 md:grid-cols-2">
          <label className="block text-[13px] font-extrabold">
            Username <span className="text-red-500">*</span>
            <input
              required
              value={form.username}
              onChange={(e) =>
                setForm((v) => ({ ...v, username: e.target.value }))
              }
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
              placeholder="dewi"
            />
          </label>
          <label className="block text-[13px] font-extrabold">
            Email <span className="text-red-500">*</span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((v) => ({ ...v, email: e.target.value }))
              }
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
              placeholder="user@pawcare.id"
            />
          </label>
          <label className="block text-[13px] font-extrabold md:col-span-2">
            Password {!isEditing && <span className="text-red-500">*</span>}
            <input
              required={!isEditing}
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) =>
                setForm((v) => ({ ...v, password: e.target.value }))
              }
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
              placeholder={
                isEditing
                  ? "Kosongkan jika tidak diganti"
                  : "Minimal 6 karakter"
              }
            />
          </label>
          <label className="block text-[13px] font-extrabold">
            Role <span className="text-red-500">*</span>
            <div className="mt-2">
              <AppDropdown
                value={form.role}
                options={roleOptions}
                onChange={(role) => setForm((v) => ({ ...v, role }))}
                placeholder="Pilih role"
              />
            </div>
          </label>
          <label className="block text-[13px] font-extrabold">
            Status
            <div className="mt-2">
              <AppDropdown
                value={form.isActive ? "active" : "inactive"}
                options={statusOptions.slice(1)}
                onChange={(status) =>
                  setForm((v) => ({ ...v, isActive: status === "active" }))
                }
              />
            </div>
          </label>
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
            disabled={isPending || !form.role}
            className="h-10 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-7 text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            {isPending ? "Menyimpan..." : "Simpan Akun"}
          </button>
        </div>
      </form>
    </div>
  );
}

function RoleModal({
  role,
  menuKeys,
  onClose,
}: {
  role?: UserRole | null;
  menuKeys: string[];
  onClose: () => void;
}) {
  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const [form, setForm] = useState({
    name: role?.name ?? "",
    description: role?.description ?? "",
    isActive: role?.isActive ?? true,
    permissions: role?.permissions ?? {},
  });
  const isEditing = Boolean(role);
  const isPending = createRole.isPending || updateRole.isPending;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const permissions = Object.fromEntries(
      menuKeys.map((key) => [key, Boolean(form.permissions[key])]),
    );
    if (isEditing && role)
      await updateRole.mutateAsync({
        id: role.id,
        payload: { ...form, permissions },
      });
    else await createRole.mutateAsync({ ...form, permissions });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="flex max-h-[88dvh] w-full max-w-full flex-col overflow-hidden rounded-t-[26px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-h-[92dvh] sm:max-w-[420px] sm:rounded-[26px] md:max-w-[560px]"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[20px] font-extrabold tracking-[-0.04em]">
              {isEditing ? "Edit Role" : "Tambah Role"}
            </h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Role akan muncul di dropdown saat membuat akun.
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
          <label className="block text-[13px] font-extrabold">
            Nama Role <span className="text-red-500">*</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
              placeholder="Admin Cabang"
            />
          </label>
          <label className="block text-[13px] font-extrabold">
            Deskripsi
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((v) => ({ ...v, description: e.target.value }))
              }
              className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
              placeholder="Deskripsi hak akses role"
            />
          </label>
          <div className="flex items-center justify-between rounded-[18px] bg-[#f7f8fb] px-4 py-3">
            <span className="text-[13px] font-extrabold">Role Aktif</span>
            <Toggle
              checked={form.isActive}
              onChange={(isActive) => setForm((v) => ({ ...v, isActive }))}
            />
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
            Simpan Role
          </button>
        </div>
      </form>
    </div>
  );
}

const settingsTabs = [
  "Umum",
  "Bisnis",
  "Pengguna",
] as const;

type SettingsTab = (typeof settingsTabs)[number];

export function SettingsPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const [activeTab, setActiveTab] = useState<SettingsTab>("Pengguna");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState("5");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [draftPermissions, setDraftPermissions] = useState<{
    userId: string;
    permissions: PermissionMap;
  }>({ userId: "", permissions: {} });
  const [userModal, setUserModal] = useState<AdminUser | null | undefined>(
    undefined,
  );
  const [roleModal, setRoleModal] = useState<UserRole | null | undefined>(
    undefined,
  );
  const [deleteUserTarget, setDeleteUserTarget] = useState<AdminUser | null>(
    null,
  );
  const [deleteRoleTarget, setDeleteRoleTarget] = useState<UserRole | null>(
    null,
  );
  const usersQuery = useUsers({ search });
  const rolesQuery = useRoles();
  const menuQuery = usePermissionMenus();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const deleteRole = useDeleteRole();
  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);
  const roles = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);
  const menus = useMemo(() => menuQuery.data ?? [], [menuQuery.data]);
  const menuKeys = menus.map((menu) => menu.key);
  const filteredUsers = users.filter(
    (user) => status === "all" || user.isActive === (status === "active"),
  );
  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / Number(pageSize)),
  );
  const safePage = Math.min(page, totalPages);
  const pagedUsers = filteredUsers.slice(
    (safePage - 1) * Number(pageSize),
    safePage * Number(pageSize),
  );
  const groupedMenus = menus.reduce<Record<string, typeof menus>>(
    (acc, menu) => ({
      ...acc,
      [menu.group]: [...(acc[menu.group] ?? []), menu],
    }),
    {},
  );
  const detail = selectedUser
    ? (users.find((user) => user.id === selectedUser.id) ?? selectedUser)
    : null;
  const activePermissions = detail
    ? draftPermissions.userId === detail.id
      ? draftPermissions.permissions
      : (detail.permissions ?? {})
    : {};

  async function savePermissions() {
    if (!detail) return;
    await updateUser.mutateAsync({
      id: detail.id,
      payload: { permissions: activePermissions },
    });
  }

  async function confirmUserDelete() {
    if (!deleteUserTarget) return;
    await deleteUser.mutateAsync(deleteUserTarget.id);
    if (selectedUser?.id === deleteUserTarget.id) setSelectedUser(null);
    setDeleteUserTarget(null);
  }

  async function confirmRoleDelete() {
    if (!deleteRoleTarget) return;
    await deleteRole.mutateAsync(deleteRoleTarget.id);
    setDeleteRoleTarget(null);
  }

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white shadow-none"}`}
      >
        <div className="min-w-0">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">
            Pengaturan
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Pengaturan
          </p>
        </div>
        {activeTab === "Pengguna" && (
          <button
            type="button"
            onClick={() => void savePermissions()}
            disabled={!detail || updateUser.isPending}
            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] disabled:opacity-60 sm:w-auto"
          >
            <Save size={16} /> Simpan Perubahan
          </button>
        )}
      </header>
      <div className="flex shrink-0 gap-8 overflow-x-auto border-b border-[#e1e5ee] bg-white px-5 text-[13px] font-bold text-[#4f5875] [-webkit-overflow-scrolling:touch] lg:px-6 2xl:px-8">
        {settingsTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`h-12 shrink-0 border-b-2 transition ${tab === activeTab ? "border-[#6100e8] text-[#6100e8]" : "border-transparent hover:text-[#6100e8]"}`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner">
          {activeTab === "Umum" ? (
            <GeneralSettingsPanel />
          ) : activeTab === "Bisnis" ? (
            <BusinessSettingsPanel />
          ) : activeTab !== "Pengguna" ? (
            <SettingsComingSoonPanel title={`Pengaturan ${activeTab}`} />
          ) : (
            <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,42%)] 2xl:grid-cols-[minmax(0,1fr)_minmax(520px,0.9fr)]">
              <div className="min-w-0 space-y-5">
                <section className="flex min-h-[420px] min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-[17px] font-extrabold">
                        Manajemen Pengguna
                      </h3>
                      <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                        Kelola akun pengguna dan hak akses untuk setiap
                        pengguna.
                      </p>
                    </div>
                    <button
                      onClick={() => setUserModal(null)}
                      className="flex h-10 items-center justify-center gap-2 rounded-[10px] border border-[#9b7cff] px-4 text-[12px] font-extrabold text-[#6100e8]"
                    >
                      <Plus size={16} /> Buat Akun Baru
                    </button>
                  </div>
                  <div className="mt-5 flex flex-col gap-3 md:flex-row">
                    <label className="flex h-11 flex-1 items-center gap-2 rounded-[12px] border border-[#dde2ec] px-4 text-[#8a91a1]">
                      <Search size={16} />
                      <input
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value);
                          setPage(1);
                        }}
                        className="min-w-0 flex-1 bg-transparent text-[13px] font-semibold outline-none"
                        placeholder="Cari pengguna..."
                      />
                    </label>
                    <div className="w-full md:w-[190px]">
                      <AppDropdown
                        value={status}
                        options={statusOptions}
                        onChange={(value) => {
                          setStatus(value);
                          setPage(1);
                        }}
                      />
                    </div>
                  </div>
                  <div className="admin-table-x -mx-1 mt-5 flex-1 min-h-0 px-1 sm:mx-0 sm:px-0">
                    <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left">
                      <thead>
                        <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                          <th className="rounded-l-full px-4 py-4">Pengguna</th>
                          <th className="px-4 py-4">Peran</th>
                          <th className="px-4 py-4">Status</th>
                          <th className="px-4 py-4">Terakhir Aktif</th>
                          <th className="rounded-r-full px-4 py-4 text-right">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedUsers.map((user) => (
                          <tr
                            key={user.id}
                            onClick={() => {
                              setSelectedUser(user);
                              setDraftPermissions({
                                userId: user.id,
                                permissions: user.permissions ?? {},
                              });
                            }}
                            className="group cursor-pointer"
                          >
                            <td
                              className={`rounded-l-[18px] border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === user.id ? "bg-[#faf8ff]" : ""}`}
                            >
                              <div className="flex items-center gap-3">
                                <div className="grid h-10 w-10 rounded-full bg-[#eaf3ff] place-items-center text-[13px] font-extrabold text-[#327bff]">
                                  {initials(user.fullName || user.username)}
                                </div>
                                <div>
                                  <p className="text-[13px] font-extrabold">
                                    {user.fullName || user.username}
                                  </p>
                                  <p className="mt-0.5 text-[12px] font-semibold text-[#6b7280]">
                                    {user.email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td
                              className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === user.id ? "bg-[#faf8ff]" : ""}`}
                            >
                              <RoleBadge role={user.role} />
                            </td>
                            <td
                              className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === user.id ? "bg-[#faf8ff]" : ""}`}
                            >
                              <StatusBadge active={user.isActive} />
                            </td>
                            <td
                              className={`border-b border-[#edf0f5] px-4 py-4 text-[12px] font-semibold text-[#4f5875] transition group-hover:bg-[#faf8ff] ${detail?.id === user.id ? "bg-[#faf8ff]" : ""}`}
                            >
                              {formatDateTime(user.updatedAt)}
                            </td>
                            <td
                              className={`rounded-r-[18px] border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] ${detail?.id === user.id ? "bg-[#faf8ff]" : ""}`}
                            >
                              <div className="flex justify-end gap-3">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setUserModal(user);
                                  }}
                                  className="text-[#6100e8]"
                                >
                                  <Edit3 size={17} />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteUserTarget(user);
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
                  </div>
                  {filteredUsers.length > 0 && (
                    <TablePagination
                      page={safePage}
                      totalPages={totalPages}
                      pageSize={pageSize}
                      totalItems={filteredUsers.length}
                      pageSizeOptions={["5", "10", "20"]}
                      onPageChange={setPage}
                      onPageSizeChange={setPageSize}
                    />
                  )}
                </section>
                <section className="flex min-h-[280px] min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-[17px] font-extrabold">
                        Peran / Role
                      </h3>
                      <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                        Kelola peran dan deskripsi hak akses standar.
                      </p>
                    </div>
                    <button
                      onClick={() => setRoleModal(null)}
                      className="flex h-9 items-center gap-2 rounded-[10px] border border-[#9b7cff] px-4 text-[12px] font-extrabold text-[#6100e8]"
                    >
                      <Plus size={15} /> Tambah Role
                    </button>
                  </div>
                  <div className="admin-table-x -mx-1 mt-4 flex-1 min-h-0 px-1 sm:mx-0 sm:px-0">
                    <table className="w-full min-w-[620px] border-separate border-spacing-0 text-left">
                      <thead>
                        <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                          <th className="rounded-l-full px-4 py-3">Peran</th>
                          <th className="px-4 py-3">Deskripsi</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="rounded-r-full px-4 py-3 text-right">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {roles.map((role) => (
                          <tr key={role.id}>
                            <td className="border-b border-[#edf0f5] px-4 py-3">
                              <RoleBadge role={role.name} />
                            </td>
                            <td className="border-b border-[#edf0f5] px-4 py-3 text-[12px] font-semibold text-[#4f5875]">
                              {role.description || "-"}
                            </td>
                            <td className="border-b border-[#edf0f5] px-4 py-3">
                              <StatusBadge active={role.isActive} />
                            </td>
                            <td className="border-b border-[#edf0f5] px-4 py-3">
                              <div className="flex justify-end gap-3">
                                <button
                                  onClick={() => setRoleModal(role)}
                                  className="text-[#6100e8]"
                                >
                                  <Edit3 size={16} />
                                </button>
                                <button
                                  onClick={() => setDeleteRoleTarget(role)}
                                  className="text-[#ff4040]"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
              <aside className="min-w-0 rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
                <div className="flex items-center justify-between">
                  <h3 className="text-[17px] font-extrabold">
                    Detail Pengguna
                  </h3>
                  {detail && (
                    <button
                      onClick={() => setUserModal(detail)}
                      className="flex h-9 items-center gap-2 rounded-[10px] border border-[#9b7cff] px-4 text-[12px] font-extrabold text-[#6100e8]"
                    >
                      <Edit3 size={15} /> Edit Pengguna
                    </button>
                  )}
                </div>
                {detail ? (
                  <>
                    <div className="mt-5 flex items-center gap-4">
                      <div className="grid h-16 w-16 rounded-full bg-[#eaf3ff] place-items-center text-[22px] font-extrabold text-[#327bff]">
                        {initials(detail.fullName || detail.username)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[18px] font-extrabold">
                            {detail.fullName || detail.username}
                          </p>
                          <StatusBadge active={detail.isActive} />
                        </div>
                        <p className="mt-1 text-[13px] font-semibold text-[#4f5875]">
                          {detail.email}
                        </p>
                        <p className="mt-1 text-[12px] font-bold text-[#6b7280]">
                          {detail.role}
                        </p>
                      </div>
                    </div>
                    <div className="mt-6 border-b border-[#e1e5ee]">
                      <button className="border-b-2 border-[#6100e8] pb-3 text-[13px] font-extrabold text-[#6100e8]">
                        Hak Akses Menu
                      </button>
                    </div>
                    <p className="mt-4 text-[12px] font-semibold text-[#6b7280]">
                      Toggle menu yang boleh diakses pengguna ini. Jika aktif,
                      user boleh melihat, menambah, mengubah, dan menghapus di
                      menu tersebut.
                    </p>
                    <div className="mt-4 overflow-hidden rounded-[18px] border border-[#e1e5ee]">
                      <div className="grid grid-cols-[minmax(180px,1fr)_110px] bg-[#f7f8fb] px-4 py-3 text-[12px] font-extrabold text-[#6b7280]">
                        <span>Menu</span>
                        <span className="text-center">Akses</span>
                      </div>
                      {Object.entries(groupedMenus).map(([group, items]) => (
                        <div key={group} className="border-t border-[#edf0f5]">
                          <p className="bg-white px-4 py-3 text-[12px] font-extrabold">
                            {group}
                          </p>
                          {items.map((menu) => (
                            <div
                              key={menu.key}
                              className="grid grid-cols-[minmax(180px,1fr)_110px] items-center px-4 py-3 text-[13px] font-bold text-[#4f5875]"
                            >
                              <span>{menu.label}</span>
                              <span className="flex justify-center">
                                <Toggle
                                  checked={Boolean(activePermissions[menu.key])}
                                  onChange={(checked) =>
                                    setDraftPermissions({
                                      userId: detail.id,
                                      permissions: {
                                        ...activePermissions,
                                        [menu.key]: checked,
                                      },
                                    })
                                  }
                                />
                              </span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex gap-6 text-[12px] font-bold text-[#6b7280]">
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-8 rounded-full bg-[#6100e8]" />{" "}
                        Aktif (Boleh diakses)
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-8 rounded-full bg-[#d6dbe7]" />{" "}
                        Nonaktif
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="mt-12 rounded-[18px] border border-dashed border-[#d9deea] bg-[#fafbff] p-6 text-center">
                    <UsersRound className="mx-auto text-[#6100e8]" size={30} />
                    <p className="mt-4 text-[13px] font-bold">
                      Pilih pengguna dulu
                    </p>
                  </div>
                )}
              </aside>
            </div>
          )}
        </div>
      </div>
      {userModal !== undefined && (
        <UserModal
          user={userModal ?? undefined}
          roles={roles}
          onClose={() => setUserModal(undefined)}
        />
      )}
      {roleModal !== undefined && (
        <RoleModal
          role={roleModal ?? undefined}
          menuKeys={menuKeys}
          onClose={() => setRoleModal(undefined)}
        />
      )}
      {deleteUserTarget && (
        <ConfirmModal
          title="Hapus Pengguna?"
          description={`Akun ${deleteUserTarget.username} akan dinonaktifkan.`}
          icon="user"
          pending={deleteUser.isPending}
          onCancel={() => setDeleteUserTarget(null)}
          onConfirm={() => void confirmUserDelete()}
        />
      )}
      {deleteRoleTarget && (
        <ConfirmModal
          title="Hapus Role?"
          description={`Role ${deleteRoleTarget.name} akan dinonaktifkan.`}
          icon="role"
          pending={deleteRole.isPending}
          onCancel={() => setDeleteRoleTarget(null)}
          onConfirm={() => void confirmRoleDelete()}
        />
      )}
    </div>
  );
}

function ConfirmModal({
  title,
  description,
  icon,
  pending,
  onCancel,
  onConfirm,
}: {
  title: string;
  description: string;
  icon: "user" | "role";
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const Icon = icon === "user" ? UserPlus : KeyRound;
  return (
    <div className="fixed inset-0 z-50 flex min-h-0 items-end justify-center overflow-y-auto bg-black/45 px-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-10 backdrop-blur-[3px] sm:items-center sm:p-4">
      <div className="w-full max-w-full max-h-[90dvh] overflow-y-auto rounded-t-[22px] bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:max-h-none sm:max-w-[320px] sm:rounded-[22px] md:max-w-[380px]">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#ffe1df] text-[#ff3347]">
          <Icon size={22} />
        </div>
        <h3 className="mt-4 text-center text-[18px] font-extrabold">{title}</h3>
        <p className="mt-2 text-center text-[13px] font-medium text-[#6b7280]">
          {description}
        </p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            className="h-10 flex-1 rounded-full border border-[#dde2ec] text-[13px] font-extrabold"
          >
            Batal
          </button>
          <button
            disabled={pending}
            onClick={onConfirm}
            className="h-10 flex-1 rounded-full bg-[#ff3347] text-[13px] font-extrabold text-white disabled:opacity-60"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
