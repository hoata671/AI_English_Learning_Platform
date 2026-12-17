import { Sparkles } from "lucide-react";
import { memo } from "react";

import { cleanAIText } from "./textFormat";

function AIResponseCard({ response, title = "AI Explanation" }) {
  if (!response) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-[28px] border border-primary/20 bg-white shadow-soft">
      <div className="flex items-center justify-between gap-4 border-b border-line bg-gradient-to-r from-primary/10 to-accent/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-sidebar text-primary">
            <Sparkles size={18} />
          </div>
          <div>
            <p className="text-sm font-black text-ink">{title}</p>
            <p className="text-xs text-muted">Personalized learning support</p>
          </div>
        </div>
        {response.fallback ? (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">Fallback</span>
        ) : null}
      </div>
      <div className="p-5">
        <p className="whitespace-pre-line break-words text-sm leading-7 text-ink">{cleanAIText(response.message)}</p>
      </div>
    </section>
  );
}

export default memo(AIResponseCard);
