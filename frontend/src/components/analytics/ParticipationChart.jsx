import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { memo } from "react";

function ParticipationChart({ rate = 0 }) {
  const normalizedRate = Math.max(0, Math.min(100, Number(rate) || 0));
  const data = [
    { name: "Participated", value: normalizedRate },
    { name: "Remaining", value: 100 - normalizedRate }
  ];

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">Participation Rate</p>
          <h2 className="mt-2 text-xl font-bold text-ink">Learning engagement</h2>
        </div>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-sidebar">{normalizedRate}%</span>
      </div>

      <div className="mt-5 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip formatter={(value) => `${value}%`} />
            <Pie data={data} dataKey="value" innerRadius={72} outerRadius={96} paddingAngle={4} stroke="none">
              <Cell fill="#25ebdb" />
              <Cell fill="#E2E8F0" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-surface p-3">
          <p className="font-semibold text-ink">{normalizedRate}% active</p>
          <p className="text-xs text-muted">Users with activity logs</p>
        </div>
        <div className="rounded-2xl bg-surface p-3">
          <p className="font-semibold text-ink">{100 - normalizedRate}% pending</p>
          <p className="text-xs text-muted">Need re-engagement</p>
        </div>
      </div>
    </section>
  );
}

export default memo(ParticipationChart);
