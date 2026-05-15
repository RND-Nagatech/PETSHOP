import type { ChangeEvent, InputHTMLAttributes } from 'react';

type NativeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange' | 'inputMode'>;

interface CurrencyInputProps extends NativeInputProps {
  value: number | null | undefined;
  onChange: (value: number) => void;
  withPrefix?: boolean;
}

function onlyDigits(value: string) {
  return value.replace(/[^0-9]/g, '');
}

function formatRupiah(value: number | null | undefined, withPrefix: boolean) {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  const formatted = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value);
  return withPrefix ? `Rp ${formatted}` : formatted;
}

export function CurrencyInput({ value, onChange, withPrefix = false, className = '', ...props }: CurrencyInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const digits = onlyDigits(event.target.value);
    onChange(digits ? Number(digits) : 0);
  }

  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      value={formatRupiah(value, withPrefix)}
      onChange={handleChange}
      className={`appearance-none ${className}`}
    />
  );
}
