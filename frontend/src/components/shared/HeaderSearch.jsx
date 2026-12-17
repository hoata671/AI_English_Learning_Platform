import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { searchGlobal } from "../../services/searchService";
import SearchDropdown from "./SearchDropdown.jsx";

function HeaderSearch() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(timeoutId);
  }, [query]);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults(null);
      setIsOpen(false);
      return;
    }

    let isCurrent = true;
    setIsLoading(true);
    setIsOpen(true);
    searchGlobal(debouncedQuery)
      .then((data) => {
        if (isCurrent) {
          setResults(data);
        }
      })
      .catch(() => {
        if (isCurrent) {
          setResults({ lessons: [], users: [], exercises: [], results: [] });
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeDropdown = () => {
    setIsOpen(false);
    setQuery("");
  };

  return (
    <div className="relative min-w-0 sm:w-80" ref={wrapperRef}>
      <label className="relative block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
        <input
          className="h-11 w-full rounded-2xl border border-line bg-white pl-10 pr-4 text-sm text-ink outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => {
            if (debouncedQuery.length >= 2) {
              setIsOpen(true);
            }
          }}
          placeholder="Search lessons, users, exercises..."
          type="search"
          value={query}
        />
      </label>

      {isOpen ? (
        <SearchDropdown
          isLoading={isLoading}
          onSelect={closeDropdown}
          query={debouncedQuery}
          results={results}
        />
      ) : null}
    </div>
  );
}

export default HeaderSearch;

