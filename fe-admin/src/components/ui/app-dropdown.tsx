import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  meta?: string;
}

interface AppDropdownProps<T extends string = string> {
  value: T | "";
  options: DropdownOption<T>[];
  placeholder?: string;
  disabled?: boolean;
  placement?: "top" | "bottom";
  portal?: boolean;
  onChange: (value: T) => void;
}

export function AppDropdown<T extends string = string>({
  value,
  options,
  placeholder = "Pilih data",
  disabled,
  placement = "bottom",
  portal = false,
  onChange,
}: AppDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [floatingStyle, setFloatingStyle] = useState<CSSProperties>();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  useEffect(() => {
    if (!isOpen || !portal) return;

    const updatePosition = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;

      const gap = 8;
      const estimatedHeight = Math.min(
        228,
        Math.max(54, options.length * 44 + 12),
      );
      const bottomTop = rect.bottom + gap;
      const topTop = rect.top - estimatedHeight - gap;
      const hasBottomSpace =
        bottomTop + estimatedHeight <= window.innerHeight - gap;
      const hasTopSpace = topTop >= gap;
      const shouldOpenTop =
        placement === "top"
          ? hasTopSpace || !hasBottomSpace
          : !hasBottomSpace && hasTopSpace;
      const top = shouldOpenTop
        ? Math.max(gap, topTop)
        : Math.min(bottomTop, window.innerHeight - estimatedHeight - gap);

      setFloatingStyle({
        left: rect.left,
        position: "fixed",
        top,
        width: rect.width,
        zIndex: 9999,
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, options.length, placement, portal]);

  useEffect(() => {
    if (!isOpen || !portal) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        rootRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen, portal]);

  const dropdownMenu = isOpen && !disabled && (
    <div
      ref={menuRef}
      style={portal ? floatingStyle : undefined}
      className={`${portal ? "" : `absolute left-0 right-0 z-[70] ${placement === "top" ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+8px)]"}`} max-h-[228px] overflow-y-auto rounded-[14px] border border-[#e1e5ee] bg-white p-1.5 shadow-[0_14px_34px_rgba(18,24,48,0.14)]`}
    >
      {options.length === 0 ? (
        <p className="px-3 py-2.5 text-[12px] font-bold text-[#8a91a1]">
          Data belum tersedia
        </p>
      ) : (
        options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              className={`flex min-h-[42px] w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left transition ${active ? "bg-[#f1ecff]" : "hover:bg-[#f7f8fb]"}`}
            >
              <span
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${active ? "border-[#6100e8] bg-[#6100e8] text-white" : "border-[#d9deea] bg-white text-transparent"}`}
              >
                <Check size={10} strokeWidth={3} />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-[12px] font-extrabold ${active ? "text-[#6100e8]" : "text-[#111827]"}`}
                >
                  {option.label}
                </span>
                {option.description && (
                  <span className="mt-0.5 block truncate text-[10px] font-semibold text-[#6b7280]">
                    {option.description}
                  </span>
                )}
              </span>
              {option.meta && (
                <span className="shrink-0 text-[10px] font-extrabold text-[#6b7280]">
                  {option.meta}
                </span>
              )}
            </button>
          );
        })
      )}
    </div>
  );

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (portal) return;
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((current) => !current)}
        className="flex h-11 w-full items-center justify-between gap-3 rounded-full border border-[#dde2ec] bg-white px-4 text-left text-[13px] font-semibold text-[#111827] outline-none transition hover:border-[#c9d1df] focus:border-[#6a2cff] disabled:cursor-not-allowed disabled:bg-[#f7f8fb] disabled:text-[#9aa3b5]"
      >
        <span className="min-w-0 flex-1 truncate">
          {selectedOption?.label ?? placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-[#6b7280] transition ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {portal && dropdownMenu
        ? createPortal(dropdownMenu, document.body)
        : dropdownMenu}
    </div>
  );
}
