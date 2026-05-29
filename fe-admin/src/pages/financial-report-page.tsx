import { useMemo, useState } from "react";
import { FileSpreadsheet, FileText, Search } from "lucide-react";
import { jsPDF } from "jspdf";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import { useFinancialReport } from "../hooks/use-reports";
import { useScrollHeader } from "../hooks/use-scroll-header";
import type {
  FinancialReportParams,
  FinancialReportRow,
  FinancialReportType,
} from "../services/report-service";

const reportTypeOptions: DropdownOption<FinancialReportType>[] = [
  { value: "summary", label: "Rekap" },
  { value: "detail", label: "Detail" },
];

function todayInput() {
  return new Date().toISOString().slice(0, 10);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function escapeCsv(value: string | number | undefined) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportExcel(rows: FinancialReportRow[], type: FinancialReportType) {
  const headers =
    type === "summary"
      ? ["NO", "KATEGORI", "UANG MASUK", "UANG KELUAR"]
      : ["NO", "KATEGORI", "DESKRIPSI", "UANG MASUK", "UANG KELUAR"];
  const body = rows.map((row) =>
    type === "summary"
      ? [row.no, row.kategori, row.uangMasuk, row.uangKeluar]
      : [
          row.no,
          row.kategori,
          row.deskripsi ?? "-",
          row.uangMasuk,
          row.uangKeluar,
        ],
  );
  const csv = [headers, ...body]
    .map((line) => line.map(escapeCsv).join(","))
    .join("\n");
  downloadBlob(
    new Blob([`\ufeff${csv}`], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    }),
    `laporan-keuangan-${type}.xls`,
  );
}

function exportPdf(
  rows: FinancialReportRow[],
  type: FinancialReportType,
  period: { startDate: string; endDate: string },
) {
  const doc = new jsPDF({
    orientation: type === "detail" ? "landscape" : "portrait",
    unit: "pt",
    format: "a4",
  });
  const margin = 36;
  let y = 42;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Laporan Keuangan PawCare", margin, y);
  y += 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `Periode: ${formatDate(period.startDate)} - ${formatDate(period.endDate)}`,
    margin,
    y,
  );
  y += 28;

  const columns =
    type === "summary"
      ? ["NO", "KATEGORI", "UANG MASUK", "UANG KELUAR"]
      : ["NO", "KATEGORI", "DESKRIPSI", "UANG MASUK", "UANG KELUAR"];
  const widths =
    type === "summary" ? [40, 180, 130, 130] : [35, 120, 300, 120, 120];
  const rowHeight = 24;

  function drawHeader() {
    let x = margin;
    doc.setFillColor(247, 248, 251);
    doc.rect(
      margin,
      y - 15,
      widths.reduce((a, b) => a + b, 0),
      rowHeight,
      "F",
    );
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    columns.forEach((column, index) => {
      doc.text(column, x + 6, y);
      x += widths[index];
    });
    y += rowHeight;
  }

  drawHeader();
  doc.setFont("helvetica", "normal");
  rows.forEach((row) => {
    if (y > doc.internal.pageSize.getHeight() - 42) {
      doc.addPage();
      y = 42;
      drawHeader();
      doc.setFont("helvetica", "normal");
    }
    const values =
      type === "summary"
        ? [
            row.no,
            row.kategori,
            formatCurrency(row.uangMasuk),
            formatCurrency(row.uangKeluar),
          ]
        : [
            row.no,
            row.kategori,
            row.deskripsi ?? "-",
            formatCurrency(row.uangMasuk),
            formatCurrency(row.uangKeluar),
          ];
    let x = margin;
    values.forEach((value, index) => {
      const text = String(value);
      const clipped = text.length > 55 ? `${text.slice(0, 52)}...` : text;
      doc.text(clipped, x + 6, y);
      x += widths[index];
    });
    y += rowHeight;
  });
  doc.save(`laporan-keuangan-${type}.pdf`);
}

