import { ClusterProfile, ClusteredCustomer } from '../types';
import { Users, TrendingUp, DollarSign, Star } from 'lucide-react';

const CLUSTER_COLORS = [
  { bg: 'bg-blue-500', light: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/30', hex: '#3b82f6' },
  { bg: 'bg-red-500', light: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/30', hex: '#ef4444' },
  { bg: 'bg-emerald-500', light: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/30', hex: '#10b981' },
  { bg: 'bg-amber-500', light: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/30', hex: '#f59e0b' },
  { bg: 'bg-cyan-500', light: 'bg-cyan-500/10', text: 'text-cyan-500', border: 'border-cyan-500/30', hex: '#06b6d4' },
];

interface Props {
  profile: ClusterProfile;
  customers: ClusteredCustomer[];
  isActive: boolean;
  onClick: () => void;
  dark: boolean;
}

export default function ClusterCard({ profile, customers, isActive, onClick, dark }: Props) {
  const color = CLUSTER_COLORS[profile.id % CLUSTER_COLORS.length];
  const isHighValue = profile.avgIncome >= 65 && profile.avgSpending >= 60;

  const cardBase = dark
    ? `bg-gray-800 border-gray-700 hover:bg-gray-750`
    : `bg-white border-gray-200 hover:bg-gray-50`;

  const cardActive = dark
    ? `bg-gray-800 border-${color.hex}`
    : `bg-white border-${color.hex}`;

  const text = dark ? 'text-gray-100' : 'text-gray-900';
  const subtext = dark ? 'text-gray-400' : 'text-gray-500';
  const metaBg = dark ? 'bg-gray-700' : 'bg-gray-50';
  const metaText = dark ? 'text-gray-300' : 'text-gray-600';

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-2xl border-2 p-5 transition-all duration-200 cursor-pointer ${
        isActive ? `border-[${color.hex}] shadow-lg` : cardBase + ' border'
      }`}
      style={isActive ? { borderColor: color.hex, boxShadow: `0 0 0 1px ${color.hex}22, 0 4px 20px ${color.hex}22` } : {}}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg ${color.light} flex items-center justify-center`}>
            <span className={`text-xs font-bold ${color.text}`}>{profile.id + 1}</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`text-sm font-semibold ${text}`}>{profile.label}</span>
              {isHighValue && (
                <Star size={12} className="text-amber-400 fill-amber-400" />
              )}
            </div>
            <span className={`text-xs ${subtext}`}>{profile.size} customers</span>
          </div>
        </div>
        <div
          className="w-2.5 h-2.5 rounded-full mt-1.5"
          style={{ background: color.hex }}
        />
      </div>

      <p className={`text-xs ${subtext} mb-4 leading-relaxed`}>{profile.description}</p>

      <div className={`grid grid-cols-3 gap-2 rounded-xl p-3 ${metaBg}`}>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <DollarSign size={10} className={subtext} />
          </div>
          <div className={`text-sm font-bold ${text}`}>${profile.avgIncome}k</div>
          <div className={`text-[10px] ${subtext}`}>Avg Income</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <TrendingUp size={10} className={subtext} />
          </div>
          <div className={`text-sm font-bold ${text}`}>{profile.avgSpending}</div>
          <div className={`text-[10px] ${subtext}`}>Avg Score</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Users size={10} className={subtext} />
          </div>
          <div className={`text-sm font-bold ${text}`}>{profile.avgAge}y</div>
          <div className={`text-[10px] ${subtext}`}>Avg Age</div>
        </div>
      </div>

      {/* Gender bar */}
      <div className="mt-3">
        <div className="flex justify-between text-[10px] mb-1">
          <span className={metaText}>F {profile.femaleCount}</span>
          <span className={metaText}>M {profile.maleCount}</span>
        </div>
        <div className={`h-1.5 rounded-full overflow-hidden ${dark ? 'bg-gray-700' : 'bg-gray-100'}`}>
          <div
            className="h-full rounded-full bg-pink-400 transition-all duration-500"
            style={{ width: `${(profile.femaleCount / profile.size) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] mt-0.5">
          <span className={`${metaText}`}>Female</span>
          <span className={`${metaText}`}>Male</span>
        </div>
      </div>
    </button>
  );
}
