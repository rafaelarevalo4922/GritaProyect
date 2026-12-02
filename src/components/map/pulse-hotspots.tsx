"use client";

import { useMemo } from "react";
import { Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import type { SeismicHotspot } from "@/lib/map/seismic-outlook";

type Props = {
  hotspots: SeismicHotspot[];
  /** Tooltip line under the country name */
  subtitle: (h: SeismicHotspot) => string;
};

function pulseIcon(intensity: number, level: number): L.DivIcon {
  const size = Math.round(32 + intensity * 44);
  const levelClass =
    level >= 4 ? "is-l4" : level >= 3 ? "is-l3" : level >= 2 ? "is-l2" : "is-l1";
  const speed = (2.4 - intensity * 0.9).toFixed(2);
  return L.divIcon({
    className: "grieta-pulse-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div class="grieta-pulse ${levelClass}" style="--pulse-size:${size}px;--pulse-speed:${speed}s" aria-hidden="true">
      <span class="grieta-pulse__ring"></span>
      <span class="grieta-pulse__ring grieta-pulse__ring--delay"></span>
      <span class="grieta-pulse__ring grieta-pulse__ring--delay2"></span>
      <span class="grieta-pulse__core"></span>
    </div>`,
  });
}

/**
 * Expanding / fading concentric rings on statistical seismic hotspots.
 */
export function PulseHotspots({ hotspots, subtitle }: Props) {
  const icons = useMemo(() => {
    const map = new Map<string, L.DivIcon>();
    for (const h of hotspots) {
      map.set(h.id, pulseIcon(h.intensity, h.hazardLevel));
    }
    return map;
  }, [hotspots]);

  return (
    <>
      {hotspots.map((h) => (
        <Marker
          key={h.id}
          position={[h.lat, h.lng]}
          icon={icons.get(h.id)}
          pane="outlookPane"
          zIndexOffset={600}
          interactive
        >
          <Tooltip direction="top" offset={[0, -10]} opacity={0.95}>
            <div className="text-xs">
              <p className="font-semibold">{h.name}</p>
              <p>{subtitle(h)}</p>
            </div>
          </Tooltip>
        </Marker>
      ))}
    </>
  );
}
