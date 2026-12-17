function SmallProgressBar({ value = 0 }) {
  const normalized = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="min-w-28">
      <div className="flex items-center justify-between gap-2 text-xs font-bold text-muted">
        <span>Progress</span>
        <span>{normalized}%</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-primary" style={{ width: `${normalized}%` }} />
      </div>
    </div>
  );
}

export default SmallProgressBar;

