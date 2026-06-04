import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

const LOCATION = {
  lng: 75.6472,
  lat: 25.4484,
  label: "OnCanvas Workshop",
};

export default function Map3D() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (mapRef.current || !mapContainer.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [
          {
            id: "osm",
            type: "raster",
            source: "osm",
          },
        ],
      },
      center: [LOCATION.lng, LOCATION.lat],
      zoom: 15,
      pitch: 45,
      bearing: -20,
    });

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      "top-right"
    );
    map.addControl(new maplibregl.FullscreenControl(), "top-right");

    // Marker
    const el = document.createElement("div");
    el.style.cssText = `
      width: 22px;
      height: 22px;
      background: #8b1a1a;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.5);
      cursor: pointer;
    `;

    new maplibregl.Marker({ element: el })
      .setLngLat([LOCATION.lng, LOCATION.lat])
      .setPopup(
        new maplibregl.Popup({ offset: 28 }).setHTML(`
          <div style="
            font-family: sans-serif;
            padding: 8px 12px;
            min-width: 170px;
          ">
            <p style="
              margin: 0 0 3px 0;
              font-weight: 700;
              font-size: 13px;
              color: #8b1a1a;
            ">📍 ${LOCATION.label}</p>
            <p style="
              margin: 0;
              font-size: 11px;
              color: #666;
            ">Bundi, Rajasthan 323001, India</p>
          </div>
        `)
      )
      .addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div
      style={{
        height: "420px",
        width: "100%",
        borderRadius: "12px",
        overflow: "hidden",
      }}
    >
      <div ref={mapContainer} style={{ height: "100%", width: "100%" }} />
    </div>
  );
}