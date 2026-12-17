import { motion } from "framer-motion";
import { memo } from "react";

function AnalyticsCard({ accent = "blue", icon: Icon, label, value, growth, helper }) {
  const accentClass =
    accent === "purple"
      ? "from-accent/18 text-accent"
      : accent === "cyan"
        ? "from-primary/18 text-primary"
        : "from-blue-500/15 text-blue-600";

  return (
    <motion.article
      className="rounded-2xl border border-line bg-white p-5 shadow-soft"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      whileHover={{ y: -3 }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-ink">{value}</p>
        </div>
        <div className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${accentClass} to-transparent`}>
          <Icon size={22} />
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          +{growth}%
        </span>
        <span className="truncate text-xs font-medium text-muted">{helper}</span>
      </div>
    </motion.article>
  );
}

export default memo(AnalyticsCard);
