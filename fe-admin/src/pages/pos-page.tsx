import jsPDF from "jspdf";
import {
  Box,
  Check,
  ChevronRight,
  Minus,
  Package,
  Plus,
  ScanLine,
  Search,
  ShoppingCart,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { TablePagination } from "../components/ui/table-pagination";
import { useScrollHeader } from "../hooks/use-scroll-header";
import { useCreateOrder, useCustomerSearch } from "../hooks/use-orders";
import { useProducts } from "../hooks/use-products";
import { api } from "../services/api";
import type { ProductItem } from "../services/product-service";
import type { CustomerSearchResult, Order } from "../services/order-service";

interface CartItem {
  productId: string;
  kode_produk: string;
  nama_produk: string;
  harga_jual: number;
  foto_url?: string;
  qty: number;
  stok: number;
}

type PaymentMethod = "cash" | "non_cash";

function rp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

function getApiOrigin() {
  const baseUrl = api.defaults.baseURL ?? "http://localhost:3000/api/v1";
  return baseUrl.replace(/\/api\/v1\/?$/, "");
}

function getProductPhotoPath(product: ProductItem) {
  return product.foto_produk || product.foto_url || "";
}

function toPublicAssetUrl(path?: string) {
  if (!path) return "";
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${getApiOrigin()}${path.startsWith("/") ? path : `/${path}`}`;
}

function ProductImage({
  product,
  className,
  iconSize = 32,
}: {
  product: ProductItem;
  className: string;
  iconSize?: number;
}) {
  const photoUrl = toPublicAssetUrl(getProductPhotoPath(product));
  return photoUrl ? (
    <img src={photoUrl} alt={product.nama_produk} className={className} />
  ) : (
    <Package size={iconSize} className="text-[#7A13F8] opacity-60" />
  );
}

function downloadReceipt(order: Order, shopName = "PawCare Petshop") {
  const PW = 80; // page width mm (80mm thermal paper)
  const ML = 5; // margin left/right
  const LINE = 5; // line height mm at 9pt

  // Calculate dynamic page height
  const infoLines =
    2 + (order.customerName ? 1 : 0) + (order.customerPhone ? 1 : 0);
  const itemLines = order.items.length * 2;
  const totalLines =
    3 + (order.discount > 0 ? 1 : 0) + (order.paymentMethod === "cash" ? 2 : 1);
  const pageH = Math.ceil(
    10 +
    LINE * 2 + // header
    4 + // divider
    LINE * infoLines + // info
    4 + // divider
    LINE * itemLines + // items
    4 + // divider
    LINE * totalLines + // totals
    4 + // divider
    LINE * 3 + // footer
    10, // bottom padding
  );

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [PW, pageH],
  });

  let y = 8;

  const textC = (text: string, size: number, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    const w = doc.getTextWidth(text);
    doc.text(text, (PW - w) / 2, y);
  };

  const textL = (text: string) => doc.text(text, ML, y);
  const textR = (text: string) =>
    doc.text(text, PW - ML, y, { align: "right" });

  const nl = (n = 1) => {
    y += LINE * n;
  };

  const divider = () => {
    doc.setLineDashPattern([1, 1], 0);
    doc.setDrawColor(150);
    doc.line(ML, y, PW - ML, y);
    y += 4;
  };

  const now = new Date(order.createdAt ?? Date.now());
  const dateStr = now.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const timeStr = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Header
  textC(shopName, 13, true);
  nl();
  textC("Petshop & Grooming", 8.5);
  nl(1.1);
  divider();

  // Info
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  textL(`No. Transaksi : ${order.no_transaksi}`);
  nl();
  textL(`Tanggal       : ${dateStr} ${timeStr}`);
  nl();
  if (order.customerName) {
    textL(
      `Customer      : ${order.customerName}${order.isMember ? " \u2605" : ""}`,
    );
    nl();
  }
  if (order.customerPhone) {
    textL(`No. HP        : ${order.customerPhone}`);
    nl();
  }
  divider();

  // Items
  doc.setFontSize(8.5);
  for (const item of order.items) {
    const name =
      item.nama_produk.length > 30
        ? item.nama_produk.slice(0, 28) + ".."
        : item.nama_produk;
    doc.setFont("helvetica", "normal");
    textL(name);
    nl();
    textL(`  ${item.qty} x ${rp(item.harga_jual)}`);
    textR(rp(item.subtotal));
    nl();
  }
  divider();

  // Totals
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  textL("Subtotal");
  textR(rp(order.subtotal));
  nl();
  if (order.discount > 0) {
    textL("Diskon");
    textR(`- ${rp(order.discount)}`);
    nl();
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  textL("TOTAL");
  textR(rp(order.total));
  nl(1.3);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  if (order.paymentMethod === "cash") {
    textL("Tunai");
    textR(rp(order.cashReceived));
    nl();
    textL("Kembalian");
    textR(rp(order.cashChange));
    nl();
  } else {
    textL("Non-Tunai");
    nl();
  }
  divider();

  // Footer
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  textC("*** Terima Kasih ***", 9, true);
  nl();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  textC(`Telah berbelanja di ${shopName}`, 8);
  nl();
  textC("Simpan struk ini sebagai bukti pembelian", 8);

  doc.save(`Struk-${order.no_transaksi}.pdf`);
}

function BarcodeScanModal({
  products,
  onClose,
  onAdd,
}: {
  products: ProductItem[];
  onClose: () => void;
  onAdd: (p: ProductItem) => void;
}) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<ProductItem | null | "not_found">(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleSearch() {
    if (!value.trim()) return;
    const found = products.find(
      (p) => p.barcode === value.trim() || p.kode_produk === value.trim(),
    );
    setResult(found ?? "not_found");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-[28px] bg-white p-7 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-[22px] font-extrabold tracking-[-0.03em]">
            Scan Barcode
          </h3>
          <button
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full border border-[#dde2ec] text-[#6b7280] hover:bg-[#f5f6fa] cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
        <p className="mt-2 text-[14px] text-[#6b7280] font-medium">
          Arahkan scanner ke barcode atau ketik manual, lalu tekan Enter.
        </p>
        <div className="mt-5 flex gap-3">
          <label className="flex flex-1 h-14 items-center gap-3 rounded-full border-2 border-[#7A13F8] px-5">
            <ScanLine size={20} className="text-[#7A13F8]" />
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setResult(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="min-w-0 flex-1 bg-transparent text-[16px] font-semibold outline-none placeholder:text-[#b0b7c3]"
              placeholder="Barcode / kode produk..."
            />
          </label>
          <button
            onClick={handleSearch}
            className="h-14 px-6 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-white text-[15px] font-extrabold cursor-pointer"
          >
            Cari
          </button>
        </div>
        {result === "not_found" && (
          <div className="mt-5 rounded-[18px] bg-[#fff5f5] border border-[#fecaca] p-4 text-[14px] text-[#dc2626] font-semibold">
            Produk dengan barcode "{value}" tidak ditemukan.
          </div>
        )}
        {result && result !== "not_found" && (
          <div className="mt-5 rounded-[22px] border border-[#dde2ec] p-4 flex items-center gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-[16px] bg-[#f0f1ff]">
              <ProductImage
                product={result}
                className="h-14 w-14 rounded-[16px] object-cover"
                iconSize={28}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-extrabold text-[16px] leading-tight">
                {result.nama_produk}
              </p>
              <p className="text-[13px] text-[#6b7280] font-medium mt-1">
                Stok: {result.stok} • {rp(result.harga_jual)}
              </p>
            </div>
            <button
              onClick={() => {
                onAdd(result as ProductItem);
                onClose();
              }}
              className="h-11 px-5 rounded-full bg-[#6100e8] text-white text-[14px] font-extrabold cursor-pointer flex items-center gap-2"
            >
              <Plus size={16} /> Tambah
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function CustomerSearchInput({
  onSelect,
}: {
  onSelect: (c: CustomerSearchResult) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { data: results = [] } = useCustomerSearch(query);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <label className="flex h-14 items-center gap-3 rounded-full border border-[#dde2ec] px-5 text-[#8a91a1] focus-within:border-[#7A13F8] transition-colors">
        <Search size={20} />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          className="min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none placeholder:text-[#8a91a1]"
          placeholder="Cari nama customer / no. HP..."
        />
      </label>
      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-30 mt-2 rounded-[20px] border border-[#dde2ec] bg-white shadow-xl overflow-hidden">
          {results.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                onSelect(c);
                setQuery("");
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 px-4 py-3 hover:bg-[#f1ecff] transition cursor-pointer text-left"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f1ecff] text-[#6100e8]">
                <User size={17} />
              </div>
              <div className="min-w-0">
                <p className="font-extrabold text-[14px] truncate">
                  {c.nama_customer}
                </p>
                <p className="text-[12px] text-[#6b7280] font-medium">
                  {c.no_hp}
                </p>
              </div>
              {c.source !== "admin" && (
                <span className="ml-auto shrink-0 text-[11px] font-extrabold bg-[#f1ecff] text-[#6100e8] px-2.5 py-0.5 rounded-full">
                  Member
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CartRow({
  item,
  onInc,
  onDec,
  onRemove,
}: {
  item: CartItem;
  onInc: () => void;
  onDec: () => void;
  onRemove: () => void;
}) {
  const photoUrl = toPublicAssetUrl(item.foto_url);
  return (
    <div className="flex items-center gap-2.5 py-3 border-b border-[#f0f2f7] last:border-0">
      <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-[#f2f0ff]">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={item.nama_produk}
            className="h-9 w-9 object-cover"
          />
        ) : (
          <Package size={16} className="text-[#7A13F8]" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-extrabold text-[13px] leading-tight truncate">
          {item.nama_produk}
        </p>
        <p className="text-[12px] text-[#6b7280] font-medium whitespace-nowrap">
          {rp(item.harga_jual)}
        </p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <button
            onClick={onDec}
            disabled={item.qty <= 1}
            className="grid h-6 w-6 place-items-center rounded-full border border-[#dde2ec] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f5f6fa]"
          >
            <Minus size={11} />
          </button>
          <span className="w-5 text-center font-extrabold text-[13px]">
            {item.qty}
          </span>
          <button
            onClick={onInc}
            disabled={item.qty >= item.stok}
            className="grid h-6 w-6 place-items-center rounded-full border border-[#dde2ec] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f5f6fa]"
          >
            <Plus size={11} />
          </button>
        </div>
      </div>
      <p className="min-w-[90px] text-right font-extrabold text-[13px] shrink-0 whitespace-nowrap">
        {rp(item.harga_jual * item.qty)}
      </p>
      <button
        onClick={onRemove}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[#ff3347] hover:bg-[#fff5f5] cursor-pointer"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

const ALL_CATEGORIES = [
  "Semua",
  "Makanan",
  "Aksesoris",
  "Vitamin & Obat",
  "Pasir & Kandang",
  "Perawatan",
  "Lainnya",
] as const;

export function PosPage() {
  const { isScrolled, handleScroll } = useScrollHeader();

  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState<string>("Semua");
  const [productPage, setProductPage] = useState(1);
  const [productPageSize, setProductPageSize] = useState("8");

  const { data: allProducts = [] } = useProducts({
    search: search || undefined,
    kategori: kategori !== "Semua" ? (kategori as never) : undefined,
    status: "active",
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [customer, setCustomer] = useState<CustomerSearchResult | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [cashReceived, setCashReceived] = useState(""); // display string formatted
  const [cashReceivedNum, setCashReceivedNum] = useState<number>(0); // numeric value in cents/units
  const [discount, setDiscount] = useState("");
  const [notes, setNotes] = useState("");
  const [showScan, setShowScan] = useState(false);
  const [showPayConfirm, setShowPayConfirm] = useState(false);

  const createOrderMutation = useCreateOrder();
  const totalProductPages = Math.max(
    1,
    Math.ceil(allProducts.length / Number(productPageSize)),
  );
  const safeProductPage = Math.min(productPage, totalProductPages);
  const pagedProducts = useMemo(
    () =>
      allProducts.slice(
        (safeProductPage - 1) * Number(productPageSize),
        safeProductPage * Number(productPageSize),
      ),
    [allProducts, safeProductPage, productPageSize],
  );

  function addToCart(product: ProductItem) {
    if (product.stok <= 0) {
      toast.error("Stok produk habis");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        if (existing.qty >= product.stok) {
          toast.error(`Stok ${product.nama_produk} hanya ${product.stok}`);
          return prev;
        }
        return prev.map((i) =>
          i.productId === product.id ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          kode_produk: product.kode_produk,
          nama_produk: product.nama_produk,
          harga_jual: product.harga_jual,
          foto_url: product.foto_url ?? product.foto_produk,
          qty: 1,
          stok: product.stok,
        },
      ];
    });
  }

  function incQty(productId: string) {
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.qty < i.stok
          ? { ...i, qty: i.qty + 1 }
          : i,
      ),
    );
  }

  function decQty(productId: string) {
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.qty > 1 ? { ...i, qty: i.qty - 1 } : i,
      ),
    );
  }

  function removeItem(productId: string) {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clearCart() {
    setCart([]);
    setCustomer(null);
    setDiscount("");
    setCashReceived("");
    setCashReceivedNum(0);
    setNotes("");
    setPaymentMethod("cash");
  }

  const subtotal = cart.reduce((s, i) => s + i.harga_jual * i.qty, 0);
  const discountAmt = parseInt(discount || "0") || 0;
  const total = Math.max(0, subtotal - discountAmt);
  const cashAmt = cashReceivedNum || parseInt(cashReceived || "0") || 0;
  const cashChange =
    paymentMethod === "cash" ? Math.max(0, cashAmt - total) : 0;

  async function handlePay(saveDraft = false) {
    if (cart.length === 0) {
      toast.error("Keranjang masih kosong");
      return;
    }
    if (paymentMethod === "cash" && cashAmt < total && !saveDraft) {
      toast.error("Uang diterima kurang dari total bayar");
      return;
    }
    try {
      const order = await createOrderMutation.mutateAsync({
        customerId: customer?.id,
        customerName: customer?.nama_customer,
        customerPhone: customer?.no_hp,
        isMember: customer ? customer.source !== "admin" : false,
        items: cart.map((i) => ({ productId: i.productId, qty: i.qty })),
        discount: discountAmt,
        paymentMethod,
        cashReceived: paymentMethod === "cash" ? cashAmt : undefined,
        notes: notes.trim() || undefined,
        status: saveDraft ? "draft" : "completed",
      });
      toast.success(
        saveDraft
          ? "Draft disimpan"
          : `Transaksi ${order.no_transaksi} berhasil!`,
      );
      if (!saveDraft) downloadReceipt(order);
      clearCart();
      setShowPayConfirm(false);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Gagal membuat transaksi",
      );
    }
  }

  const isLoading = createOrderMutation.isPending;
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="flex h-full min-h-0 flex-col text-[#111827]">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${isScrolled ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]" : "border-[#e1e5ee] bg-white shadow-none"}`}
      >
        <div className="min-w-0">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em]">
            Penjualan (POS)
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / Penjualan (POS)
          </p>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 md:w-auto md:justify-end">
          <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-[#dde2ec] bg-white px-4 text-[#8a91a1] shadow-sm sm:min-w-[200px] sm:flex-initial sm:px-5 md:w-[320px]">
            <Search size={18} className="shrink-0" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setProductPage(1);
              }}
              className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#8a91a1]"
              placeholder="Cari produk / barcode..."
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setProductPage(1);
                }}
                className="shrink-0 text-[#8a91a1] hover:text-[#111827] cursor-pointer"
              >
                <X size={15} />
              </button>
            )}
          </label>
          <button
            type="button"
            onClick={() => setShowScan(true)}
            className="flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full border border-[#dde2ec] bg-white px-5 text-[14px] font-extrabold text-[#111827] shadow-sm hover:bg-[#f5f6fa] cursor-pointer sm:w-auto"
          >
            <ScanLine size={17} /> Scan Barcode
          </button>
        </div>
      </header>

      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-5 py-6 lg:px-6 2xl:px-8"
      >
        <div className="admin-page-inner grid min-h-0 min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,38%)] 2xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="space-y-5">
            {/* Customer */}
            <section className="rounded-[24px] border border-[#e1e5ee] bg-white p-6 shadow-[0_8px_24px_rgba(18,24,48,0.04)]">
              <h3 className="text-[17px] font-extrabold tracking-[-0.02em]">
                Pilih Customer{" "}
                <span className="font-medium text-[#6b7280]">(Opsional)</span>
              </h3>
              <div className="mt-4">
                {!customer ? (
                  <CustomerSearchInput onSelect={setCustomer} />
                ) : (
                  <div className="flex h-14 items-center gap-4 rounded-full border border-[#dde2ec] bg-[#f9f7ff] px-5">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f1ecff] text-[#6100e8]">
                      <User size={19} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-extrabold leading-tight">
                        {customer.nama_customer}
                        {customer.source !== "admin" && (
                          <span className="ml-2 text-[11px] font-extrabold bg-[#f1ecff] text-[#6100e8] px-2 py-0.5 rounded-full">
                            Member
                          </span>
                        )}
                      </p>
                      <p className="text-[12px] font-medium text-[#6b7280]">
                        {customer.no_hp}
                      </p>
                    </div>
                    <button
                      onClick={() => setCustomer(null)}
                      className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f0e8ff] text-[#6b7280] cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Products */}
            <section className="rounded-[24px] border border-[#e1e5ee] bg-white p-6 shadow-[0_8px_24px_rgba(18,24,48,0.04)]">
              <h3 className="text-[17px] font-extrabold tracking-[-0.02em]">
                Tambah Produk
              </h3>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                <div className="flex gap-2 rounded-[16px] bg-[#eef1f6] p-1.5">
                  {ALL_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setKategori(cat);
                        setProductPage(1);
                      }}
                      className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${kategori === cat ? "bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-white shadow-md" : "text-[#6b7280] hover:text-[#111827]"}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              {allProducts.length === 0 ? (
                <div className="mt-8 flex flex-col items-center gap-3 py-8 text-[#b0b7c3]">
                  <Box size={44} strokeWidth={1.2} />
                  <p className="text-[14px] font-semibold">
                    Produk tidak ditemukan
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {pagedProducts.map((product) => {
                    const inCart = cart.find((i) => i.productId === product.id);
                    const isOut = product.stok <= 0;
                    return (
                      <article
                        key={product.id}
                        className={`relative rounded-[18px] border bg-white p-4 shadow-sm transition-all ${isOut ? "border-[#f0f2f7] opacity-60" : "border-[#dde2ec] hover:border-[#c4b5fd] hover:shadow-md"}`}
                      >
                        {inCart && (
                          <span className="absolute top-3 right-3 grid h-5 min-w-[20px] place-items-center rounded-full bg-[#6100e8] px-1.5 text-[10px] font-extrabold text-white">
                            {inCart.qty}
                          </span>
                        )}
                        <div className="grid aspect-square place-items-center rounded-[14px] bg-[#f0f1ff] overflow-hidden">
                          <ProductImage
                            product={product}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <p className="mt-2.5 text-[12px] font-semibold text-[#6b7280]">
                          {product.kategori}
                        </p>
                        <h4 className="mt-1 min-h-[36px] text-[14px] font-extrabold leading-tight line-clamp-2">
                          {product.nama_produk}
                        </h4>
                        <p
                          className={`mt-1.5 text-[11px] font-semibold ${isOut ? "text-[#ef4444]" : product.stok <= product.stok_minimum ? "text-[#f59e0b]" : "text-[#6b7280]"}`}
                        >
                          {isOut ? "Stok Habis" : `Stok: ${product.stok}`}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <p className="text-[15px] font-extrabold text-[#6100e8]">
                            {rp(product.harga_jual)}
                          </p>
                          <button
                            onClick={() => addToCart(product)}
                            disabled={isOut}
                            className="grid h-8 w-8 place-items-center rounded-full bg-[#6100e8] text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#7A13F8] transition-colors"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
              {allProducts.length > 0 && (
                <TablePagination
                  page={safeProductPage}
                  totalPages={totalProductPages}
                  pageSize={productPageSize}
                  totalItems={allProducts.length}
                  pageSizeOptions={["4", "8", "12", "16"]}
                  onPageChange={setProductPage}
                  onPageSizeChange={(value) => {
                    setProductPageSize(value);
                    setProductPage(1);
                  }}
                />
              )}
            </section>
          </div>

          {/* Keranjang */}
          <aside className="rounded-[24px] border border-[#e1e5ee] bg-white p-6 shadow-[0_8px_24px_rgba(18,24,48,0.04)] lg:sticky lg:top-6 lg:self-start">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart size={20} className="text-[#7A13F8]" />
                <h3 className="text-[19px] font-extrabold tracking-[-0.03em]">
                  Keranjang
                </h3>
                {totalQty > 0 && (
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-[#6100e8] text-[11px] font-extrabold text-white">
                    {totalQty}
                  </span>
                )}
              </div>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-[12px] font-extrabold text-[#ff3347] cursor-pointer hover:underline"
                >
                  Hapus Semua
                </button>
              )}
            </div>
            <div className="mt-4 max-h-[280px] overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8 text-[#b0b7c3]">
                  <ShoppingCart size={36} strokeWidth={1.2} />
                  <p className="text-[13px] font-semibold">Keranjang kosong</p>
                </div>
              ) : (
                cart.map((item) => (
                  <CartRow
                    key={item.productId}
                    item={item}
                    onInc={() => incQty(item.productId)}
                    onDec={() => decQty(item.productId)}
                    onRemove={() => removeItem(item.productId)}
                  />
                ))
              )}
            </div>
            <div className="mt-4">
              <label className="text-[13px] font-extrabold">
                Catatan{" "}
                <span className="font-medium text-[#6b7280]">(Opsional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-2 h-18 w-full resize-none rounded-[16px] border border-[#dde2ec] p-3 text-[13px] font-medium outline-none placeholder:text-[#b0b7c3] focus:border-[#7A13F8]"
                placeholder="Catatan transaksi..."
                rows={2}
              />
            </div>
            <div className="mt-4 space-y-2.5 text-[14px]">
              <div className="flex justify-between">
                <span className="font-medium text-[#6b7280]">
                  Subtotal ({totalQty} item)
                </span>
                <strong>{rp(subtotal)}</strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#6b7280] shrink-0">
                  Diskon
                </span>
                <div className="flex items-center gap-1.5 rounded-full border border-[#dde2ec] px-3 py-1.5 focus-within:border-[#7A13F8]">
                  <span className="text-[12px] text-[#6b7280]">Rp</span>
                  <input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-[90px] bg-transparent text-right text-[13px] font-semibold outline-none"
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="flex justify-between border-t border-[#e1e5ee] pt-3">
                <strong className="text-[16px]">Total Bayar</strong>
                <strong className="text-[20px] text-[#6100e8]">
                  {rp(total)}
                </strong>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-[14px] font-extrabold">Metode Pembayaran</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {(["cash", "non_cash"] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setPaymentMethod(m)}
                    className={`h-10 rounded-full border text-[13px] font-extrabold cursor-pointer transition-all ${paymentMethod === m ? "border-[#7A13F8] bg-[#f1ecff] text-[#6100e8]" : "border-[#dde2ec] text-[#6b7280] hover:border-[#c4b5fd]"}`}
                  >
                    {m === "cash" ? "Tunai" : "Non-Tunai"}
                  </button>
                ))}
              </div>
            </div>
            {paymentMethod === "cash" && (
              <div className="mt-4 space-y-2.5">
                <div>
                  <label className="text-[12px] font-extrabold">
                    Uang Diterima
                  </label>
                  <div className="mt-1.5 flex items-center gap-2 rounded-full border border-[#dde2ec] px-4 py-2 focus-within:border-[#7A13F8]">
                    <span className="text-[12px] font-semibold text-[#6b7280]">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cashReceived}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, "");
                        const num = raw ? parseInt(raw, 10) : 0;
                        setCashReceivedNum(num);
                        setCashReceived(raw ? num.toLocaleString("id-ID") : "");
                      }}
                      className="min-w-0 flex-1 bg-transparent text-right text-[15px] font-extrabold outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="flex justify-between rounded-[14px] bg-[#f0fdf4] px-4 py-2.5">
                  <span className="font-semibold text-[#15803d] text-[13px]">
                    Kembalian
                  </span>
                  <strong className="text-[16px] text-[#15803d]">
                    {rp(cashChange)}
                  </strong>
                </div>
              </div>
            )}
            <div className="mt-5">
              <button
                onClick={() => {
                  if (cart.length === 0) return;
                  if (paymentMethod === "cash" && cashAmt === 0) return;
                  setShowPayConfirm(true);
                }}
                disabled={
                  isLoading ||
                  cart.length === 0 ||
                  (paymentMethod === "cash" && cashAmt === 0)
                }
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-[15px] font-extrabold text-white shadow-[0_8px_20px_rgba(97,0,232,0.25)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check size={17} /> Bayar &amp; Cetak
              </button>
            </div>
          </aside>
        </div>
      </div>

      {showScan && (
        <BarcodeScanModal
          products={allProducts}
          onClose={() => setShowScan(false)}
          onAdd={addToCart}
        />
      )}

      {showPayConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-[28px] bg-white p-7 shadow-2xl">
            <h3 className="text-[20px] font-extrabold tracking-[-0.03em]">
              Konfirmasi Pembayaran
            </h3>
            <div className="mt-5 space-y-3 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#6b7280] font-medium">Total Bayar</span>
                <strong className="text-[17px] text-[#6100e8]">
                  {rp(total)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6b7280] font-medium">Metode</span>
                <strong>
                  {paymentMethod === "cash" ? "Tunai" : "Non-Tunai"}
                </strong>
              </div>
              {paymentMethod === "cash" && (
                <>
                  <div className="flex justify-between">
                    <span className="text-[#6b7280] font-medium">
                      Uang Diterima
                    </span>
                    <strong>{rp(cashAmt)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6b7280] font-medium">
                      Kembalian
                    </span>
                    <strong className="text-[#15803d]">{rp(cashChange)}</strong>
                  </div>
                </>
              )}
              {customer && (
                <div className="flex justify-between">
                  <span className="text-[#6b7280] font-medium">Customer</span>
                  <strong>
                    {customer.nama_customer}
                    {customer.source !== "admin" ? " ★" : ""}
                  </strong>
                </div>
              )}
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowPayConfirm(false)}
                className="flex h-11 flex-1 items-center justify-center rounded-full border border-[#dde2ec] text-[13px] font-extrabold text-[#6b7280] cursor-pointer hover:bg-[#f5f6fa]"
              >
                Batal
              </button>
              <button
                onClick={() => handlePay(false)}
                disabled={isLoading}
                className="flex h-11 flex-[2] items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#7A13F8,#6100E8)] text-[14px] font-extrabold text-white shadow-[0_8px_20px_rgba(97,0,232,0.25)] cursor-pointer disabled:opacity-60"
              >
                {isLoading ? (
                  "Memproses..."
                ) : (
                  <>
                    <Check size={16} /> Bayar &amp; Cetak{" "}
                    <ChevronRight size={14} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
