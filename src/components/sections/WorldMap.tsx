import { useState } from 'react';
import { worldMap } from '@/data/worldMap';

const { width: VIEW_WIDTH, height: VIEW_HEIGHT, latMin, latMax } = worldMap;

const projectX = (lon: number) => ((lon + 180) / 360) * VIEW_WIDTH;
const projectY = (lat: number) => ((latMax - lat) / (latMax - latMin)) * VIEW_HEIGHT;

const MERIDIANS = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
const PARALLELS = [-30, 0, 30, 60];

const markerStyles = {
  hq: 'h-3.5 w-3.5 bg-[var(--secondary)] ring-4 ring-[var(--secondary)]/20',
  market: 'h-2.5 w-2.5 bg-[var(--primary)] ring-2 ring-white',
  review: 'h-2 w-2 border border-[var(--muted-foreground)] bg-white',
} as const;

const hq = worldMap.markers.find((marker) => marker.tone === 'hq');
const hqX = hq?.x ?? 0;
const hqY = hq?.y ?? 0;

/** Curved arcs from the head office to each region, lifted upward for a 3D globe feel. */
const arcs = hq
  ? worldMap.markers
      .filter((marker) => marker.id !== hq.id)
      .map((marker) => {
        const dx = marker.x - hq.x;
        const dy = marker.y - hq.y;
        const lift = Math.min(Math.hypot(dx, dy) * 0.28, 110);
        return {
          id: marker.id,
          x: marker.x,
          y: marker.y,
          d:
            `M${hq.x} ${hq.y} ` +
            `C${hq.x + dx / 3} ${hq.y + dy / 3 - lift} ` +
            `${hq.x + (2 * dx) / 3} ${hq.y + (2 * dy) / 3 - lift} ` +
            `${marker.x} ${marker.y}`,
        };
      })
  : [];

/** Stylised world map showing the head office and the regions we quote for. */
export function WorldMap() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeMarker = worldMap.markers.find((marker) => marker.id === activeId);

  return (
    <figure className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
      <div className="bg-gradient-to-br from-[#eef5fc] via-white to-[#f7fafd] p-4 sm:p-6">
        <div className="relative mx-auto w-full max-w-4xl">
          <svg
            viewBox={worldMap.viewBox}
            role="img"
            aria-labelledby="world-map-title world-map-desc"
            className="h-auto w-full"
          >
            <title id="world-map-title">Nexaura Polyplast export markets</title>
            <desc id="world-map-desc">
              World map marking our head office in Rajkot, India, with curved lines to enquiry
              regions in the Middle East, Africa, South Asia and South-East Asia, and to Europe and
              the Americas reviewed on request.
            </desc>
            <defs>
              {arcs.map((arc) => (
                <linearGradient
                  key={arc.id}
                  id={`export-arc-${arc.id}`}
                  gradientUnits="userSpaceOnUse"
                  x1={hqX}
                  y1={hqY}
                  x2={arc.x}
                  y2={arc.y}
                >
                  <stop offset="0%" stopColor="#205645" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#17201e" stopOpacity={0.35} />
                </linearGradient>
              ))}
            </defs>

            <g
              aria-hidden="true"
              stroke="#17201e"
              strokeOpacity={0.06}
              strokeWidth={0.6}
              strokeDasharray="2 5"
            >
              {MERIDIANS.map((lon) => (
                <line key={`m${lon}`} x1={projectX(lon)} y1={0} x2={projectX(lon)} y2={VIEW_HEIGHT} />
              ))}
              {PARALLELS.map((lat) => (
                <line key={`p${lat}`} x1={0} y1={projectY(lat)} x2={VIEW_WIDTH} y2={projectY(lat)} />
              ))}
            </g>

            <path
              d={worldMap.landPath}
              fill="#dce8f6"
              stroke="#ffffff"
              strokeWidth={0.6}
              strokeLinejoin="round"
            />

            <g aria-hidden="true" fill="none" strokeLinecap="round">
              {arcs.map((arc, index) => (
                <g
                  key={arc.id}
                  className="transition-opacity duration-300"
                  style={{ opacity: activeId && activeId !== arc.id ? 0.15 : 1 }}
                >
                  <path d={arc.d} stroke="#205645" strokeWidth={4} strokeOpacity={0.08} />
                  <path d={arc.d} stroke={`url(#export-arc-${arc.id})`} strokeWidth={1.4} />
                  <path
                    d={arc.d}
                    pathLength={100}
                    stroke="#2f6b57"
                    strokeWidth={1.2}
                    strokeDasharray="2 8"
                    className="animate-nexaura-route-flow"
                    style={{ animationDelay: `${index * -1.3}s` }}
                  />
                </g>
              ))}
            </g>

            {hq && (
              <g aria-hidden="true">
                <circle cx={hq.x} cy={hq.y} r={5} fill="#205645" fillOpacity={0.16} />
                <circle
                  cx={hq.x}
                  cy={hq.y}
                  r={5}
                  fill="none"
                  stroke="#205645"
                  strokeWidth={1.2}
                  className="animate-nexaura-beacon"
                />
                <circle
                  cx={hq.x}
                  cy={hq.y}
                  r={5}
                  fill="none"
                  stroke="#205645"
                  strokeWidth={1.2}
                  className="animate-nexaura-beacon"
                  style={{ animationDelay: '1.6s' }}
                />
              </g>
            )}
          </svg>

          {worldMap.markers.map((marker) => (
            <span
              key={marker.id}
              aria-hidden="true"
              title={marker.label}
              onMouseEnter={() => setActiveId(marker.id)}
              onMouseLeave={() => setActiveId(null)}
              style={{
                left: `${(marker.x / VIEW_WIDTH) * 100}%`,
                top: `${(marker.y / VIEW_HEIGHT) * 100}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-help rounded-full transition-transform duration-200 hover:scale-125 ${markerStyles[marker.tone]}`}
            />
          ))}

          {activeMarker && (
            <span
              aria-hidden="true"
              style={{
                left: `${(activeMarker.x / VIEW_WIDTH) * 100}%`,
                top: `${(activeMarker.y / VIEW_HEIGHT) * 100}%`,
                transform: 'translate(-50%, calc(-100% - 14px))',
              }}
              className="pointer-events-none absolute whitespace-nowrap rounded-md bg-[var(--primary)] px-2 py-1 text-[10px] font-medium text-[var(--primary-foreground)] shadow-md"
            >
              {activeMarker.label}
            </span>
          )}
        </div>
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--border)] px-5 py-4 text-xs text-[var(--color-muted-foreground)]">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[var(--secondary)]" />
          Head office
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]" />
          Enquiry regions
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full border border-[var(--muted-foreground)] bg-white"
          />
          Reviewed on request
        </span>
        <span className="inline-flex items-center gap-2 sm:ml-auto">
          <span aria-hidden="true" className="h-px w-5 bg-[var(--secondary)]" />
          Live enquiry route
        </span>
      </figcaption>
    </figure>
  );
}
