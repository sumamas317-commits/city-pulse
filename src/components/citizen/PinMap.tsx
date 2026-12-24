"use client";

import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";
import { useEffect, useRef, useState } from "react";
import type { Place } from "@/lib/phone";

/** SRS FR-3: shows the GPS position, and lets the person tap or drag to set the pin. */
export function PinMap({ place, onChange }: { place: Place | null; onChange: (place: Place) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<{ L: typeof Leaflet; map: Leaflet.Map } | null>(null);
  const change = useRef(onChange);
  useEffect(() => { change.current = onChange; }, [onChange]);

  useEffect(() => {
    let map: Leaflet.Map | undefined;
    let cancelled = false;
    import("leaflet").then(({ default: L }) => {
      if (cancelled || !el.current) return;
      map = L.map(el.current, { zoomControl: false }).setView([24.9, 67.05], 10);
      map.attributionControl.setPrefix(false);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
      map.on("click", ({ latlng }) => change.current({ lat: latlng.lat, lng: latlng.lng }));
      setApi({ L, map });
    });
    return () => { cancelled = true; map?.remove(); setApi(null); };
  }, []);

  useEffect(() => {
    if (!api || !place) return;
    const { L, map } = api;
    const pin = L.marker([place.lat, place.lng], {
      draggable: true, alt: "Report location",
      icon: L.divIcon({ className: "", iconSize: [26, 26], html: '<span class="cp-pin cp-pin-high" style="--pin:#f2884b;width:26px;height:26px"></span>' }),
    }).on("dragend", () => { const at = pin.getLatLng(); change.current({ lat: at.lat, lng: at.lng }); }).addTo(map);
    map.setView([place.lat, place.lng], Math.max(map.getZoom(), 16));
    return () => void pin.remove();
  }, [api, place]);

  return <div ref={el} dir="ltr" className="size-full" role="region" aria-label="Map to set the report location" />;
}
