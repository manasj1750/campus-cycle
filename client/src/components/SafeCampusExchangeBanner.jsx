import React from "react";
import { ShieldAlert } from "lucide-react";

export default function SafeCampusExchangeBanner() {
  return (
    <div className="bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 rounded-2xl p-4 sm:p-5 mb-8 flex items-center gap-3.5 w-full max-w-full overflow-hidden transition-colors">
      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
        <ShieldAlert className="w-5 h-5" />
      </div>
      <div>
        <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
          CampusCycle Safe Exchange Protocol
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
          All exchanges happen peer-to-peer on campus. Inspect electronics and course materials in person before payment (Cash or UPI).
        </p>
      </div>
    </div>
  );
}