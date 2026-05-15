import { useState } from 'react';
import { Bell, Edit3, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useScrollHeader } from '../hooks/use-scroll-header';
import { TablePagination } from '../components/ui/table-pagination';
import { useCreateGroomer, useDeleteGroomer, useGroomers, useReactivateGroomer, useUpdateGroomer } from '../hooks/use-groomers';
import type { Groomer, GroomerPayload } from '../services/groomer-service';

// ─── GroomerModal ────────────────────────────────────────────────────────────

interface GroomerModalProps {
    initial?: Groomer;
    onClose: () => void;
}

function GroomerModal({ initial, onClose }: GroomerModalProps) {
    const isEdit = !!initial;
    const [form, setForm] = useState<GroomerPayload>({
        kode_groomer: initial?.kode_groomer ?? '',
        nama_groomer: initial?.nama_groomer ?? '',
    });
    const [error, setError] = useState('');
    // Reactivate state: holds the soft-deleted groomer id when conflict is SOFT_DELETED
    const [reactivateId, setReactivateId] = useState<string | null>(null);

    const createMut = useCreateGroomer();
    const updateMut = useUpdateGroomer();
    const reactivateMut = useReactivateGroomer();
    const isPending = createMut.isPending || updateMut.isPending || reactivateMut.isPending;

    function update(key: keyof GroomerPayload, value: string) {
        setForm((prev) => ({ ...prev, [key]: value }));
        setError('');
        setReactivateId(null);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!form.kode_groomer.trim() || !form.nama_groomer.trim()) {
            setError('Semua field wajib diisi');
            return;
        }
        try {
            if (isEdit && initial) {
                await updateMut.mutateAsync({ id: initial._id, payload: { nama_groomer: form.nama_groomer } });
            } else {
                await createMut.mutateAsync(form);
            }
            onClose();
        } catch (err: unknown) {
            const rawMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? '';
            // Try to parse SOFT_DELETED payload from backend
            try {
                const parsed = JSON.parse(rawMsg) as { type: string; id: string; kode: string };
                if (parsed.type === 'SOFT_DELETED') {
                    setReactivateId(parsed.id);
                    setError('');
                    return;
                }
            } catch {
                // not JSON, just a plain message
            }
            setError(rawMsg || 'Terjadi kesalahan, coba lagi');
        }
    }

    async function handleReactivate() {
        if (!reactivateId) return;
        await reactivateMut.mutateAsync({ id: reactivateId, nama_groomer: form.nama_groomer || (initial?.nama_groomer ?? '') });
        onClose();
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#e1e5ee] px-6 py-4">
                    <h2 className="text-[15px] font-extrabold text-[#111827]">
                        {isEdit ? 'Edit Groomer' : 'Tambah Groomer'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="grid h-8 w-8 place-items-center rounded-full text-[#9aa3b5] hover:bg-[#f1ecff] hover:text-[#5b2eff] transition"
                    >
                        ✕
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={(e) => { void handleSubmit(e); }} className="p-6 space-y-4">
                    {error && (
                        <p className="rounded-lg bg-red-50 px-4 py-2.5 text-[13px] font-semibold text-red-600">
                            {error}
                        </p>
                    )}

                    {/* Reactivate banner */}
                    {reactivateId && (
                        <div className="rounded-xl border border-[#d7cfff] bg-[#f2edff] px-4 py-3.5">
                            <p className="text-[13px] font-semibold text-[#5b2eff] mb-3">
                                Kode <span className="font-extrabold">{form.kode_groomer}</span> sebelumnya sudah ada dan sudah dihapus.
                                Aktifkan kembali?
                            </p>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() => { void handleReactivate(); }}
                                    className="flex items-center gap-1.5 h-9 rounded-full bg-[#5b2eff] px-4 text-[12px] font-bold text-white hover:bg-[#4a22d4] transition disabled:opacity-60"
                                >
                                    <RefreshCw size={13} />
                                    {reactivateMut.isPending ? 'Mengaktifkan...' : 'Ya, Aktifkan Kembali'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setReactivateId(null)}
                                    className="h-9 rounded-full border border-[#dde2ec] px-4 text-[12px] font-bold text-[#374151] hover:bg-white transition"
                                >
                                    Batal
                                </button>
                            </div>
                        </div>
                    )}

                    <label className="block">
                        <span className="block text-[13px] font-extrabold text-[#374151] mb-1.5">
                            Kode Groomer <span className="text-red-500">*</span>
                            {isEdit && <span className="ml-2 text-[11px] font-semibold text-[#9aa3b5]">(tidak dapat diubah)</span>}
                        </span>
                        {isEdit ? (
                            <div className="flex h-11 w-full items-center rounded-full border border-[#e8eaf0] bg-[#f7f8fc] px-4 text-[13px] font-semibold text-[#9aa3b5] select-none cursor-not-allowed">
                                {form.kode_groomer}
                            </div>
                        ) : (
                            <input
                                type="text"
                                required
                                value={form.kode_groomer}
                                onChange={(e) => update('kode_groomer', e.target.value)}
                                placeholder="Contoh: GR-001"
                                className="h-11 w-full rounded-full border border-[#dde2ec] bg-white px-4 text-[13px] font-semibold text-[#111827] outline-none transition focus:border-[#6a2cff] focus:ring-2 focus:ring-[#6a2cff]/10"
                            />
                        )}
                    </label>

                    <label className="block">
                        <span className="block text-[13px] font-extrabold text-[#374151] mb-1.5">
                            Nama Groomer <span className="text-red-500">*</span>
                        </span>
                        <input
                            type="text"
                            required
                            value={form.nama_groomer}
                            onChange={(e) => update('nama_groomer', e.target.value)}
                            placeholder="Contoh: Dita Maharani"
                            className="h-11 w-full rounded-full border border-[#dde2ec] bg-white px-4 text-[13px] font-semibold text-[#111827] outline-none transition focus:border-[#6a2cff] focus:ring-2 focus:ring-[#6a2cff]/10"
                        />
                    </label>

                    {/* Footer */}
                    {!reactivateId && (
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="h-10 rounded-full border border-[#dde2ec] px-5 text-[13px] font-bold text-[#374151] hover:bg-[#f7f8fc] transition"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={isPending}
                                className="h-10 rounded-full bg-[#5b2eff] px-6 text-[13px] font-bold text-white hover:bg-[#4a22d4] transition disabled:opacity-60"
                            >
                                {isPending ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Groomer'}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

// ─── DeleteConfirmModal ───────────────────────────────────────────────────────

interface DeleteModalProps {
    groomer: Groomer;
    onClose: () => void;
}

function DeleteConfirmModal({ groomer, onClose }: DeleteModalProps) {
    const deleteMut = useDeleteGroomer();

    async function handleDelete() {
        await deleteMut.mutateAsync(groomer._id);
        onClose();
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="grid h-10 w-10 place-items-center rounded-full bg-red-50">
                        <Trash2 size={18} className="text-red-500" />
                    </div>
                    <h2 className="text-[15px] font-extrabold text-[#111827]">Hapus Groomer</h2>
                </div>
                <p className="text-[13px] text-[#6b7280] mb-6">
                    Apakah kamu yakin ingin menghapus groomer{' '}
                    <span className="font-bold text-[#111827]">{groomer.nama_groomer}</span>?
                    Data tidak akan muncul lagi namun tetap tersimpan di database.
                </p>
                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 rounded-full border border-[#dde2ec] px-5 text-[13px] font-bold text-[#374151] hover:bg-[#f7f8fc] transition"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        disabled={deleteMut.isPending}
                        onClick={() => { void handleDelete(); }}
                        className="h-10 rounded-full bg-red-500 px-6 text-[13px] font-bold text-white hover:bg-red-600 transition disabled:opacity-60"
                    >
                        {deleteMut.isPending ? 'Menghapus...' : 'Ya, Hapus'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── GroomersPage ─────────────────────────────────────────────────────────────

export function GroomersPage() {
    const { isScrolled, handleScroll } = useScrollHeader();
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editTarget, setEditTarget] = useState<Groomer | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Groomer | null>(null);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState('10');

    const { data: groomers = [], isLoading } = useGroomers(
        search ? { search } : undefined,
    );

    // Reset to page 1 when search or pageSize changes
    function handleSearch(v: string) { setSearch(v); setPage(1); }

    const totalPages = Math.max(1, Math.ceil(groomers.length / Number(pageSize)));
    const safePage = Math.min(page, totalPages);
    const pageData = groomers.slice((safePage - 1) * Number(pageSize), safePage * Number(pageSize));

    function openAdd() {
        setEditTarget(null);
        setShowModal(true);
    }

    function openEdit(g: Groomer) {
        setEditTarget(g);
        setShowModal(true);
    }

    function closeModal() {
        setShowModal(false);
        setEditTarget(null);
    }

    return (
        <div className="flex h-full min-h-0 flex-col text-[#111827]">
            {/* Header */}
            <header className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? 'border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]' : 'border-[#e1e5ee] bg-white shadow-none'}`}>
                <div className="min-w-0">
                    <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">Data Groomer</h2>
                    <p className="mt-1 text-[12px] font-semibold text-[#6b7280]"><span className="text-[#5b2eff]">Dashboard</span> / Data Groomer</p>
                </div>
                <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 md:w-auto md:justify-end">
                    <button type="button" className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#dde2ec] bg-white text-[#111827] shadow-sm">
                        <Bell size={18} />
                        <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#ff3347] text-[10px] font-extrabold text-white">3</span>
                    </button>
                    <button
                        type="button"
                        onClick={openAdd}
                        className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] sm:w-auto"
                    >
                        <Plus size={17} />
                        Tambah Groomer
                    </button>
                </div>
            </header>

            {/* Scrollable content */}
            <div onScroll={handleScroll} className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8">
                <div className="admin-page-inner">
                {/* Toolbar: search */}
                <div className="mb-5 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative max-w-sm min-w-0 w-full">
                        <Search
                            size={15}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa3b5]"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => handleSearch(e.target.value)}
                            placeholder="Cari kode atau nama groomer..."
                            className="h-10 w-full rounded-full border border-[#dde2ec] bg-white pl-10 pr-4 text-[13px] font-semibold text-[#111827] outline-none transition focus:border-[#6a2cff] focus:ring-2 focus:ring-[#6a2cff]/10"
                        />
                    </div>
                </div>

                {/* Table */}
                <section className="flex min-h-[620px] min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#e1e5ee] bg-white p-4 shadow-[0_16px_40px_rgba(18,24,48,0.04)] sm:p-5">
                    <div className="admin-table-x -mx-1 flex-1 min-h-0 px-1 sm:mx-0 sm:px-0">
                        <table className="w-full min-w-[420px] border-separate border-spacing-0 text-left">
                            <thead>
                                <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                                    <th className="px-4 py-4 rounded-l-full whitespace-nowrap">No</th>
                                    <th className="px-4 py-4 whitespace-nowrap">Kode Groomer</th>
                                    <th className="px-4 py-4 whitespace-nowrap">Nama Groomer</th>
                                    <th className="px-4 py-4 rounded-r-full whitespace-nowrap text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-10 text-center text-[13px] font-semibold text-[#6b7280]">
                                            Memuat data groomer...
                                        </td>
                                    </tr>
                                ) : pageData.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-10 text-center text-[13px] font-semibold text-[#6b7280]">
                                            {search ? `Tidak ada hasil untuk "${search}"` : 'Belum ada data groomer.'}
                                        </td>
                                    </tr>
                                ) : (
                                    pageData.map((g, idx) => (
                                        <tr key={g._id} className="group cursor-pointer">
                                            <td className={`border-b border-[#edf0f5] px-4 py-4 text-[13px] font-semibold transition group-hover:bg-[#faf8ff] rounded-l-[22px]`}>
                                                {(safePage - 1) * Number(pageSize) + idx + 1}
                                            </td>
                                            <td className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff]`}>
                                                <span className="inline-flex items-center rounded-full bg-[#f1ecff] px-3 py-1 text-[12px] font-extrabold text-[#5b2eff]">
                                                    {g.kode_groomer}
                                                </span>
                                            </td>
                                            <td className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff]`}>
                                                <div className="flex items-center gap-3">
                                                    <div className="grid h-10 w-10 place-items-center rounded-full bg-[#f1f0ff] text-[15px]">
                                                        🐾
                                                    </div>
                                                    <div>
                                                        <p className="text-[13px] font-extrabold">{g.nama_groomer}</p>
                                                        <p className="text-[12px] font-medium text-[#6b7280]">{g.kode_groomer}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className={`border-b border-[#edf0f5] px-4 py-4 transition group-hover:bg-[#faf8ff] rounded-r-[22px]`}>
                                                <div className="flex items-center justify-end gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(g)}
                                                        className="text-[#6100e8]"
                                                    >
                                                        <Edit3 size={17} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteTarget(g)}
                                                        className="text-[#ff4040]"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {!isLoading && groomers.length > 0 && (
                        <TablePagination
                            page={safePage}
                            totalPages={totalPages}
                            pageSize={pageSize}
                            totalItems={groomers.length}
                            onPageChange={setPage}
                            onPageSizeChange={setPageSize}
                        />
                    )}
                </section>
                </div>
            </div>

            {/* Modals */}
            {showModal && (
                <GroomerModal initial={editTarget ?? undefined} onClose={closeModal} />
            )}
            {deleteTarget && (
                <DeleteConfirmModal groomer={deleteTarget} onClose={() => setDeleteTarget(null)} />
            )}
        </div>
    );
}
