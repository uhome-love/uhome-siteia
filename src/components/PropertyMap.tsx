import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { isBotBrowser } from "@/lib/gtag";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || "pk.eyJ1IjoibHVjYXN1aG9tZSIsImEiOiJjbW16c2l2dmUwYmxsMnJwdDI2bGxrazBkIn0.B4dp727gJlQQIWTci7GpFQ";

interface PropertyMapProps {
  neighborhood: string;
  city: string;
  lat?: number;
  lng?: number;
}

export function PropertyMap({ neighborhood, city, lat = -30.0277, lng = -51.2287 }: PropertyMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  // O mapa interativo é cobrado por carregamento no Mapbox: só cria quando a pessoa toca no mapa.
  const [interativo, setInterativo] = useState(false);

  // Lazy load: only init map when visible in viewport
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!interativo || !mapContainer.current || mapRef.current) return;
    if (!MAPBOX_TOKEN) {
      setMapError(true);
      return;
    }

    let cancelled = false;

    import("mapbox-gl").then((mapboxgl) => {
      if (cancelled || !mapContainer.current) return;

      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://api.mapbox.com/mapbox-gl-js/v3.12.0/mapbox-gl.css";
      document.head.appendChild(link);

      mapboxgl.default.accessToken = MAPBOX_TOKEN!;

      const map = new mapboxgl.default.Map({
        container: mapContainer.current!,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [lng, lat],
        zoom: 15,
        attributionControl: false,
        scrollZoom: false,
      });

      // Enable scroll zoom only after clicking the map
      mapContainer.current!.addEventListener("click", () => {
        map.scrollZoom.enable();
      });
      // Disable again when mouse leaves
      mapContainer.current!.addEventListener("mouseleave", () => {
        map.scrollZoom.disable();
      });

      map.addControl(new mapboxgl.default.NavigationControl({ showCompass: false }), "top-right");

      new mapboxgl.default.Marker({ color: "#5B6CF9" })
        .setLngLat([lng, lat])
        .addTo(map);

      mapRef.current = map;
    }).catch(() => {
      setMapError(true);
    });

    return () => {
      cancelled = true;
      mapRef.current?.remove?.();
      mapRef.current = null;
    };
  }, [interativo, lat, lng]);

  const fallbackMap = mapError || !MAPBOX_TOKEN;
  const estatico = MAPBOX_TOKEN ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-l+5B6CF9(${lng},${lat})/${lng},${lat},15,0/640x360@2x?attribution=false&logo=false&access_token=${MAPBOX_TOKEN}` : "";
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.008}%2C${lat - 0.005}%2C${lng + 0.008}%2C${lat + 0.005}&layer=mapnik&marker=${lat}%2C${lng}`;

  return (
    <div ref={wrapperRef} className="overflow-hidden rounded-2xl border border-border">
      <div className="aspect-[16/9] w-full">
        {fallbackMap ? (
          <iframe title="Mapa do imóvel" src={mapUrl} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <div
            className="relative h-full w-full bg-muted"
            role={interativo ? undefined : "button"}
            tabIndex={interativo ? undefined : 0}
            aria-label={interativo ? undefined : "Abrir mapa interativo"}
            onClick={() => { if (!interativo && !isBotBrowser()) setInterativo(true); }}
            onKeyDown={(e) => { if (!interativo && (e.key === "Enter" || e.key === " ") && !isBotBrowser()) { e.preventDefault(); setInterativo(true); } }}
            style={estatico && isVisible ? { backgroundImage: `url("${estatico}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
            {!estatico && <MapPin className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-muted-foreground/40" />}
            {interativo && <div ref={mapContainer} className="absolute inset-0" />}
          </div>
        )}
      </div>
    </div>
  );
}
