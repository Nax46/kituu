import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";

const LOCATION = {
  lng: 75.6472,
  lat: 25.4381,
  label: "OnCanvas Workshop, Bundi, Rajasthan",
};

export default function Map3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<{ remove: () => void } | null>(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    const init = async () => {
      try {
        const maplibregl = await import("maplibre-gl");
        await import("maplibre-gl/dist/maplibre-gl.css");

        if (cancelled) return;

        const map = new maplibregl.Map({
          container,
          style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
          center: [LOCATION.lng, LOCATION.lat],
          zoom: 13,
          pitch: 45,
          bearing: -20,
          antialias: true,
        });

        mapRef.current = map;

        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
        map.addControl(new maplibregl.FullscreenControl(), "top-right");

        map.on("load", () => {
          if (cancelled) return;
          const el = document.createElement("div");
          el.className = "w-8 h-8 rounded-full bg-[#8b1a1a] border-2 border-white shadow-lg flex items-center justify-center";
          el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>`;

          new maplibregl.Marker({ element: el })
            .setLngLat([LOCATION.lng, LOCATION.lat])
            .setPopup(
              new maplibregl.Popup({ offset: 28 }).setHTML(`
                <div style="font-family:system-ui;padding:4px 2px">
                  <strong style="color:#8b1a1a">OnCanvas</strong><br/>
                  <span style="font-size:12px;color:#666">Bundi, Rajasthan</span>
                </div>
              `),
            )
            .addTo(map);
        });
      } catch (err) {
        console.error("Map failed to load:", err);
        if (!cancelled) setMapError(true);
      }
    };

    void init();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  if (mapError) {
    return (
      <div className="w-full h-[320px] sm:h-[400px] rounded-2xl border border-[#8b1a1a]/10 bg-[#F9F7F5] flex flex-col items-center justify-center gap-3 text-center px-6">
        <MapPin className="w-8 h-8 text-[#8b1a1a]/40" />
        <p className="font-body text-sm text-[#4A2511]/70">{LOCATION.label}</p>
        <a
          href={`https://www.google.com/maps?q=${LOCATION.lat},${LOCATION.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-body font-semibold text-[#8b1a1a] hover:underline"
        >
          Open in Google Maps
        </a>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-[320px] sm:h-[400px] rounded-2xl overflow-hidden border border-[#8b1a1a]/10 shadow-[0_8px_32px_rgba(139,26,26,0.08)]"
      aria-label="OnCanvas workshop location map"
    />
  );
}
