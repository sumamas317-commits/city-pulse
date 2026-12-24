"use client";

import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import { useEffect, useRef, useState } from "react";
import { CATEGORY, isOpen, SEVERITY } from "@/lib/display";
import { cellOf } from "@/lib/geo";
import { useControl } from "./ControlProvider";

type Api = { L: typeof Leaflet; layer: Leaflet.LayerGroup };

/** SRS FR-16 and FR-20: a pin per open incident, and its 1 km square shaded by the worst one. Green squares had incidents, all resolved. */
export function LiveMap() {
  const el = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<Api | null>(null);
  const { incidents, openIncident } = useControl();

  useEffect(() => {
    let map: Leaflet.Map | undefined;
    let cancelled = false;
    import("leaflet").then(({ default: L }) => {
      if (cancelled || !el.current) return;
      map = L.map(el.current, { zoomControl: false }).setView([24.885, 67.075], 11);
      map.attributionControl.setPrefix(false);
      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      setApi({ L, layer: L.layerGroup().addTo(map) });
    });
    return () => {
      cancelled = true;
      map?.remove();
      setApi(null);
    };
  }, []);

  useEffect(() => {
    if (!api) return;
    const { L, layer } = api;
    const open = incidents.filter(isOpen);
    layer.clearLayers();

    const cells = new Map<string, { bounds: ReturnType<typeof cellOf>; level: number }>();
    for (const i of incidents) {
      const bounds = cellOf(i);
      const key = bounds[0].join();
      const level = !isOpen(i) ? 0 : i.severity === "high" ? 2 : 1;
      cells.set(key, { bounds, level: Math.max(level, cells.get(key)?.level ?? 0) });
    }
    cells.forEach(({ bounds, level }) => {
      const color = [SEVERITY.low, SEVERITY.medium, SEVERITY.high][level].color;
      L.rectangle(bounds, { color, weight: 1.5, fillOpacity: 0.28, interactive: false }).addTo(layer);
    });

    for (const i of open) {
      const name = `${CATEGORY[i.category].label} in ${i.area}, ${SEVERITY[i.severity].label} severity`;
      L.marker([i.lat, i.lng], {
        title: name, alt: name, zIndexOffset: i.severity === "high" ? 1000 : 0,
        icon: L.divIcon({ className: "", iconSize: [22, 22], html: `<span class="cp-pin cp-pin-${i.severity}" style="--pin:${SEVERITY[i.severity].color}"></span>` }),
      }).on("click", () => openIncident(i.id)).addTo(layer);
    }
  }, [api, incidents, openIncident]);

  return <div ref={el} className="size-full" role="region" aria-label="Map of open incidents in Karachi" />;
}
