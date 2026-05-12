import { SparkleIcon, StoreIcon } from "./Icon";
import { formatDate } from "../utils";
import { useEffect, useState } from "react";

export default function Header() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000 * 30);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="no-print sticky top-0 z-30 backdrop-blur-xl bg-white/60 border-b border-white/60">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white shadow-soft">
            <StoreIcon size={22} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
              Kasir<span className="text-brand-600">Modern</span>
            </h1>
            <p className="text-xs text-slate-500 -mt-0.5">
              Point of Sale Sederhana
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600">
          <SparkleIcon size={16} className="text-brand-500" />
          <span className="font-medium">{formatDate(now)}</span>
        </div>
      </div>
    </header>
  );
}
