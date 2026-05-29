import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Building2,
  CheckCircle2,
  MapPin,
  Save,
  Store,
  Truck,
} from "lucide-react";
import {
  AppDropdown,
  type DropdownOption,
} from "../components/ui/app-dropdown";
import {
  useBusinessSettings,
  useGeneralSettings,
  useUpdateBusinessSettings,
  useUpdateGeneralSettings,
} from "../hooks/use-settings";
import type {
  BusinessSettings,
  DeliveryCalculationMode,
  GeneralSettings,
} from "../services/settings-service";

const modeOptions: DropdownOption<DeliveryCalculationMode>[] = [
  {
    value: "flat_over_radius",
    label: "Biaya tetap di luar radius gratis",
    description: "Contoh: di atas 5 km selalu kena Rp 10.000.",
  },
  {
    value: "per_km_over_radius",
    label: "Biaya per km setelah radius gratis",
    description: "Contoh: setelah 5 km, hitung Rp/km.",
  },
];

function currency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function normalizeNumberInput(value: string) {
  return Number(value.replace(/[^\d.]/g, "")) || 0;
}

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-[13px] font-extrabold text-[#111827]">
      {label} {required && <span className="text-red-500">*</span>}
      <div className="mt-2">{children}</div>
    </label>
  );
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-11 w-full rounded-[14px] border border-[#dde2ec] bg-white px-4 text-[13px] font-semibold outline-none transition focus:border-[#6a2cff] ${props.className ?? ""}`}
    />
  );
}

function NumberInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      type="text"
      inputMode="decimal"
      className={`h-11 w-full rounded-[14px] border border-[#dde2ec] bg-white px-4 text-[13px] font-semibold outline-none transition focus:border-[#6a2cff] ${props.className ?? ""}`}
    />
  );
}

