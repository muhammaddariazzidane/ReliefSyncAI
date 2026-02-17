import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
// import {
//   AlertTriangle,
//   Flame,
//   Droplets,
//   Wind,
//   Mountain,
//   Activity,
// } from "lucide-react";
import type { Report } from "../types";
import { MapPin } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";

type MapViewProps = {
  reports: Report[];
  mapCenter: [number, number];
  handleSelectReport: (report: Report) => void;
  getRiskColor: (riskLevel: string) => { badge: string };
  getDisasterIcon: (disasterType: string) => React.ReactNode;
  ChangeView: ({ center }: { center: [number, number] }) => null;
};

export default function MapView({
  reports,
  mapCenter,
  handleSelectReport,
  getRiskColor,
  getDisasterIcon,
  ChangeView,
}: MapViewProps) {
  const getMarkerColor = (level: string) => {
    switch (level) {
      case "Very High":
        return "#DC2626"; // red-600
      case "High":
        return "#EA580C"; // orange-600
      case "Medium":
        return "#CA8A04"; // yellow-600
      default:
        return "#16A34A"; // green-600
    }
  };

  // Fungsi untuk membuat icon dinamis
  const createColoredMarkerIcon = (level: string) => {
    const color = getMarkerColor(level);

    const iconHtml = renderToStaticMarkup(
      <div className="relative group">
        {/* Pulse effect untuk Very High */}
        {level === "Very High" && (
          <div
            className="absolute inset-0 animate-ping rounded-full"
            style={{
              backgroundColor: color,
              opacity: 0.3,
              width: "40px",
              height: "40px",
              left: "-2px",
              top: "-2px",
            }}
          />
        )}


        <MapPin
          size={36}
          color={color}
          fill={color}
          fillOpacity={0.3}
          strokeWidth={1.5}
          className="drop-shadow-lg transition-transform hover:scale-110"
        />

        <div
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            width: "16px",
            height: "16px",
            backgroundColor: "white",
            borderRadius: "50%",
            border: `2px solid ${color}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "10px",
            fontWeight: "bold",
            color: color,
          }}
        >
          {level === "Very High" ? "!" : ""}
        </div>
      </div>,
    );

    return L.divIcon({
      html: iconHtml,
      className: "bg-transparent border-none",
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36],
    });
  };
  return (
    <MapContainer
      center={mapCenter}
      zoom={11}
      className="w-full h-full"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ChangeView center={mapCenter} />

      {reports.map((report) => (
        <Marker
          key={report.id}
          position={[report.latitude, report.longitude]}
          icon={createColoredMarkerIcon(report.risk_level)}
          eventHandlers={{
            click: () => handleSelectReport(report),
            mouseover: (e) => {
              e.target.openPopup();
            },
            mouseout: (e) => {
              e.target.closePopup();
            },
          }}
        >
          <Popup>
            <div className="font-sans p-2 min-w-50">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className={`p-1.5 rounded-lg ${getRiskColor(report.risk_level).badge}`}
                >
                  {getDisasterIcon(report.type_of_disaster)}
                </div>
                <div>
                  <p className="font-black text-xs text-slate-900">
                    {report.type_of_disaster}
                  </p>
                  <p className="text-[8px] text-slate-500">
                    {report.risk_level}
                  </p>
                </div>
              </div>
              <p className="text-[10px] text-slate-600">
                <span className="font-bold">Pelapor:</span>{" "}
                {report.reporter_name}
              </p>
              <p className="text-[8px] text-slate-400 mt-1">
                {(report.confidence_score * 100).toFixed(1)}% confidence
              </p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
