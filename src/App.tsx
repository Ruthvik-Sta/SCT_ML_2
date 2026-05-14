import { useState, useMemo } from 'react';
import { Sun, Moon, Store, BarChart3, RefreshCw } from 'lucide-react';
import { mallCustomers } from './data/mallCustomers';
import { kmeans, buildClusterProfiles } from './utils/kmeans';
import ScatterPlot from './components/ScatterPlot';
import FilterPanel from './components/FilterPanel';
import ClusterCard from './components/ClusterCard';
import CustomerDrawer from './components/CustomerDrawer';
import { ClusteredCustomer, FilterRange } from './types';

export default function App() {
  const [dark, setDark] = useState(true);
  const [k, setK] = useState(5);
  const [activeCluster, setActiveCluster] = useState<number | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<ClusteredCustomer | null>(null);
  const [incomeRange, setIncomeRange] = useState<FilterRange>({ min: 15, max: 90 });
  const [spendingRange, setSpendingRange] = useState<FilterRange>({ min: 1, max: 99 });

  const clustered = useMemo(() => kmeans(mallCustomers, k), [k]);
  const profiles = useMemo(() => buildClusterProfiles(clustered, k), [clustered, k]);

  const filtered = useMemo(() =>
    clustered.filter(c =>
      c.annualIncome >= incomeRange.min &&
      c.annualIncome <= incomeRange.max &&
      c.spendingScore >= spendingRange.min &&
      c.spendingScore <= spendingRange.max
    ), [clustered, incomeRange, spendingRange]);

  const selectedProfile = selectedCustomer
    ? profiles.find(p => p.id === selectedCustomer.cluster) ?? null
    : null;

  const bg = dark ? 'bg-gray-900' : 'bg-gray-50';
  const headerBg = dark ? 'bg-gray-900/80 border-gray-800' : 'bg-white/80 border-gray-200';
  const cardBg = dark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const text = dark ? 'text-gray-100' : 'text-gray-900';
  const subtext = dark ? 'text-gray-400' : 'text-gray-500';
  const badgeBg = dark ? 'bg-gray-800 text-gray-300 border border-gray-700' : 'bg-gray-100 text-gray-600';

  const stats = [
    { label: 'Total Customers', value: mallCustomers.length },
    { label: 'Segments', value: k },
    {
      label: 'Avg Income',
      value: `$${Math.round(mallCustomers.reduce((s, c) => s + c.annualIncome, 0) / mallCustomers.length)}k`,
    },
    {
      label: 'Avg Spending',
      value: Math.round(mallCustomers.reduce((s, c) => s + c.spendingScore, 0) / mallCustomers.length),
    },
  ];

  return (
    <div className={`min-h-screen ${bg} transition-colors duration-300`}>
      {/* Header */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${headerBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <Store size={16} className="text-white" />
            </div>
            <div>
              <h1 className={`text-base font-bold leading-none ${text}`}>RetailSeg</h1>
              <p className={`text-[11px] leading-tight mt-0.5 ${subtext}`}>Customer Segmentation Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg ${badgeBg}`}>
              <BarChart3 size={12} />
              {mallCustomers.length} customers &bull; {k} clusters
            </span>
            <button
              onClick={() => setDark(d => !d)}
              className={`p-2 rounded-lg transition-colors duration-200 ${
                dark
                  ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map(stat => (
            <div key={stat.label} className={`rounded-2xl border p-4 ${cardBg} shadow-sm`}>
              <div className={`text-2xl font-bold ${text}`}>{stat.value}</div>
              <div className={`text-xs ${subtext} mt-0.5`}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
          {/* Sidebar */}
          <div className="space-y-4">
            <FilterPanel
              incomeRange={incomeRange}
              spendingRange={spendingRange}
              onIncomeChange={setIncomeRange}
              onSpendingChange={setSpendingRange}
              kValue={k}
              onKChange={v => { setK(v); setActiveCluster(null); }}
              dark={dark}
            />

            {/* Active filter info */}
            <div className={`rounded-2xl border p-4 ${cardBg} shadow-sm`}>
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-medium ${subtext}`}>Visible Points</span>
                <button
                  onClick={() => {
                    setIncomeRange({ min: 15, max: 90 });
                    setSpendingRange({ min: 1, max: 99 });
                    setActiveCluster(null);
                  }}
                  className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg transition-colors ${
                    dark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  <RefreshCw size={9} /> Reset
                </button>
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-bold ${text}`}>{filtered.length}</span>
                <span className={`text-xs ${subtext}`}>/ {mallCustomers.length}</span>
              </div>
              <div className={`mt-2 h-1.5 rounded-full ${dark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${(filtered.length / mallCustomers.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Scatter plot */}
          <div className={`rounded-2xl border p-5 ${cardBg} shadow-sm`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className={`text-sm font-semibold ${text}`}>Customer Segments</h2>
                <p className={`text-xs ${subtext} mt-0.5`}>
                  Annual Income vs Spending Score &mdash; click a point for details
                </p>
              </div>
              {activeCluster !== null && (
                <button
                  onClick={() => setActiveCluster(null)}
                  className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                    dark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Show all
                </button>
              )}
            </div>
            <ScatterPlot
              customers={filtered}
              profiles={profiles}
              activeCluster={activeCluster}
              dark={dark}
              onSelectCustomer={setSelectedCustomer}
            />
          </div>
        </div>

        {/* Cluster profiles */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-sm font-semibold ${text}`}>Cluster Profiles</h2>
            <span className={`text-xs ${subtext}`}>Click a card to isolate on chart</span>
          </div>
          <div className={`grid gap-4 grid-cols-1 sm:grid-cols-2 ${k >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} ${k === 5 ? 'xl:grid-cols-5' : ''}`}>
            {profiles.map(p => (
              <ClusterCard
                key={p.id}
                profile={p}
                customers={clustered.filter(c => c.cluster === p.id)}
                isActive={activeCluster === p.id}
                onClick={() => setActiveCluster(activeCluster === p.id ? null : p.id)}
                dark={dark}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Customer detail drawer */}
      <CustomerDrawer
        customer={selectedCustomer}
        profile={selectedProfile}
        dark={dark}
        onClose={() => setSelectedCustomer(null)}
      />
    </div>
  );
}
