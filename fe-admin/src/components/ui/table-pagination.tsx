import { AppDropdown } from './app-dropdown';

const DEFAULT_PAGE_SIZE_OPTIONS = ['10', '20', '50'];

interface TablePaginationProps {
    page: number;
    totalPages: number;
    pageSize: string;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: string) => void;
    pageSizeOptions?: string[];
}

export function TablePagination({
    page,
    totalPages,
    pageSize,
    totalItems,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
}: TablePaginationProps) {
    const perPage = Number(pageSize);
    const from = totalItems ? (page - 1) * perPage + 1 : 0;
    const to = Math.min(page * perPage, totalItems);

    // Build visible page numbers with ellipsis
    const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
    const visiblePages = pageNumbers.reduce<(number | '...')[]>((acc, p, i, arr) => {
        const near = Math.abs(p - page) <= 1;
        const edge = p === 1 || p === totalPages;
        if (near || edge) {
            if (acc.length && typeof acc[acc.length - 1] === 'number' && (p as number) - (arr[i - 1] as number) > 1) {
                acc.push('...');
            }
            acc.push(p);
        }
        return acc;
    }, []);

    return (
        <div className="mt-auto flex flex-col gap-3 pt-5 text-[13px] font-medium text-[#6b7280] sm:flex-row sm:items-center sm:justify-between">
            {/* Left: per-page selector */}
            <div className="flex flex-wrap items-center gap-2">
                <span>Tampilkan</span>
                <div className="w-24">
                    <AppDropdown
                        value={pageSize}
                        options={pageSizeOptions.map((v) => ({ value: v, label: v }))}
                        placement="top"
                        onChange={(v) => { onPageSizeChange(v); onPageChange(1); }}
                    />
                </div>
                <span>per halaman</span>
            </div>

            {/* Right: count + page buttons */}
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <p className="w-full sm:w-auto">
                    Menampilkan {from} - {to} dari {totalItems} data
                </p>
                <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-[#dde2ec] disabled:opacity-40"
                >
                    ‹
                </button>
                {visiblePages.map((p, i) =>
                    p === '...' ? (
                        <span key={`ellipsis-${i}`} className="px-1 text-[#9aa3b5]">
                            …
                        </span>
                    ) : (
                        <button
                            key={p}
                            type="button"
                            onClick={() => onPageChange(p as number)}
                            className={`grid h-8 w-8 place-items-center rounded-full ${p === page
                                    ? 'bg-[#6100e8] font-bold text-white'
                                    : 'border border-[#dde2ec]'
                                }`}
                        >
                            {p}
                        </button>
                    ),
                )}
                <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-[#dde2ec] disabled:opacity-40"
                >
                    ›
                </button>
            </div>
        </div>
    );
}
