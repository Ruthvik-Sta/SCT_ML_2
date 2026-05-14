import { useState } from 'react';
import { ClusteredCustomer, ClusterProfile } from '../types';

const CLUSTER_COLORS = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#10b981', // emerald
  '#f59e0b', // amber
  '#06b6d4', // cyan
];

interface Props {
  customers: ClusteredCustomer[];
  profiles: ClusterProfile[];
  activeCluster: number | null;
  dark: boolean;
  onSelectCustomer: (c: ClusteredCustomer | null) => void;
}

export default function ScatterPlot({ customers, profiles, activeCluster, dark, onSelectCustomer }: Props) {
  const [hovered, setHovered] = useState<ClusteredCustomer | null>(null);

  const W = 560;
  const H = 400;
  const PAD = { top: 20, right: 20, bottom: 50, left: 60 };

  const toX = (income: number) => PAD.left + ((income - 15) / (90 - 15)) * (W - PAD.left - PAD.right);
  const toY = (score: number) => PAD.top + (1 - (score - 1) / (99 - 1)) * (H - PAD.top - PAD.bottom);

  const axisColor = dark ? '#6b7280' : '#9ca3af';
  const labelColor = dark ? '#d1d5db' : '#374151';
  const gridColor = dark ? '#374151' : '#e5e7eb';
  const bgColor = dark ? '#1f2937' : '#ffffff';
  const tooltipBg = dark ? '#374151' : '#1f2937';

  const xTicks = [15, 30, 45, 60, 75, 90];
  const yTicks = [1, 20, 40, 60, 80, 99];

  const visible = activeCluster === null
    ? customers
    : customers.filter(c => c.cluster === activeCluster);

  const centerPoints = profiles.map(p => ({
    ...p,
    x: toX(p.avgIncome),
    y: toY(p.avgSpending),
  }));

  return (
    <div className="relative w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ maxWidth: W, display: 'block', margin: '0 auto', borderRadius: 12, background: bgColor }}
      >
        {/* Grid lines */}
        {yTicks.map(t => (
          <line key={t} x1={PAD.left} x2={W - PAD.right} y1={toY(t)} y2={toY(t)}
            stroke={gridColor} strokeWidth={1} strokeDasharray="4 3" />
        ))}
        {xTicks.map(t => (
          <line key={t} y1={PAD.top} y2={H - PAD.bottom} x1={toX(t)} x2={toX(t)}
            stroke={gridColor} strokeWidth={1} strokeDasharray="4 3" />
        ))}

        {/* Axes */}
        <line x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom}
          stroke={axisColor} strokeWidth={1.5} />
        <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={H - PAD.bottom}
          stroke={axisColor} strokeWidth={1.5} />

        {/* Tick labels */}
        {xTicks.map(t => (
          <text key={t} x={toX(t)} y={H - PAD.bottom + 18} textAnchor="middle"
            fontSize={10} fill={axisColor}>{t}k</text>
        ))}
        {yTicks.map(t => (
          <text key={t} x={PAD.left - 8} y={toY(t) + 4} textAnchor="end"
            fontSize={10} fill={axisColor}>{t}</text>
        ))}

        {/* Axis labels */}
        <text x={PAD.left + (W - PAD.left - PAD.right) / 2} y={H - 6} textAnchor="middle"
          fontSize={12} fill={labelColor} fontWeight="500">Annual Income (k$)</text>
        <text x={-H / 2} y={14} textAnchor="middle" fontSize={12} fill={labelColor}
          fontWeight="500" transform="rotate(-90)">Spending Score</text>

        {/* Cluster convex hulls (approximate with ellipses) */}
        {profiles.map(p => {
          if (activeCluster !== null && activeCluster !== p.id) return null;
          const members = customers.filter(c => c.cluster === p.id);
          if (members.length < 2) return null;
          const xs = members.map(c => toX(c.annualIncome));
          const ys = members.map(c => toY(c.spendingScore));
          const cx = xs.reduce((s, v) => s + v, 0) / xs.length;
          const cy = ys.reduce((s, v) => s + v, 0) / ys.length;
          const rx = Math.max(...xs.map(x => Math.abs(x - cx))) + 14;
          const ry = Math.max(...ys.map(y => Math.abs(y - cy))) + 14;
          return (
            <ellipse key={p.id} cx={cx} cy={cy} rx={rx} ry={ry}
              fill={CLUSTER_COLORS[p.id % CLUSTER_COLORS.length]}
              fillOpacity={0.07}
              stroke={CLUSTER_COLORS[p.id % CLUSTER_COLORS.length]}
              strokeOpacity={0.25}
              strokeWidth={1.5} />
          );
        })}

        {/* Data points */}
        {visible.map(c => (
          <circle
            key={c.id}
            cx={toX(c.annualIncome)}
            cy={toY(c.spendingScore)}
            r={hovered?.id === c.id ? 7 : 5}
            fill={CLUSTER_COLORS[c.cluster % CLUSTER_COLORS.length]}
            fillOpacity={activeCluster !== null && activeCluster !== c.cluster ? 0.2 : 0.85}
            stroke={hovered?.id === c.id ? '#fff' : 'transparent'}
            strokeWidth={1.5}
            style={{ cursor: 'pointer', transition: 'r 0.1s' }}
            onMouseEnter={() => setHovered(c)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelectCustomer(c)}
          />
        ))}

        {/* Cluster centers */}
        {centerPoints.map(p => (
          <g key={`center-${p.id}`}>
            <circle cx={p.x} cy={p.y} r={10}
              fill={CLUSTER_COLORS[p.id % CLUSTER_COLORS.length]}
              fillOpacity={0.25}
              stroke={CLUSTER_COLORS[p.id % CLUSTER_COLORS.length]}
              strokeWidth={2} />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={10}
              fill={CLUSTER_COLORS[p.id % CLUSTER_COLORS.length]} fontWeight="700">{p.id + 1}</text>
          </g>
        ))}

        {/* Tooltip */}
        {hovered && (() => {
          const tx = toX(hovered.annualIncome);
          const ty = toY(hovered.spendingScore);
          const flipX = tx > W * 0.65;
          const flipY = ty < H * 0.35;
          const bx = flipX ? tx - 135 : tx + 12;
          const by = flipY ? ty + 10 : ty - 70;
          return (
            <g>
              <rect x={bx} y={by} width={122} height={64} rx={6}
                fill={tooltipBg} fillOpacity={0.95} />
              <text x={bx + 8} y={by + 16} fontSize={10} fill="#fff" fontWeight="600">
                Customer #{hovered.id}
              </text>
              <text x={bx + 8} y={by + 30} fontSize={9.5} fill="#9ca3af">
                {hovered.gender}, Age {hovered.age}
              </text>
              <text x={bx + 8} y={by + 44} fontSize={9.5} fill="#9ca3af">
                Income: ${hovered.annualIncome}k
              </text>
              <text x={bx + 8} y={by + 58} fontSize={9.5} fill="#9ca3af">
                Spending: {hovered.spendingScore}
              </text>
            </g>
          );
        })()}
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-3 justify-center">
        {profiles.map(p => (
          <div key={p.id} className="flex items-center gap-1.5 text-xs"
            style={{ color: labelColor }}>
            <span className="inline-block w-3 h-3 rounded-full"
              style={{ background: CLUSTER_COLORS[p.id % CLUSTER_COLORS.length] }} />
            <span>Cluster {p.id + 1}: {p.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
