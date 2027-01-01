import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { ALL_REGIONS, STATE_MAP, type RegionFilter } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { AreaUnit, PlotListing } from '../types';
import { formatArea, formatInrCompact, formatRate } from '../utils/land';

interface IndiaPlotMapProps {
  plots: PlotListing[];
  highlightedId: string | null;
  onSelectHighlight: (id: string | null) => void;
}

// Simplified clean India mainland silhouette polygon in [lng, lat]
const INDIA_OUTLINE: Array<[number, number]> = [
  [74.0, 34.4], [75.2, 35.1], [77.1, 35.4], [78.9, 34.6], [79.1, 32.8],
  [78.0, 31.1], [79.9, 30.3], [81.0, 29.0], [83.2, 27.6], [85.9, 26.8],
  [88.1, 26.8], [88.9, 27.8], [91.5, 27.9], [94.4, 28.9], [97.1, 28.1],
  [96.2, 26.8], [95.0, 25.4], [93.2, 23.0], [92.1, 24.4], [89.8, 25.9],
  [88.5, 24.5], [89.0, 21.8], [86.9, 20.8], [84.9, 19.3], [83.2, 17.7],
  [81.2, 16.3], [80.3, 13.0], [79.8, 10.3], [77.5, 8.1], [76.2, 9.8],
  [74.9, 12.8], [73.4, 16.1], [72.8, 19.1], [72.5, 21.5], [69.0, 22.4],
  [68.3, 23.6], [70.6, 25.1], [70.9, 27.4], [73.8, 29.9], [74.6, 31.8],
  [74.0, 34.4],
];

const REGION_VIEWBOX: Record<RegionFilter, { x: number; y: number; w: number; h: number }> = {
  'All India': { x: 0, y: 0, w: 600, h: 660 },
  South: { x: 110, y: 340, w: 280, h: 310 },
  West: { x: 20, y: 185, w: 280, h: 280 },
  North: { x: 90, y: 20, w: 310, h: 290 },
  East: { x: 290, y: 145, w: 290, h: 290 },
};

function project(lng: number, lat: number): [number, number] {
  const minLng = 67.2;
  const maxLng = 98.0;
  const minLat = 6.8;
  const maxLat = 36.4;
  const x = ((lng - minLng) / (maxLng - minLng)) * 600;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 660;
  return [x, y];
}

