import { Search } from "lucide-react";

export default function WelcomePanel() {
  return (
    <div className="absolute top-6 right-6 z-999">
      <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-xl max-w-xs">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-100 rounded-xl">
            <Search size={18} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800 mb-1">
              Petunjuk Interaktif
            </p>
            <p className="text-[10px] text-slate-500">
              Klik marker atau pilih dari daftar untuk melihat detail
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
