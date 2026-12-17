import { memo } from "react";

function CircularProgress({ value = 0, size = 132, stroke = 12 }) {
  const normalizedValue = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (normalizedValue / 100) * circumference;

  return (
    <div className="relative grid place-items-center" style={{ height: size, width: size }}>
      <svg height={size} width={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke="#25ebdb"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth={stroke}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-black text-white">{normalizedValue}%</p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Tiến trình</p>
      </div>
    </div>
  );
}

export default memo(CircularProgress);
