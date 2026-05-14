import { FilterRange } from '../types';
import { SlidersHorizontal } from 'lucide-react';

interface Props {
  incomeRange: FilterRange;
  spendingRange: FilterRange;
  onIncomeChange: (r: FilterRange) => void;
  onSpendingChange: (r: FilterRange) => void;
  kValue: number;
  onKChange: (k: number) => void;
  dark: boolean;
}

function RangeSlider({
  label, range, min, max, onChange, dark,
}: {
  label: string; range: FilterRange; min: number; max: number;
  onChange: (r: FilterRange) => void; dark: boolean;
}) {
  const trackBg = dark ? '#374151' : '#e5e7eb';
  const fillColor = '#3b82f6';
  const pct = (v: number) => ((v - min) / (max - min)) * 100;

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className={`text-xs font-medium ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{label}</span>
        <span className={`text-xs font-semibold ${dark ? 'text-gray-200' : 'text-gray-700'}`}>
          {range.min}{label.includes('Income') ? 'k' : ''} – {range.max}{label.includes('Income') ? 'k' : ''}
        </span>
      </div>
      <div className="relative h-5 flex items-center">
        {/* Track */}
        <div className="absolute w-full h-1.5 rounded-full" style={{ background: trackBg }} />
        {/* Fill */}
        <div
          className="absolute h-1.5 rounded-full"
          style={{
            left: `${pct(range.min)}%`,
            width: `${pct(range.max) - pct(range.min)}%`,
            background: fillColor,
          }}
        />
        {/* Min thumb */}
        <input
          type="range" min={min} max={max} value={range.min}
          onChange={e => {
            const v = Math.min(Number(e.target.value), range.max - 1);
            onChange({ ...range, min: v });
          }}
          className="absolute w-full h-1.5 appearance-none bg-transparent cursor-pointer range-thumb"
          style={{ zIndex: range.min > max - 10 ? 5 : 3 }}
        />
        {/* Max thumb */}
        <input
          type="range" min={min} max={max} value={range.max}
          onChange={e => {
            const v = Math.max(Number(e.target.value), range.min + 1);
            onChange({ ...range, max: v });
          }}
          className="absolute w-full h-1.5 appearance-none bg-transparent cursor-pointer range-thumb"
          style={{ zIndex: 4 }}
        />
      </div>
    </div>
  );
}

export default function FilterPanel({
  incomeRange, spendingRange, onIncomeChange, onSpendingChange,
  kValue, onKChange, dark,
}: Props) {
  const card = dark
    ? 'bg-gray-800 border-gray-700'
    : 'bg-white border-gray-200';
  const text = dark ? 'text-gray-100' : 'text-gray-900';
  const subtext = dark ? 'text-gray-400' : 'text-gray-500';

  return (
    <div className={`rounded-2xl border p-5 ${card} shadow-sm`}>
      <div className="flex items-center gap-2 mb-5">
        <SlidersHorizontal size={16} className={subtext} />
        <h3 className={`text-sm font-semibold ${text}`}>Filters</h3>
      </div>

      <div className="space-y-6">
        <RangeSlider
          label="Annual Income ($k)"
          range={incomeRange}
          min={15} max={90}
          onChange={onIncomeChange}
          dark={dark}
        />
        <RangeSlider
          label="Spending Score"
          range={spendingRange}
          min={1} max={99}
          onChange={onSpendingChange}
          dark={dark}
        />

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className={`text-xs font-medium ${subtext}`}>Clusters (K)</span>
            <span className={`text-xs font-semibold ${text}`}>{kValue}</span>
          </div>
          <div className="flex gap-2">
            {[3, 4, 5].map(k => (
              <button
                key={k}
                onClick={() => onKChange(k)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                  kValue === k
                    ? 'bg-blue-600 text-white shadow-sm'
                    : dark
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                K={k}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
