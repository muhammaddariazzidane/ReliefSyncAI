import { X } from "lucide-react";
import type { Report } from "../types";

type DetailPanelProps = {
  selectedReport: Report;
  handleCloseModal: () => void;
  getRiskColor: (riskLevel: string) => { bg: string };
  getDisasterIcon: (disasterType: string) => React.ReactNode;
};

export default function DetailPanel({
  selectedReport,
  handleCloseModal,
  getRiskColor,
  getDisasterIcon,
}: DetailPanelProps) {
  return (
    <div className="absolute inset-0 bg-black/40 backdrop-blur-xs z-1001 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in duration-300">
        {/* Close button */}
        <button
          onClick={handleCloseModal}
          className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white z-10"
        >
          <X size={20} />
        </button>

        <div className="p-6">
          <div className="flex gap-6">
            {/* Image */}
            <div className="relative shrink-0">
              <img
                src={selectedReport.image_url.replace(
                  "./",
                  "http://localhost:8080/",
                )}
                className="w-64 h-64 object-cover rounded-2xl shadow-xl"
                alt="Disaster"
              />
              <div
                className={`absolute -top-2 -right-2 px-3 py-1.5 rounded-full text-xs font-black shadow-lg ${getRiskColor(selectedReport.risk_level).bg} text-white`}
              >
                {selectedReport.risk_level}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 bg-slate-100 rounded-xl">
                    {getDisasterIcon(selectedReport.type_of_disaster)}
                  </div>
                  <h2 className="text-2xl font-black">
                    {selectedReport.type_of_disaster?.toUpperCase()}
                  </h2>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <span className="text-blue-600 font-bold">
                    Confidence:{" "}
                    {(selectedReport.confidence_score * 100).toFixed(1)}%
                  </span>
                  <span className="text-slate-500">
                    {selectedReport.latitude}, {selectedReport.longitude}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl">
                  <p className="text-xs font-bold text-slate-400 mb-2">
                    Visual Analysis
                  </p>
                  <p className="text-sm italic">
                    "{selectedReport.description}"
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-xl">
                  <p className="text-xs font-bold text-blue-400 mb-2">
                    Recommendations
                  </p>
                  <ul className="space-y-1">
                    {selectedReport.recommendations.map((rec, i) => (
                      <li key={i} className="text-sm flex gap-2">
                        <span className="text-blue-500">•</span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    {selectedReport.reporter_name?.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Pelapor</p>
                    <p className="text-sm font-bold">
                      {selectedReport.reporter_name}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-400">
                  {new Date(selectedReport.created_at).toLocaleString("id-ID", {
                    timeZone: "Asia/Jakarta",
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
