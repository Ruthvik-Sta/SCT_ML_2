import { ClusteredCustomer, ClusterProfile } from '../types';
import { X, User } from 'lucide-react';

const CLUSTER_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#06b6d4',
];

interface Props {
  customer: ClusteredCustomer | null;
  profile: ClusterProfile | null;
  dark: boolean;
  onClose: () => void;
}

export default function CustomerDrawer({ customer, profile, dark, onClose }: Props) {
  if (!customer || !profile) return null;
  const color = CLUSTER_COLORS[customer.cluster % CLUSTER_COLORS.length];

  const bg = dark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const text = dark ? 'text-gray-100' : 'text-gray-900';
  const sub = dark ? 'text-gray-400' : 'text-gray-500';
  const rowBg = dark ? 'bg-gray-700/50' : 'bg-gray-50';
  const rowText = dark ? 'text-gray-200' : 'text-gray-700';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className={`relative rounded-2xl border shadow-2xl p-6 w-full max-w-sm ${bg}`}
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-lg transition-colors ${
            dark ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-400'
          }`}
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: color + '22', border: `2px solid ${color}44` }}
          >
            <User size={18} style={{ color }} />
          </div>
          <div>
            <h3 className={`font-semibold ${text}`}>Customer #{customer.id}</h3>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full"
              style={{ background: color + '22', color }}>
              {profile.label}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          {[
            { label: 'Gender', value: customer.gender },
            { label: 'Age', value: `${customer.age} years` },
            { label: 'Annual Income', value: `$${customer.annualIncome},000` },
            { label: 'Spending Score', value: `${customer.spendingScore} / 100` },
            { label: 'Cluster', value: `${customer.cluster + 1} — ${profile.label}` },
          ].map(row => (
            <div key={row.label} className={`flex justify-between items-center px-3 py-2 rounded-lg ${rowBg}`}>
              <span className={`text-xs ${sub}`}>{row.label}</span>
              <span className={`text-xs font-semibold ${rowText}`}>{row.value}</span>
            </div>
          ))}
        </div>

        <div className={`mt-4 p-3 rounded-xl ${dark ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
          <p className={`text-xs leading-relaxed ${sub}`}>{profile.description}</p>
        </div>
      </div>
    </div>
  );
}
