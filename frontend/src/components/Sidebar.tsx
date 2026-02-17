import {
  Camera,
  ChevronLeft,
  ChevronRight,
  List,
  Loader2,
  Send,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import React from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { toast } from "sonner";

export default function Sidebar({
  sidebarCollapsed,
  setSidebarCollapsed,
  stats,
  showForm,
  setShowForm,
  form,
  setForm,
  preview,
  setPreview,
  loading,
  handleSubmit,
  reports,
  handleSelectReport,
  getRiskColor,
  getDisasterIcon,
}: {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  stats: {
    veryHigh: number;
    high: number;
    medium: number;
    low: number;
  };
  showForm: boolean;
  setShowForm: (show: boolean) => void;
  form: {
    name: string;
    file: File | null;
  };
  setForm: (form: { name: string; file: File | null }) => void;
  preview: string | null;
  setPreview: (preview: string | null) => void;
  loading: boolean;
  handleSubmit: (e: React.FormEvent) => void;
  reports: any[];
  handleSelectReport: (report: any) => void;
  getRiskColor: (riskLevel: string) => { badge: string };
  getDisasterIcon: (disasterType: string) => React.ReactNode;
}) {
  const handleChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setForm({ ...form, file });
    if (file) {
      const validTypes = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/webp",
        "image/gif",
        "image/bmp",
        "image/tiff",
        "image/svg+xml",
        "image/heic",
        "image/heif",
        "image/avif",
      ];
      if (validTypes.includes(file.type)) {
        setPreview(URL.createObjectURL(file));
      } else {
        toast.error(
          "Tipe file tidak didukung. Harap unggah gambar yang valid.",
        );
        setForm({ ...form, file: null });
        setPreview(null);
      }
    }
  };
  return (
    <aside
      className={`absolute left-4 top-4 bottom-24 ${
        sidebarCollapsed ? "w-20 h-28" : "w-96"
      } bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 z-1000 flex flex-col transition-all duration-700 overflow-hidden`}
    >
      {/* Sidebar Header */}
      <div className="relative p-4 bg-primary text-white">
        {!sidebarCollapsed ? (
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-xl backdrop-blur-sm">
                <ShieldCheck className="text-blue-400" size={24} />
              </div>
              <div>
                <h2 className="text-xl font-semibold ">ReliefSync AI</h2>
                <p className="text-xs text-slate-100 font-bold uppercase">
                  Intelligent Monitor
                </p>
              </div>
            </div>
            <Button
              variant={"ghost"}
              size={"icon"}
              onClick={() => setSidebarCollapsed(true)}
            >
              <ChevronLeft size={18} />
            </Button>
          </div>
        ) : (
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="p-2 bg-white rounded-xl">
              <ShieldCheck className="text-blue-400" size={24} />
            </div>
            <Button
              variant={"ghost"}
              size={"icon"}
              onClick={() => setSidebarCollapsed(false)}
            >
              <ChevronRight size={18} />
            </Button>
          </div>
        )}
      </div>

      {/* Sidebar Content */}
      {!sidebarCollapsed && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-200">
          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-2">
            <div className="bg-red-50 p-3 rounded-xl border border-red-100">
              <p className="text-xs font-medium text-red-600">KRITIS</p>
              <p className="text-sm font-bold text-red-700">{stats.veryHigh}</p>
            </div>
            <div className="bg-orange-50 p-3 rounded-xl border border-orange-100">
              <p className="text-xs font-medium text-orange-600">TINGGI</p>
              <p className="text-sm font-bold text-orange-700">{stats.high}</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-xl border border-yellow-100">
              <p className="text-xs font-medium text-yellow-600">SEDANG</p>
              <p className="text-sm font-bold text-yellow-700">
                {stats.medium}
              </p>
            </div>
            <div className="bg-green-50 p-3 rounded-xl border border-green-100">
              <p className="text-xs font-medium text-green-600">RENDAH</p>
              <p className="text-sm font-bold text-green-700">{stats.low}</p>
            </div>
          </div>

          {/* Toggle Form Button */}
          <Button className="w-full" onClick={() => setShowForm(!showForm)}>
            {!showForm ? <Camera size={16} /> : <XCircle size={16} />}
            {showForm ? "Tutup Form" : "Lapor Bencana"}
          </Button>

          {/* Form (conditionally shown) */}
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="space-y-3 p-3 bg-slate-50 rounded-xl"
            >
              <div className="relative">
                <Input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="pl-10"
                  placeholder="Nama Anda"
                />
                <Users
                  className="absolute left-3 top-2 text-slate-400"
                  size={16}
                />
              </div>

              <label className="relative group flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-4xl p-2 cursor-pointer hover:bg-blue-50 hover:border-primary transition-all duration-300">
                {preview ? (
                  <div className="relative w-full">
                    <img
                      src={preview}
                      className="w-full h-40 object-cover rounded-2xl shadow-md"
                      alt="Preview"
                    />
                    <div className="absolute inset-0 bg-black/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-xs">
                      GANTI FOTO
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <Camera
                        className="text-slate-400 group-hover:text-primary transition-colors"
                        size={24}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-400">
                      Klik untuk unggah foto
                    </span>
                  </>
                )}
                <Input
                  type="file"
                  className="hidden"
                  onChange={handleChangeFile}
                  accept="image/jpeg,image/png,image/jpg,image/webp,image/gif,image/bmp,image/tiff,image/svg+xml,image/heic,image/heif,image/avif"
                />
              </label>

              <Button disabled={loading} className="w-full">
                {loading ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <Send size={16} />
                )}
                {loading ? "Mengirim..." : "Kirim Laporan"}
              </Button>
            </form>
          )}

          {/* Recent Reports */}
          <div>
            <p className="text-xs font-bold text-slate-400 mb-2 flex items-center gap-2">
              <List size={14} /> LAPORAN TERBARU
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {reports.map((report) => (
                <div
                  key={report.id}
                  onClick={() => handleSelectReport(report)}
                  className="p-3 bg-white rounded-xl border border-slate-100 cursor-pointer hover:border-blue-300 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`p-1.5 rounded-lg ${getRiskColor(report.risk_level).badge}`}
                    >
                      {getDisasterIcon(report.type_of_disaster)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate">
                        {report.reporter_name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {new Date(report.created_at).toLocaleTimeString(
                          "id-ID",
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