export function FinancialReportPage() {
  const { isScrolled, handleScroll } = useScrollHeader();
  const [startDate, setStartDate] = useState(todayInput());
  const [endDate, setEndDate] = useState(todayInput());
  const [type, setType] = useState<FinancialReportType>("summary");
  const [submitted, setSubmitted] = useState<FinancialReportParams | null>(
    null,
  );
  const reportQuery = useFinancialReport(submitted);
  const dateError = useMemo(
    () =>
      startDate && endDate && startDate > endDate
        ? "Tanggal awal tidak boleh lebih besar dari tanggal akhir."
        : "",
    [startDate, endDate],
  );
  const rows = reportQuery.data?.rows ?? [];

  function searchData() {
    if (dateError) return;
    setSubmitted({ startDate, endDate, type });
  }

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white shadow-none"}`}
      >
        <div className="min-w-0">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">
            Laporan Keuangan
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Laporan Keuangan
          </p>
        </div>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5 lg:p-6 2xl:p-8"
      >
        <div className="admin-page-inner">
          <section className="min-w-0 rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_180px_180px] lg:items-end">
              <label className="block text-[13px] font-extrabold">
                Tanggal Awal
                <input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                />
              </label>
              <label className="block text-[13px] font-extrabold">
                Tanggal Akhir
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="mt-2 h-11 w-full rounded-full border border-[#dde2ec] px-4 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
                />
              </label>
              <label className="block text-[13px] font-extrabold">
                Jenis Laporan
                <div className="mt-2">
                  <AppDropdown
                    value={type}
                    options={reportTypeOptions}
                    onChange={setType}
                  />
                </div>
              </label>
              <button
                onClick={searchData}
                disabled={Boolean(dateError) || reportQuery.isFetching}
                className="flex h-11 items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-5 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] disabled:opacity-60"
              >
                <Search size={16} /> Cari Data
              </button>
            </div>
            {dateError && (
              <p className="mt-3 text-[12px] font-bold text-[#ff3347]">
                {dateError}
              </p>
            )}
          </section>

          {submitted && (
            <section className="mt-5 flex min-h-[560px] min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
              <div className="flex min-w-0 flex-col gap-2 border-b border-[#edf0f5] pb-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-[18px] font-extrabold">
                    Hasil Laporan{" "}
                    {submitted.type === "summary" ? "Rekap" : "Detail"}
                  </h3>
                  <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
                    Uang masuk dihitung dari pembayaran real pada periode
                    terpilih.
                  </p>
                </div>
                <div className="text-right text-[13px] font-extrabold text-[#111827]">
                  <p>
                    Total Masuk:{" "}
                    {formatCurrency(reportQuery.data?.totals.uangMasuk ?? 0)}
                  </p>
                  <p className="mt-1 text-[#6b7280]">
                    Total Keluar:{" "}
                    {formatCurrency(reportQuery.data?.totals.uangKeluar ?? 0)}
                  </p>
                </div>
              </div>
              <div className="admin-table-x -mx-1 mt-4 flex-1 min-h-0 px-1 sm:mx-0 sm:px-0">
                <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="bg-[#f7f8fb] text-[12px] font-bold text-[#6b7280]">
                      <th className="rounded-l-full px-4 py-4">No</th>
                      <th className="px-4 py-4">Kategori</th>
                      {submitted.type === "detail" && (
                        <th className="px-4 py-4">Deskripsi</th>
                      )}
                      <th className="px-4 py-4 text-right">Uang Masuk</th>
                      <th className="rounded-r-full px-4 py-4 text-right">
                        Uang Keluar
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr
                        key={`${row.no}-${row.kategori}-${row.deskripsi ?? ""}`}
                        className="group"
                      >
                        <td className="rounded-l-[18px] border-b border-[#edf0f5] px-4 py-4 text-[13px] font-bold transition group-hover:bg-[#faf8ff]">
                          {row.no}
                        </td>
                        <td className="border-b border-[#edf0f5] px-4 py-4 text-[13px] font-extrabold transition group-hover:bg-[#faf8ff]">
                          {row.kategori}
                        </td>
                        {submitted.type === "detail" && (
                          <td className="border-b border-[#edf0f5] px-4 py-4 text-[12px] font-semibold text-[#4f5875] transition group-hover:bg-[#faf8ff]">
                            {row.deskripsi}
                          </td>
                        )}
                        <td className="border-b border-[#edf0f5] px-4 py-4 text-right text-[13px] font-extrabold text-[#16a34a] transition group-hover:bg-[#faf8ff]">
                          {formatCurrency(row.uangMasuk)}
                        </td>
                        <td className="rounded-r-[18px] border-b border-[#edf0f5] px-4 py-4 text-right text-[13px] font-extrabold text-[#ef4444] transition group-hover:bg-[#faf8ff]">
                          {formatCurrency(row.uangKeluar)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {reportQuery.isFetching && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Memuat laporan...
                  </p>
                )}
                {!reportQuery.isFetching && rows.length === 0 && (
                  <p className="py-8 text-center text-[13px] font-semibold text-[#6b7280]">
                    Data laporan belum ada pada periode ini.
                  </p>
                )}
              </div>
              {!reportQuery.isFetching &&
                rows.length > 0 &&
                reportQuery.data && (
                  <div className="mt-auto grid gap-3 pt-5 md:grid-cols-2">
                    <button
                      onClick={() =>
                        exportPdf(rows, submitted.type, reportQuery.data.period)
                      }
                      className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#fecaca] bg-[#fff1f1] text-[13px] font-extrabold text-[#ef4444] transition hover:bg-[#fee2e2]"
                    >
                      <FileText size={17} /> Export PDF
                    </button>
                    <button
                      onClick={() => exportExcel(rows, submitted.type)}
                      className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#bbf7d0] bg-[#f0fdf4] text-[13px] font-extrabold text-[#16a34a] transition hover:bg-[#dcfce7]"
                    >
                      <FileSpreadsheet size={17} /> Export Excel
                    </button>
                  </div>
                )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