export const IndiaPlotMap: React.FC<IndiaPlotMapProps> = ({
  plots,
  highlightedId,
  onSelectHighlight,
}) => {
  const { navigate, displayUnit } = useOpenZamin();
  const [region, setRegion] = useState<RegionFilter>('All India');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const pathD = useMemo(() => {
    return (
      INDIA_OUTLINE.map(([lng, lat], idx) => {
        const [x, y] = project(lng, lat);
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ') + ' Z'
    );
  }, []);

  const visiblePlots = useMemo(() => {
    if (region === 'All India') return plots;
    return plots.filter((p) => STATE_MAP[p.state]?.region === region);
  }, [plots, region]);

  const activePlot =
    plots.find((p) => p.id === (highlightedId ?? selectedId)) ?? visiblePlots[0] ?? null;

  const vb = REGION_VIEWBOX[region];

  const placedPins = useMemo(() => {
    const pillW = region === 'All India' ? 54 : 42;
    const pillH = region === 'All India' ? 22 : 17;
    const padX = pillW + 4;
    const padY = pillH + 3;

    const nodes = visiblePlots.map((plot) => {
      const [ax, ay] = project(plot.lng, plot.lat);
      return { plot, ax, ay, x: ax, y: ay };
    });

    // Lightweight deterministic collision repulsion so nearby metro plots stay cleanly clickable
    for (let iter = 0; iter < 18; iter++) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const overlapX = padX - Math.abs(dx);
          const overlapY = padY - Math.abs(dy);
          if (overlapX > 0 && overlapY > 0) {
            if (overlapY <= overlapX) {
              const push = (overlapY / 2 + 0.5) * (dy >= 0 ? 1 : -1);
              nodes[i].y -= push;
              nodes[j].y += push;
            } else {
              const push = (overlapX / 2 + 0.5) * (dx >= 0 ? 1 : -1);
              nodes[i].x -= push;
              nodes[j].x += push;
            }
          }
        }
      }
    }
    return { nodes, pillW, pillH, fontSize: region === 'All India' ? 10.5 : 8.2 };
  }, [visiblePlots, region]);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      {/* Region filter bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-3 py-2.5">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {ALL_REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                region === r
                  ? 'bg-[var(--primary)] text-[var(--primary-ink)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface-alt)]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <span className="hidden shrink-0 text-[11px] font-medium text-[var(--ink-subtle)] sm:inline">
          Approx. pins
        </span>
      </div>

      {/* Zero-dependency fast SVG map */}
      <div className="relative bg-[var(--surface-alt)]/70">
        <svg
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          className="h-[360px] w-full transition-all duration-300 lg:h-[440px]"
          role="img"
          aria-label="Interactive map of plots across India"
        >
          <path
            d={pathD}
            fill="var(--surface)"
            stroke="var(--border-strong)"
            strokeWidth={region === 'All India' ? 2.2 : 1.4}
            strokeLinejoin="round"
          />

          {/* Subtle anchor dots and leader lines when pills are nudged apart */}
          {placedPins.nodes.map(({ plot, ax, ay, x, y }) => {
            const dist = Math.hypot(x - ax, y - ay);
            if (dist < 4) return null;
            return (
              <g key={`anchor-${plot.id}`} className="pointer-events-none">
                <line
                  x1={ax.toFixed(1)}
                  y1={ay.toFixed(1)}
                  x2={x.toFixed(1)}
                  y2={y.toFixed(1)}
                  stroke="var(--border-strong)"
                  strokeWidth={region === 'All India' ? 1.2 : 0.8}
                />
                <circle
                  cx={ax.toFixed(1)}
                  cy={ay.toFixed(1)}
                  r={region === 'All India' ? 2.5 : 1.8}
                  fill="var(--primary)"
                />
              </g>
            );
          })}

          {placedPins.nodes.map(({ plot, x, y }) => {
            const isActive = activePlot?.id === plot.id;
            const { pillW, pillH, fontSize } = placedPins;

            return (
              <g
                key={plot.id}
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                onClick={() => {
                  setSelectedId(plot.id);
                  onSelectHighlight(plot.id);
                }}
                onMouseEnter={() => onSelectHighlight(plot.id)}
                className="cursor-pointer"
                role="button"
                aria-label={`${plot.city}: ${formatInrCompact(plot.priceInr)}`}
              >
                <rect
                  x={-pillW / 2}
                  y={-pillH / 2}
                  width={pillW}
                  height={pillH}
                  rx={pillH / 2}
                  fill={isActive ? 'var(--primary)' : 'var(--ink)'}
                  stroke="#ffffff"
                  strokeWidth={isActive ? 2.2 : 1.4}
                  opacity={isActive ? 1 : 0.94}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isActive ? 'var(--primary-ink)' : '#ffffff'}
                  fontSize={fontSize}
                  fontWeight={700}
                >
                  {formatInrCompact(plot.priceInr)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected pin compact preview */}
      {activePlot ? (
        <MapPreviewCard plot={activePlot} displayUnit={displayUnit} onOpen={() => navigate('plot', activePlot.id)} />
      ) : (
        <div className="border-t border-[var(--border)] p-4 text-center text-xs text-[var(--ink-subtle)]">
          No plots in this region match your current filters.
        </div>
      )}
    </div>
  );
};

const MapPreviewCard: React.FC<{
  plot: PlotListing;
  displayUnit: AreaUnit;
  onOpen: () => void;
}> = ({ plot, displayUnit, onOpen }) => {
  const [imgErr, setImgErr] = useState(false);
  return (
    <div className="flex items-center gap-3 border-t border-[var(--border)] bg-[var(--surface)] p-3.5">
      {imgErr ? (
        <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-alt)] text-[var(--primary)]">
          <MapPin className="h-5 w-5" />
        </div>
      ) : (
        <img
          src={plot.images[0]}
          alt={plot.title}
          onError={() => setImgErr(true)}
          className="h-16 w-20 shrink-0 rounded-xl object-cover"
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="tabular text-sm font-extrabold text-[var(--ink)]">
            {formatInrCompact(plot.priceInr)}
          </span>
          <span className="tabular truncate text-[11px] font-semibold text-[var(--primary)]">
            {formatRate(plot.priceInr, plot.areaSqFt, displayUnit)}
          </span>
        </div>
        <p className="truncate text-[13px] font-semibold text-[var(--ink)]">{plot.title}</p>
        <p className="flex items-center gap-1 truncate text-[11.5px] text-[var(--ink-muted)]">
          <MapPin className="h-3 w-3 shrink-0" />
          {plot.city}, {plot.state} · {formatArea(plot.areaSqFt, displayUnit)}
        </p>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[var(--primary)] px-3.5 text-xs font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
      >
        <span>Open</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
