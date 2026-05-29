import { useMemo, useState, type FormEvent } from "react";
import {
  Building2,
  Edit3,
  Plus,
  Search,
  Trash2,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { TablePagination } from "../components/ui/table-pagination";
import {
  useCreateSupplier,
  useDeleteSupplier,
  useSupplierSummary,
  useSuppliers,
  useUpdateSupplier,
} from "../hooks/use-suppliers";
import { useScrollHeader } from "../hooks/use-scroll-header";
import type {
  SupplierItem,
  SupplierPayload,
  SupplierStatus,
} from "../services/supplier-service";

const statusOptions: DropdownOption<SupplierStatus | "all">[] = [
  { value: "all", label: "Semua Status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];
const supplierStatusOptions: DropdownOption<SupplierStatus>[] = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

function StatusBadge({ status }: { status: SupplierStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[12px] font-extrabold ${status === "active" ? "bg-[#daf6e4] text-[#19a55a]" : "bg-[#ffe1df] text-[#ff3b35]"}`}
    >
      {status === "active" ? "Aktif" : "Nonaktif"}
    </span>
  );
}

function SupplierFormModal({
  initial,
  onClose,
}: {
  initial?: SupplierItem;
  onClose: () => void;
}) {
  const createSupplier = useCreateSupplier();
  const updateSupplier = useUpdateSupplier();
  const [form, setForm] = useState<SupplierPayload>({
    nama_supplier: initial?.nama_supplier ?? "",
    no_hp: initial?.no_hp ?? "",
    email: initial?.email ?? "",
    alamat: initial?.alamat ?? "",
    catatan: initial?.catatan ?? "",
    status: initial?.status ?? "active",
  });
  const isPending = createSupplier.isPending || updateSupplier.isPending;

  function update<K extends keyof SupplierPayload>(
    key: K,
    value: SupplierPayload[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.nama_supplier.trim())
      return toast.error("Nama supplier wajib diisi");
    if (initial) {
      await updateSupplier.mutateAsync({ id: initial.id, payload: form });
      toast.success("Supplier berhasil diperbarui");
    } else {
      await createSupplier.mutateAsync(form);
      toast.success("Supplier berhasil dibuat");
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[3px] sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="flex max-h-[92dvh] w-full max-w-[620px] flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] sm:rounded-[24px]"
      >
        <div className="flex items-start justify-between border-b border-[#e7eaf1] px-6 py-5">
          <div>
            <h3 className="text-[18px] font-extrabold tracking-[-0.03em]">
              {initial ? "Edit Supplier" : "Supplier Baru"}
            </h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Kode supplier dibuat otomatis dan unik.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f4f6fb]"
          >
            <X size={16} />
          </button>
        </div>
        <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto px-6 py-5 md:grid-cols-2">
          <label className="block text-[13px] font-extrabold md:col-span-2">
            Nama Supplier *
            <input
              value={form.nama_supplier}
              onChange={(e) => update("nama_supplier", e.target.value)}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold">
            No. HP
            <input
              value={form.no_hp ?? ""}
              onChange={(e) => update("no_hp", e.target.value)}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold">
            Email
            <input
              value={form.email ?? ""}
              onChange={(e) => update("email", e.target.value)}
              className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold md:col-span-2">
            Alamat
            <textarea
              value={form.alamat ?? ""}
              onChange={(e) => update("alamat", e.target.value)}
              className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
            />
          </label>
          <label className="block text-[13px] font-extrabold md:col-span-2">
            Catatan
            <textarea
              value={form.catatan ?? ""}
              onChange={(e) => update("catatan", e.target.value)}
              className="mt-2 min-h-20 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
            />
          </label>
          <div className="md:col-span-2">
            <p className="mb-2 text-[13px] font-extrabold">Status</p>
            <AppDropdown
              value={form.status ?? "active"}
              options={supplierStatusOptions}
              onChange={(value) => update("status", value)}
            />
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
            {isPending ? "Menyimpan..." : "Simpan Supplier"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function SuppliersPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SupplierStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState("10");
  const [modalSupplier, setModalSupplier] = useState<
    SupplierItem | null | undefined
  >(undefined);
  const [deleteTarget, setDeleteTarget] = useState<SupplierItem | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierItem | null>(
    null,
  );
  const suppliersQuery = useSuppliers({
    search: search || undefined,
    status: status === "all" ? undefined : status,
  });
  const summaryQuery = useSupplierSummary();
  const deleteSupplier = useDeleteSupplier();
  const suppliers = useMemo(
    () => suppliersQuery.data ?? [],
    [suppliersQuery.data],
  );
  const summary = summaryQuery.data ?? { total: 0, active: 0, inactive: 0 };
  const totalPages = Math.max(
    1,
    Math.ceil(suppliers.length / Number(pageSize)),
  );
  const safePage = Math.min(page, totalPages);
  const pagedSuppliers = suppliers.slice(
    (safePage - 1) * Number(pageSize),
    safePage * Number(pageSize),
  );
  const detail = selectedSupplier
    ? (suppliers.find((supplier) => supplier.id === selectedSupplier.id) ??
      selectedSupplier)
    : null;

  async function confirmDelete() {
    if (!deleteTarget) return;
    await deleteSupplier.mutateAsync(deleteTarget.id);
    if (selectedSupplier?.id === deleteTarget.id) setSelectedSupplier(null);
    setDeleteTarget(null);
    toast.success("Supplier berhasil dihapus");
  }

  const cards = [
    {
      title: "Total Supplier",
      value: summary.total,
      note: "Semua supplier",
      icon: Building2,
      tone: "bg-[#f1ecff] text-[#642cff]",
    },
    {
      title: "Supplier Aktif",
      value: summary.active,
      note: "Bisa dipilih pembelian",
      icon: Truck,
      tone: "bg-[#defbe8] text-[#18a957]",
    },
    {
      title: "Supplier Nonaktif",
      value: summary.inactive,
      note: "Tidak ditampilkan",
      icon: XCircle,
      tone: "bg-[#ffe1df] text-[#ff3b35]",
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white"}`}
      >
        <div>
          <h2 className="text-[22px] font-extrabold tracking-[-0.04em]">
            Supplier
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Supplier
          </p>
        </div>
        <button
          onClick={() => setModalSupplier(null)}
          className="flex h-10 items-center justify-center gap-2 rounded-[10px] bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)]"
        >
          <Plus size={17} /> Tambah Supplier
        </button>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6 2xl:p-8"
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
                  <div className="flex gap-4">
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
                <label className="flex h-10 w-full min-w-0 items-center gap-2 rounded-[10px] border border-[#dde2ec] px-4 text-[#8a91a1] xl:w-[360px]">
                  <Search size={15} />
                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Cari supplier..."
                    className="min-w-0 flex-1 bg-transparent text-[12px] font-semibold outline-none"
                  />
                </label>
                <div className="w-full sm:w-44">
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
              <div className="admin-table-x -mx-1 mt-4 min-h-0 flex-1 px-1 sm:mx-0 sm:px-0">
                <table className="min-w-[900px] w-full border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                      {[
                        "Kode",
                        "Supplier",
                        "Kontak",
                        "Alamat",
                        "Status",
                        "Aksi",
                      ].map((head, i) => (
                        <th
                          key={head}
                          className={`px-4 py-4 ${i === 0 ? "rounded-l-full" : ""} ${i === 5 ? "rounded-r-full text-right" : ""}`}
                        >
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedSuppliers.map((supplier) => (
                      <tr
                        key={supplier.id}
                        onClick={() => setSelectedSupplier(supplier)}
                        className="group cursor-pointer"
                      >
                        <td
                          className={`rounded-l-[22px] border-b border-[#edf0f5] px-4 py-4 text-[13px] font-extrabold group-hover:bg-[#faf8ff] ${detail?.id === supplier.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {supplier.kode_supplier}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 group-hover:bg-[#faf8ff] ${detail?.id === supplier.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <p className="text-[13px] font-extrabold">
                            {supplier.nama_supplier}
                          </p>
                          <p className="mt-1 text-[11px] font-semibold text-[#6b7280]">
                            {supplier.email || "-"}
                          </p>
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold group-hover:bg-[#faf8ff] ${detail?.id === supplier.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {supplier.no_hp || "-"}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold group-hover:bg-[#faf8ff] ${detail?.id === supplier.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          {supplier.alamat || "-"}
                        </td>
                        <td
                          className={`border-b border-[#edf0f5] px-4 py-4 group-hover:bg-[#faf8ff] ${detail?.id === supplier.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <StatusBadge status={supplier.status} />
                        </td>
                        <td
                          className={`rounded-r-[22px] border-b border-[#edf0f5] px-4 py-4 text-right group-hover:bg-[#faf8ff] ${detail?.id === supplier.id ? "bg-[#faf8ff]" : ""}`}
                        >
                          <div className="flex justify-end gap-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setModalSupplier(supplier);
                              }}
                              className="text-[#6100e8]"
                            >
                              <Edit3 size={17} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteTarget(supplier);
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
                {suppliers.length === 0 && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Belum ada data supplier.
                  </p>
                )}
              </div>
              {suppliers.length > 0 && (
                <TablePagination
                  page={safePage}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={suppliers.length}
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
                <h3 className="text-[16px] font-extrabold">Detail Supplier</h3>
                {detail && (
                  <button onClick={() => setSelectedSupplier(null)}>
                    <X size={17} />
                  </button>
                )}
              </div>
              {!detail ? (
                <div className="px-5 py-12 text-center">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#f1ecff] text-[#6100e8]">
                    <Building2 size={24} />
                  </div>
                  <p className="mt-4 text-[13px] font-bold">
                    Pilih supplier dulu
                  </p>
                  <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                    Klik row supplier untuk melihat detailnya.
                  </p>
                </div>
              ) : (
                <div className="border-t border-[#eef1f6] px-5 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[18px] font-extrabold">
                        {detail.nama_supplier}
                      </p>
                      <p className="mt-1 text-[12px] font-bold text-[#6100e8]">
                        {detail.kode_supplier}
                      </p>
                    </div>
                    <StatusBadge status={detail.status} />
                  </div>
                  <div className="mt-5 space-y-4 text-[12px]">
                    <p>
                      <span className="font-bold text-[#6b7280]">No. HP</span>
                      <br />
                      <span className="font-extrabold">
                        {detail.no_hp || "-"}
                      </span>
                    </p>
                    <p>
                      <span className="font-bold text-[#6b7280]">Email</span>
                      <br />
                      <span className="font-extrabold">
                        {detail.email || "-"}
                      </span>
                    </p>
                    <p>
                      <span className="font-bold text-[#6b7280]">Alamat</span>
                      <br />
                      <span className="font-extrabold">
                        {detail.alamat || "-"}
                      </span>
                    </p>
                    <p>
                      <span className="font-bold text-[#6b7280]">Catatan</span>
                      <span className="mt-2 block rounded-[12px] bg-[#f7f8fb] p-3 font-semibold">
                        {detail.catatan || "-"}
                      </span>
                    </p>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setModalSupplier(detail)}
                      className="h-10 rounded-full border border-[#6100e8] text-[12px] font-extrabold text-[#6100e8]"
                    >
                      Edit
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
      {modalSupplier !== undefined && (
        <SupplierFormModal
          initial={modalSupplier ?? undefined}
          onClose={() => setModalSupplier(undefined)}
        />
      )}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[3px]">
          <div className="w-full max-w-[360px] rounded-[22px] bg-white p-6 text-center shadow-[0_30px_80px_rgba(15,23,42,0.35)]">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#ffe1df] text-[#ff3347]">
              <Trash2 size={22} />
            </div>
            <h3 className="mt-4 text-[18px] font-extrabold">Hapus Supplier?</h3>
            <p className="mt-2 text-[13px] font-medium text-[#6b7280]">
              Supplier{" "}
              <span className="font-bold text-[#111827]">
                {deleteTarget.nama_supplier}
              </span>{" "}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="h-10 rounded-full border border-[#dde2ec] text-[13px] font-extrabold"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteSupplier.isPending}
                className="h-10 rounded-full bg-[#ff3347] text-[13px] font-extrabold text-white disabled:opacity-60"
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
