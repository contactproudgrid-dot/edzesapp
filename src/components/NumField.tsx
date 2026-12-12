import { useEffect, useState } from 'react';

/** Szám beviteli mező; vesszőt és pontot is elfogad */
export function NumField({
  value,
  placeholder,
  suffix,
  decimal,
  onChange,
  wide,
}: {
  value: number | undefined;
  placeholder?: number;
  suffix?: string;
  decimal?: boolean;
  wide?: boolean;
  onChange: (v: number | undefined) => void;
}) {
  const [text, setText] = useState(value === undefined ? '' : String(value).replace('.', ','));
  useEffect(() => {
    setText(value === undefined ? '' : String(value).replace('.', ','));
  }, [value]);
  return (
    <label className={'num' + (wide ? ' num-wide' : '')}>
      <input
        inputMode={decimal ? 'decimal' : 'numeric'}
        value={text}
        placeholder={placeholder === undefined ? '' : String(placeholder).replace('.', ',')}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const t = text.trim().replace(',', '.');
          if (t === '') return onChange(undefined);
          const n = Number(t);
          if (Number.isFinite(n)) onChange(n);
          else setText(value === undefined ? '' : String(value));
        }}
      />
      {suffix && <span>{suffix}</span>}
    </label>
  );
}
