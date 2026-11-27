import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getArtworks, CATEGORIES } from "../../api";
import ArtworkCard from "../shared/ArtworkCard";
import SkeletonGrid from "../shared/SkeletonGrid";

const SORTS = {
  newest: { label: "Newest", fn: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
  liked: { label: "Most liked", fn: (a, b) => (b.likes || 0) - (a.likes || 0) },
  priceLow: { label: "Price: low to high", fn: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity) },
  priceHigh: { label: "Price: high to low", fn: (a, b) => (b.price ?? -1) - (a.price ?? -1) },
  title: { label: "Title A–Z", fn: (a, b) => (a.title || "").localeCompare(b.title || "") },
};

// Search, category and sort live in the URL, so filtered views can be shared.
const AllProducts = () => {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const category = params.get("category") || "All";
  const sort = SORTS[params.get("sort")] ? params.get("sort") : "newest";

  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(query);
  const [available, setAvailable] = useState(CATEGORIES);
  const [requestKey, setRequestKey] = useState(`${query}|${category}`);

  const currentKey = `${query}|${category}`;
  if (currentKey !== requestKey) {
    // filters changed: show skeletons until the new results arrive
    setRequestKey(currentKey);
    setLoading(true);
  }

  useEffect(() => {
    let cancelled = false;
    getArtworks({
      visibility: "Public",
      search: query || undefined,
      category: category !== "All" ? category : undefined,
    })
      .then((data) => {
        if (cancelled) return;
        setArtworks(data || []);
        if (!query && category === "All" && data?.length) {
          setAvailable(CATEGORIES.filter((c) => data.some((a) => a.category === c)));
        }
      })
      .catch((err) => console.error(err))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query, category]);

  const sorted = useMemo(() => [...artworks].sort(SORTS[sort].fn), [artworks, sort]);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v && v !== "All" && v !== "newest" ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    update({ q: search.trim() });
  };

  const clear = () => {
    setSearch("");
    setParams({}, { replace: true });
  };

  const hasFilters = query || category !== "All";

  return (
    <section className="section">
      <div className="container">
        <div className="page-hero">
          <span className="eyebrow">The gallery</span>
          <h1>Explore artworks</h1>
          <p className="muted">Discover public work shared by the Artify community.</p>
        </div>

        <div className="explore-controls">
          <form onSubmit={handleSearch} className="explore-search">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search by title or artist…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search artworks"
            />
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>

          <div className="explore-bar">
            <div className="chip-row" role="group" aria-label="Category">
              {["All", ...available].map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`chip${category === c ? " chip-active" : ""}`}
                  onClick={() => update({ category: c })}
                >
                  {c}
                </button>
              ))}
            </div>

            <label className="sort-select">
              <span className="muted small">Sort</span>
              <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
                {Object.entries(SORTS).map(([key, s]) => (
                  <option key={key} value={key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {loading ? (
          <SkeletonGrid />
        ) : sorted.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🖼</span>
            <p>No artworks match your search.</p>
            <button className="btn-outline" onClick={clear}>
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <p className="muted result-count">
              Showing <strong>{sorted.length}</strong> {sorted.length === 1 ? "artwork" : "artworks"}
              {query && <> for “{query}”</>}
              {hasFilters && (
                <button className="link-btn" onClick={clear}>
                  Clear
                </button>
              )}
            </p>
            <div className="grid grid-3 stagger">
              {sorted.map((art, i) => (
                <ArtworkCard art={art} key={art._id} index={i} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default AllProducts;
