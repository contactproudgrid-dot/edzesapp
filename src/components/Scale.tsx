/** 1–N skála nagy, egy kézzel nyomható gombokkal */
export function Scale({
  label,
  value,
  max = 5,
  low,
  high,
  onChange,
}: {
  label: string;
  value: number | undefined;
  max?: number;
  low?: string;
  high?: string;
  onChange: (v: number | undefined) => void;
}) {
  return (
    <div className="scale">
      <div className="scale-label">
        <span>{label}</span>
        {(low || high) && (
          <span className="muted small">
            {low} → {high}
          </span>
        )}
      </div>
      <div className="scale-row">
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            className={'scale-btn' + (value === n ? ' on' : '')}
            onClick={() => onChange(value === n ? undefined : n)}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
