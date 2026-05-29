import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Language = "id" | "en";

export const languageOptions: Array<{ value: Language; label: string }> = [
  { value: "id", label: "Bahasa Indonesia" },
  { value: "en", label: "English" },
];

export const translations = {
  id: {
    "brand.adminPanel": "ADMIN PANEL",
    "hero.title": "Kelola Pet Shop dengan Mudah",
    "hero.subtitle":
      "Pantau penjualan, kelola produk, layanan, dan pelanggan dalam satu dashboard.",
    "hero.dashboard.title": "Dashboard",
    "hero.dashboard.subtitle": "Pantau semua aktivitas bisnis",
    "hero.management.title": "Manajemen",
    "hero.management.subtitle": "Kelola produk, pesanan dan layanan",
    "hero.customers.title": "Pelanggan",
    "hero.customers.subtitle": "Kelola data pelanggan dan transaksi",
    "login.language": "Bahasa Indonesia",
    "login.welcome": "Selamat Datang! 👋",
    "login.subtitle": "Masuk untuk melanjutkan ke PawCare Admin",
    "login.email": "Email",
    "login.emailPlaceholder": "Masukkan email Anda",
    "login.password": "Password",
    "login.passwordPlaceholder": "Masukkan password Anda",
    "login.remember": "Ingat saya",
    "login.forgot": "Lupa password?",
    "login.submit": "Masuk",
    "login.loading": "Loading...",
    "login.divider": "atau masuk dengan",
    "login.google": "Masuk dengan Google",
    "login.noAccount": "Belum punya akun admin?",
    "login.contactAdmin": "Hubungi super admin",
    "nav.dashboard": "Dashboard",
    "nav.bookings": "Booking Grooming",
    "nav.groomings": "Grooming (Layanan)",
    "nav.groomers": "Data Groomer",
    "nav.customers": "Hewan & Customer",
    "nav.products": "Produk",
    "nav.suppliers": "Supplier",
    "nav.purchases": "Pembelian",
    "nav.inventory": "Stok",
    "nav.orders": "Penjualan (POS)",
    "nav.pesanan": "Pesanan",
    "nav.memberships": "Paket & Membership",
    "nav.finance": "Keuangan",
    "nav.promotions": "Promo & Diskon",
    "nav.reminders": "Pengingat",
    "nav.notifications": "Notifikasi",
    "nav.reports": "Laporan",
    "nav.settings": "Pengaturan",
    "page.ready": "Halaman ini siap diisi fitur detail sesuai mockup.",
  },
  en: {
    "brand.adminPanel": "ADMIN PANEL",
    "hero.title": "Manage Your Pet Shop With Ease",
    "hero.subtitle":
      "Track sales, manage products, services, and customers from one dashboard.",
    "hero.dashboard.title": "Dashboard",
    "hero.dashboard.subtitle": "Monitor all business activity",
    "hero.management.title": "Management",
    "hero.management.subtitle": "Manage products, orders, and services",
    "hero.customers.title": "Customers",
    "hero.customers.subtitle": "Manage customer data and transactions",
    "login.language": "English",
    "login.welcome": "Welcome! 👋",
    "login.subtitle": "Sign in to continue to PawCare Admin",
    "login.email": "Email",
    "login.emailPlaceholder": "Enter your email",
    "login.password": "Password",
    "login.passwordPlaceholder": "Enter your password",
    "login.remember": "Remember me",
    "login.forgot": "Forgot password?",
    "login.submit": "Sign In",
    "login.loading": "Loading...",
    "login.divider": "or sign in with",
    "login.google": "Sign in with Google",
    "login.noAccount": "Don't have an admin account?",
    "login.contactAdmin": "Contact super admin",
    "nav.dashboard": "Dashboard",
    "nav.bookings": "Grooming Bookings",
    "nav.groomings": "Grooming Data",
    "nav.groomers": "Groomers",
    "nav.customers": "Pets & Customers",
    "nav.products": "Products",
    "nav.suppliers": "Suppliers",
    "nav.purchases": "Purchases",
    "nav.inventory": "Stock",
    "nav.orders": "Sales / POS",
    "nav.pesanan": "Orders",
    "nav.memberships": "Packages & Membership",
    "nav.finance": "Finance",
    "nav.promotions": "Promos & Discounts",
    "nav.reminders": "Reminders",
    "nav.notifications": "Notifications",
    "nav.reports": "Reports",
    "nav.settings": "Settings",
    "page.ready": "This page is ready for feature details based on the mockup.",
  },
} as const;

export type TranslationKey = keyof typeof translations.id;

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: "id",
      setLanguage: (language) => set({ language }),
    }),
    { name: "pawcare-language" },
  ),
);

export function useI18n() {
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);

  return {
    language,
    setLanguage,
    t: (key: TranslationKey) => translations[language][key],
  };
}
