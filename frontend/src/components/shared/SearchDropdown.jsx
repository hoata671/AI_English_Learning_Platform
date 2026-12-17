import { BookOpen, ClipboardCheck, Dumbbell, SearchX, Users } from "lucide-react";
import { Link } from "react-router-dom";

const groupConfig = {
  lessons: { title: "Lessons", icon: BookOpen },
  users: { title: "Users", icon: Users },
  exercises: { title: "Exercises", icon: Dumbbell },
  results: { title: "Results", icon: ClipboardCheck }
};

function SearchResultItem({ item, onSelect }) {
  const Icon = groupConfig[`${item.type}s`]?.icon || BookOpen;

  return (
    <Link
      className="flex gap-3 rounded-2xl px-3 py-3 transition hover:bg-surface"
      onClick={onSelect}
      to={item.url}
    >
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-sidebar">
        <Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-bold text-ink">{item.title}</p>
          <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-muted">
            {item.type}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{item.description}</p>
      </div>
    </Link>
  );
}

function SearchDropdown({ isLoading, onSelect, query, results }) {
  const groups = ["lessons", "users", "exercises", "results"];
  const hasResults = groups.some((group) => results?.[group]?.length);

  return (
    <div className="absolute right-0 top-13 z-50 w-full overflow-hidden rounded-2xl border border-line bg-white shadow-2xl sm:w-[520px]">
      <div className="border-b border-line px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Search results</p>
        <p className="mt-1 truncate text-sm font-semibold text-ink">{query}</p>
      </div>

      <div className="max-h-[420px] overflow-y-auto p-2">
        {isLoading ? <p className="px-3 py-4 text-sm text-muted">Searching...</p> : null}
        {!isLoading && !hasResults ? (
          <div className="grid place-items-center gap-2 px-4 py-8 text-center text-muted">
            <SearchX size={24} />
            <p className="text-sm font-semibold">No matching results</p>
          </div>
        ) : null}

        {!isLoading &&
          groups.map((group) => {
            const items = results?.[group] || [];
            if (!items.length) {
              return null;
            }
            const Icon = groupConfig[group].icon;
            return (
              <section className="py-2" key={group}>
                <div className="flex items-center gap-2 px-3 py-2 text-xs font-black uppercase tracking-wide text-muted">
                  <Icon size={14} />
                  {groupConfig[group].title}
                </div>
                {items.map((item) => (
                  <SearchResultItem item={item} key={`${group}-${item.id}`} onSelect={onSelect} />
                ))}
              </section>
            );
          })}
      </div>
    </div>
  );
}

export default SearchDropdown;

