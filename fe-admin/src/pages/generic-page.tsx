import { useI18n, type TranslationKey } from "../lib/i18n";
import { useScrollHeader } from "../hooks/use-scroll-header";

export function GenericPage({ titleKey }: { titleKey: TranslationKey }) {
  const { t } = useI18n();
  const { isScrolled, handleScroll } = useScrollHeader();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header
        className={`flex h-auto min-h-[84px] shrink-0 flex-col justify-center gap-3 border-b px-5 py-3 transition-all duration-300 ease-out md:flex-row md:items-center md:justify-between lg:px-6 2xl:px-8 ${
          isScrolled
            ? "border-[#d7cfff] bg-[linear-gradient(135deg,#ffffff_0%,#fbf9ff_52%,#f2edff_100%)] shadow-[0_14px_34px_rgba(91,46,255,0.10)]"
            : "border-[#e1e5ee] bg-white shadow-none"
        }`}
      >
        <div className="min-w-0">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-[-0.04em] text-[#111827]">
            {t(titleKey)}
          </h2>
          <p className="mt-1 text-[12px] font-semibold text-[#6b7280]">
            <span className="text-[#5b2eff]">Dashboard</span> / {t(titleKey)}
          </p>
        </div>
      </header>
      <div
        onScroll={handleScroll}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-5 lg:p-8"
      >
        <div className="admin-page-inner">
          <div className="rounded-[24px] border border-[#e1e5ee] bg-white p-6 text-[#6b7280] shadow-[0_16px_40px_rgba(18,24,48,0.04)]">
            {t("page.ready")}
          </div>
        </div>
      </div>
    </div>
  );
}
