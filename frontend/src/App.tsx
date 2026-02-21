import React, { useState, useEffect } from "react";
import { useMap } from "react-leaflet";
import {
  Loader2,
  AlertTriangle,
  Flame,
  Droplets,
  Wind,
  Mountain,
  Activity,
  XCircle,
} from "lucide-react";

// CSS Leaflet wajib diimport
import "leaflet/dist/leaflet.css";

// --- TYPES ---
import type { Report } from "./types";

// --- API CONFIG ---
import api from "./api/axios";
import Sidebar from "./components/Sidebar";
import DetailPanel from "./components/DetailPanel";
import WelcomePanel from "./components/WelcomePanel";
import MapView from "./components/MapView";
import { toast } from "sonner";
import PWAPrompt from "./components/PWAPrompt";
import axios from "axios";

const ChangeView = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  map.flyTo(center, 14, { duration: 1.5 });
  return null;
};

// Disaster type icons mapping
const getDisasterIcon = (type: string) => {
  switch (type?.toLowerCase()) {
    case "flood":
    case "banjir":
      return <Droplets className="text-blue-500" size={16} />;
    case "fire":
    case "kebakaran":
      return <Flame className="text-red-500" size={16} />;
    case "earthquake":
    case "gempa":
      return <Activity className="text-orange-500" size={16} />;
    case "landslide":
    case "longsor":
      return <Mountain className="text-yellow-600" size={16} />;
    case "tornado":
    case "angin":
      return <Wind className="text-cyan-500" size={16} />;
    default:
      return <AlertTriangle className="text-amber-500" size={16} />;
  }
};

const getRiskColor = (level: string) => {
  switch (level) {
    case "Very High":
      return {
        bg: "bg-linear-to-r from-red-500 to-red-600",
        text: "text-white",
        badge: "bg-red-100 text-red-700 border-red-200",
      };
    case "High":
      return {
        bg: "bg-linear-to-r from-orange-500 to-orange-600",
        text: "text-white",
        badge: "bg-orange-100 text-orange-700 border-orange-200",
      };
    case "Medium":
      return {
        bg: "bg-linear-to-r from-yellow-500 to-yellow-600",
        text: "text-white",
        badge: "bg-yellow-100 text-yellow-700 border-yellow-200",
      };
    default:
      return {
        bg: "bg-linear-to-r from-green-500 to-green-600",
        text: "text-white",
        badge: "bg-green-100 text-green-700 border-green-200",
      };
  }
};

export default function App() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", file: null as File | null });
  const [preview, setPreview] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([
    -6.2, 106.8166,
  ]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isMapMoving, setIsMapMoving] = useState(false);
  const [pendingReport, setPendingReport] = useState<Report | null>(null);

  const loadData = async () => {
    try {
      const res = await api.get("/reports");
      const sortedData = (res.data.data || []).sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
      setReports(sortedData);
      toast.success("Data laporan berhasil dimuat!");
    } catch (err) {
      console.error("Gagal load data", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.file) return toast.error("Pilih foto dulu!");

    setLoading(true);

    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const formData = new FormData();
        formData.append("file", form.file!);
        formData.append("upload_preset", "relief_preset");

        const cloudRes = await axios.post(
          "https://api.cloudinary.com/v1_1/dx0gnlfvf/image/upload",
          formData,
        );

        const imageUrl = cloudRes.data.secure_url;

        await api.post("/reports", {
          reporter_name: form.name,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          image_url: imageUrl,
        });

        toast.success("Analisis AI Berhasil!");
        loadData();
        setShowForm(false);
      } catch (err: any) {
        console.error("Detail Error Cloudinary:", err.response?.data);
        toast.error(
          err.response?.data?.error?.message || "Gagal upload ke Cloudinary",
        );
      } finally {
        setLoading(false);
      }
    });
  };

  const handleSelectReport = (report: Report) => {
    // Set map moving ke true
    setIsMapMoving(true);

    // Simpan report yang akan ditampilkan
    setPendingReport(report);

    // Pindahkan map ke titik laporan
    setMapCenter([report.latitude, report.longitude]);

    setTimeout(() => {
      setSelectedReport(report);
      setPendingReport(null);
      setIsMapMoving(false);
    }, 1500);
  };
  const handleCloseModal = () => {
    setSelectedReport(null);
    setPendingReport(null);
  };

  // Optional: kalau user klik close sebelum map selesai bergerak
  const handleCancelPending = () => {
    setPendingReport(null);
    setIsMapMoving(false);
  };

  const getStats = () => {
    const total = reports.length;
    const veryHigh = reports.filter((r) => r.risk_level === "Very High").length;
    const high = reports.filter((r) => r.risk_level === "High").length;
    const medium = reports.filter((r) => r.risk_level === "Medium").length;
    const low = reports.filter((r) => r.risk_level === "Low").length;

    return { total, veryHigh, high, medium, low };
  };

  const stats = getStats();

  return (
    <div className="relative h-screen w-full overflow-hidden font-sans bg-slate-900">
      {/* MAP Full Background */}
      <div className="absolute inset-0">
        <MapView
          reports={reports}
          mapCenter={mapCenter}
          handleSelectReport={handleSelectReport}
          getRiskColor={getRiskColor}
          getDisasterIcon={getDisasterIcon}
          ChangeView={ChangeView}
        />
      </div>
      {/* MAP Full Background */}

      {isMapMoving && pendingReport && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-1001">
          <div className="bg-white/90 backdrop-blur-md px-6 py-3 rounded-full shadow-xl flex items-center gap-3">
            <Loader2 className="animate-spin text-blue-600" size={20} />
            <span className="text-sm font-medium text-slate-700">
              Mengarah ke laporan {pendingReport.reporter_name}...
            </span>
          </div>
        </div>
      )}

      {/* Floating Sidebar */}
      <Sidebar
        reports={reports}
        handleSelectReport={handleSelectReport}
        stats={stats}
        showForm={showForm}
        setShowForm={setShowForm}
        form={form}
        setForm={setForm}
        preview={preview}
        setPreview={setPreview}
        loading={loading}
        handleSubmit={handleSubmit}
        getRiskColor={getRiskColor}
        getDisasterIcon={getDisasterIcon}
        setSidebarCollapsed={setSidebarCollapsed}
        sidebarCollapsed={sidebarCollapsed}
      />
      {/* Floating Sidebar */}

      {/* Detail Panel */}
      {selectedReport && !isMapMoving && (
        <DetailPanel
          selectedReport={selectedReport}
          handleCloseModal={handleCloseModal}
          getRiskColor={getRiskColor}
          getDisasterIcon={getDisasterIcon}
        />
      )}
      {/* Detail Panel */}

      {pendingReport && (
        <button
          onClick={handleCancelPending}
          className="absolute top-6 right-6 z-50 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg text-sm font-medium text-slate-700 hover:bg-white flex items-center gap-2"
        >
          <XCircle size={16} />
          Batal
        </button>
      )}
      {/* PWA Install Prompt */}
      <PWAPrompt />
      {/* WELCOME OVERLAY */}
      {!selectedReport && !pendingReport && reports.length > 0 && (
        <WelcomePanel />
      )}
    </div>
  );
}
