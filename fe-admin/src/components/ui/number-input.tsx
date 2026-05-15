import {
  useState,
  type ChangeEvent,
  type FocusEvent,
  type InputHTMLAttributes,
} from "react";

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange" | "inputMode"
>;

interface NumberInputProps extends NativeInputProps {
  value: number | "" | null | undefined;
  onChange: (value: number) => void;
  allowDecimal?: boolean;
  formatThousands?: boolean;
}

function cleanNumber(rawValue: string, allowDecimal: boolean) {
  const cleaned = rawValue.replace(allowDecimal ? /[^0-9.]/g : /[^0-9]/g, "");
  if (!allowDecimal) return cleaned;

  const [first, ...rest] = cleaned.split(".");
  return `${first}${rest.length ? `.${rest.join("")}` : ""}`;
}

function formatNumber(
  value: number | "" | null | undefined,
  allowDecimal: boolean,
  formatThousands: boolean,
) {
  if (
    value === "" ||
    value === null ||
    value === undefined ||
    Number.isNaN(value)
  )
    return "";
  if (!formatThousands) return String(value);

  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: allowDecimal ? 2 : 0,
  }).format(value);
}

export function NumberInput({
  value,
  onChange,
  allowDecimal = false,
  formatThousands = false,
  className = "",
  onBlur,
  onFocus,
  ...props
}: NumberInputProps) {
  const formattedValue = formatNumber(value, allowDecimal, formatThousands);
  const [draftValue, setDraftValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const displayValue = isFocused ? draftValue : formattedValue;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const cleaned = cleanNumber(event.target.value, allowDecimal);
    setDraftValue(cleaned);

    // Keep transient decimal states (example: "4.") editable before emitting a number.
    if (allowDecimal && (cleaned.endsWith(".") || cleaned === ".")) return;
    onChange(cleaned ? Number(cleaned) : 0);
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>) {
    setIsFocused(true);
    setDraftValue(
      value === "" || value === null || value === undefined
        ? ""
        : String(value),
    );
    onFocus?.(event);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    setIsFocused(false);
    onBlur?.(event);
  }

  return (
    <input
      {...props}
      type="text"
      inputMode={allowDecimal ? "decimal" : "numeric"}
      value={displayValue}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={`appearance-none ${className}`}
    />
  );
}