function ToggleCard({
  checked,
  onChange,
  title,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-[18px] border border-[#e1e5ee] bg-[#fafbff] px-4 py-4 text-left"
    >
      <span>
        <span className="block text-[14px] font-extrabold text-[#111827]">
          {title}
        </span>
        <span className="mt-1 block text-[12px] font-semibold text-[#6b7280]">
          {description}
        </span>
      </span>
      <span
        className={`relative h-7 w-12 rounded-full transition ${checked ? "bg-[#6100e8]" : "bg-[#d6dbe7]"}`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-6" : "left-1"}`}
        />
      </span>
    </button>
  );
}

export function GeneralSettingsPanel() {
  const query = useGeneralSettings();
  const update = useUpdateGeneralSettings();
  const [form, setForm] = useState<GeneralSettings>({
    storeName: "",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    city: "",
    province: "",
    postalCode: "",
    latitude: null,
    longitude: null,
    openingHours: "",
    logoUrl: "",
  });

  useEffect(() => {
    if (query.data) setForm(query.data);
  }, [query.data]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await update.mutateAsync(form);
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"
    >
      <section className="rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[16px] bg-[#f1ecff] text-[#6100e8]">
            <Store size={24} />
          </div>
          <div>
            <h3 className="text-[18px] font-extrabold tracking-[-0.03em]">
              Master Toko
            </h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Data ini jadi identitas utama toko dan dipakai APK untuk alamat
              titik antar jemput.
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Field label="Nama Toko" required>
            <TextInput
              value={form.storeName}
              onChange={(e) =>
                setForm((v) => ({ ...v, storeName: e.target.value }))
              }
              placeholder="PawCare Petshop & Grooming"
              required
            />
          </Field>
          <Field label="Email Toko">
            <TextInput
              value={form.email}
              onChange={(e) =>
                setForm((v) => ({ ...v, email: e.target.value }))
              }
              placeholder="admin@pawcare.id"
            />
          </Field>
          <Field label="No. Telepon">
            <TextInput
              value={form.phone}
              onChange={(e) =>
                setForm((v) => ({ ...v, phone: e.target.value }))
              }
              placeholder="021-xxxx"
            />
          </Field>
          <Field label="No. WhatsApp">
            <TextInput
              value={form.whatsapp}
              onChange={(e) =>
                setForm((v) => ({ ...v, whatsapp: e.target.value }))
              }
              placeholder="0812xxxx"
            />
          </Field>
          <Field label="Kota">
            <TextInput
              value={form.city}
              onChange={(e) => setForm((v) => ({ ...v, city: e.target.value }))}
              placeholder="Bandung"
            />
          </Field>
          <Field label="Provinsi">
            <TextInput
              value={form.province}
              onChange={(e) =>
                setForm((v) => ({ ...v, province: e.target.value }))
              }
              placeholder="Jawa Barat"
            />
          </Field>
          <Field label="Kode Pos">
            <TextInput
              value={form.postalCode}
              onChange={(e) =>
                setForm((v) => ({ ...v, postalCode: e.target.value }))
              }
              placeholder="40111"
            />
          </Field>
          <Field label="Jam Operasional">
            <TextInput
              value={form.openingHours}
              onChange={(e) =>
                setForm((v) => ({ ...v, openingHours: e.target.value }))
              }
              placeholder="Senin-Minggu, 08.00-20.00"
            />
          </Field>
          <Field label="Latitude">
            <NumberInput
              value={form.latitude ?? ""}
              onChange={(e) =>
                setForm((v) => ({
                  ...v,
                  latitude: e.target.value ? Number(e.target.value) : null,
                }))
              }
              placeholder="-6.200000"
            />
          </Field>
          <Field label="Longitude">
            <NumberInput
              value={form.longitude ?? ""}
              onChange={(e) =>
                setForm((v) => ({
                  ...v,
                  longitude: e.target.value ? Number(e.target.value) : null,
                }))
              }
              placeholder="106.816666"
            />
          </Field>
          <label className="block text-[13px] font-extrabold text-[#111827] md:col-span-2">
            Alamat Lengkap
            <textarea
              value={form.address}
              onChange={(e) =>
                setForm((v) => ({ ...v, address: e.target.value }))
              }
              className="mt-2 min-h-24 w-full resize-none rounded-[18px] border border-[#dde2ec] px-4 py-3 text-[13px] font-semibold outline-none focus:border-[#6a2cff]"
              placeholder="Alamat lengkap toko"
            />
          </label>
        </div>
        <div className="mt-6 flex justify-end">
          <button
            disabled={update.isPending || query.isLoading}
            className="flex h-11 items-center gap-2 rounded-[12px] bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-6 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] disabled:opacity-60"
          >
            <Save size={16} />{" "}
            {update.isPending ? "Menyimpan..." : "Simpan Master Toko"}
          </button>
        </div>
      </section>
      <aside className="rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
        <div className="grid h-16 w-16 place-items-center rounded-[20px] bg-[#f1ecff] text-[#6100e8]">
          <MapPin size={30} />
        </div>
        <h3 className="mt-5 text-[17px] font-extrabold">Dipakai untuk APK</h3>
        <p className="mt-2 text-[13px] font-semibold leading-6 text-[#6b7280]">
          Simpan titik koordinat toko agar mobile app bisa menghitung estimasi
          jarak customer ke PawCare. Untuk fase berikutnya, APK bisa kirim
          koordinat alamat user lalu backend hitung ongkir berdasarkan
          pengaturan bisnis.
        </p>
        {/* <div className="mt-5 rounded-[18px] bg-[#faf8ff] p-4 text-[12px] font-bold text-[#4f5875]">
          Endpoint publik APK:{" "}
          <span className="text-[#6100e8]">GET /api/v1/settings/mobile</span>
        </div> */}
      </aside>
    </form>
  );
}

export function BusinessSettingsPanel() {
  const query = useBusinessSettings();
  const update = useUpdateBusinessSettings();
  const [distancePreview, setDistancePreview] = useState("6");
  const [form, setForm] = useState<BusinessSettings>({
    enablePickupDelivery: true,
    freeDeliveryRadiusKm: 5,
    deliveryCalculationMode: "flat_over_radius",
    flatDeliveryFee: 0,
    deliveryFeePerKm: 0,
    minimumDeliveryFee: 0,
  });

  useEffect(() => {
    if (query.data) setForm(query.data);
  }, [query.data]);

  const preview = useMemo(() => {
    const distanceKm = normalizeNumberInput(distancePreview);
    const freeRadius = Math.max(0, form.freeDeliveryRadiusKm || 0);
    const chargeableDistanceKm = Math.max(0, distanceKm - freeRadius);
    const isFree = !form.enablePickupDelivery || chargeableDistanceKm <= 0;
    const fee = isFree
      ? 0
      : form.deliveryCalculationMode === "per_km_over_radius"
        ? Math.max(
          Math.ceil(chargeableDistanceKm * form.deliveryFeePerKm),
          form.minimumDeliveryFee || 0,
        )
        : form.flatDeliveryFee || 0;
    return { distanceKm, freeRadius, chargeableDistanceKm, isFree, fee };
  }, [distancePreview, form]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await update.mutateAsync(form);
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]"
    >
      <section className="rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[16px] bg-[#f1ecff] text-[#6100e8]">
            <Truck size={24} />
          </div>
          <div>
            <h3 className="text-[18px] font-extrabold tracking-[-0.03em]">
              Aturan Antar Jemput
            </h3>
            <p className="mt-1 text-[13px] font-semibold text-[#6b7280]">
              Atur radius gratis dan biaya ongkir saat alamat customer lebih
              jauh dari toko.
            </p>
          </div>
        </div>
        <div className="mt-6 space-y-4">
          <ToggleCard
            checked={form.enablePickupDelivery}
            onChange={(enablePickupDelivery) =>
              setForm((v) => ({ ...v, enablePickupDelivery }))
            }
            title="Aktifkan layanan antar jemput"
            description="Jika nonaktif, APK tetap bisa membaca setting tapi ongkir dianggap gratis/tidak tersedia."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Radius Gratis (km)" required>
              <NumberInput
                value={form.freeDeliveryRadiusKm}
                onChange={(e) =>
                  setForm((v) => ({
                    ...v,
                    freeDeliveryRadiusKm: normalizeNumberInput(e.target.value),
                  }))
                }
                placeholder="5"
              />
            </Field>
            <Field label="Metode Hitung Ongkir" required>
              <AppDropdown
                value={form.deliveryCalculationMode}
                options={modeOptions}
                onChange={(deliveryCalculationMode) =>
                  setForm((v) => ({ ...v, deliveryCalculationMode }))
                }
              />
            </Field>
            {form.deliveryCalculationMode === "flat_over_radius" ? (
              <Field label="Biaya Tetap di Luar Radius">
                <NumberInput
                  value={form.flatDeliveryFee ? form.flatDeliveryFee.toLocaleString('id-ID') : ''}
                  onChange={(e) =>
                    setForm((v) => ({
                      ...v,
                      flatDeliveryFee: normalizeNumberInput(e.target.value),
                    }))
                  }
                  placeholder="10000"
                />
              </Field>
            ) : (
              <>
                <Field label="Biaya per Km">
                  <NumberInput
                    value={form.deliveryFeePerKm ? form.deliveryFeePerKm.toLocaleString('id-ID') : ''}
                    onChange={(e) =>
                      setForm((v) => ({
                        ...v,
                        deliveryFeePerKm: normalizeNumberInput(e.target.value),
                      }))
                    }
                    placeholder="3000"
                  />
                </Field>
                <Field label="Minimum Ongkir">
                  <NumberInput
                    value={form.minimumDeliveryFee ? form.minimumDeliveryFee.toLocaleString('id-ID') : ''}
                    onChange={(e) =>
                      setForm((v) => ({
                        ...v,
                        minimumDeliveryFee: normalizeNumberInput(
                          e.target.value,
                        ),
                      }))
                    }
                    placeholder="10000"
                  />
                </Field>
              </>
            )}
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button
            disabled={update.isPending || query.isLoading}
            className="flex h-11 items-center gap-2 rounded-[12px] bg-[linear-gradient(135deg,#7A13F8,#6100E8)] px-6 text-[13px] font-extrabold text-white shadow-[0_14px_24px_rgba(97,0,232,0.22)] disabled:opacity-60"
          >
            <Save size={16} />{" "}
            {update.isPending ? "Menyimpan..." : "Simpan Pengaturan Bisnis"}
          </button>
        </div>
      </section>
      <aside className="rounded-[22px] border border-[#e1e5ee] bg-white p-5 shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-[16px] bg-[#e8fff0] text-[#20b455]">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <h3 className="text-[17px] font-extrabold">Simulasi Ongkir</h3>
            <p className="text-[12px] font-semibold text-[#6b7280]">
              Cek contoh jarak customer dari toko.
            </p>
          </div>
        </div>
        <div className="mt-5">
          <Field label="Contoh Jarak Customer (km)">
            <NumberInput
              value={distancePreview}
              onChange={(e) => setDistancePreview(e.target.value)}
              placeholder="6"
            />
          </Field>
        </div>
        <div className="mt-5 rounded-[22px] bg-[linear-gradient(135deg,#faf8ff,#f1ecff)] p-5">
          <p className="text-[12px] font-bold text-[#6b7280]">Hasil Simulasi</p>
          <p
            className={`mt-2 text-[28px] font-extrabold tracking-[-0.05em] ${preview.isFree ? "text-[#20b455]" : "text-[#6100e8]"}`}
          >
            {preview.isFree ? "Gratis" : currency(preview.fee)}
          </p>
          <div className="mt-4 space-y-2 text-[12px] font-bold text-[#4f5875]">
            <p>Radius gratis: {preview.freeRadius} km</p>
            <p>
              Jarak terkena biaya: {preview.chargeableDistanceKm.toFixed(1)} km
            </p>
            <p>
              Mode:{" "}
              {form.deliveryCalculationMode === "flat_over_radius"
                ? "Biaya tetap"
                : "Per km"}
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}

export function SettingsComingSoonPanel({ title }: { title: string }) {
  return (
    <section className="rounded-[22px] border border-[#e1e5ee] bg-white p-8 text-center shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-[20px] bg-[#f1ecff] text-[#6100e8]">
        <Building2 size={30} />
      </div>
      <h3 className="mt-4 text-[18px] font-extrabold">{title}</h3>
      <p className="mt-2 text-[13px] font-semibold text-[#6b7280]">
        Panel ini disiapkan untuk fase berikutnya. Untuk sekarang, yang aktif
        dulu adalah Pengguna, Umum, dan Bisnis.
      </p>
    </section>
  );
}
