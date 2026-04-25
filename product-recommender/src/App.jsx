import { useState } from "react";
import axios from "axios";

const SUGGESTION_CHIPS = [
  "Best smartphones under $500",
  "Gaming laptops 2024",
  "Wireless earbuds for gym",
  "4K monitors for productivity",
  "Smartwatches for fitness",
  "Mechanical keyboards",
];

export default function App() {
  const [input, setInput] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const askAI = async (query) => {
    const searchQuery = query || input;
    if (!searchQuery.trim()) return;
    try {
      setLoading(true);
      setError("");
      setHasSearched(true);

      const res = await axios.post("http://localhost:5000/api/recommend", {
        message: searchQuery,
      });

      if (res.data.products && res.data.products.length > 0) {
        setProducts(res.data.products);
      } else {
        setError("No products found for your request. Try something else!");
        setProducts([]);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch products. Please check your backend server.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") askAI();
  };

  const handleChipClick = (chip) => {
    setInput(chip);
    askAI(chip);
  };

  const renderStars = (rating) => {
    const full = Math.floor(rating || 0);
    const half = (rating || 0) - full >= 0.5;
    const stars = [];
    for (let i = 0; i < full; i++) stars.push("★");
    if (half) stars.push("½");
    while (stars.length < 5) stars.push("☆");
    return stars.join("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/70 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-lg font-bold shadow-lg shadow-violet-500/25">
              P
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                ProRec AI
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-medium">
                Smart Product Finder
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Powered by Google Gemini
          </div>
        </div>
      </header>

      {/* Hero / Search Section */}
      {!hasSearched && (
        <section className="flex flex-col items-center justify-center px-6 pt-24 pb-16 text-center animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-medium mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse"></span>
            AI-Powered Product Discovery
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight max-w-3xl">
            Find the{" "}
            <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              perfect product
            </span>
            <br />
            in seconds
          </h2>
          <p className="mt-6 text-slate-400 text-lg max-w-xl leading-relaxed">
            Tell our AI what you're looking for and get instant, real product
            recommendations from across the internet.
          </p>
        </section>
      )}

      {/* Search Bar */}
      <div className={`max-w-3xl mx-auto px-6 ${hasSearched ? "pt-6" : "pt-0"} pb-4`}>
        <div className="relative flex items-center gap-2 p-1.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm shadow-2xl shadow-black/20 focus-within:border-violet-500/40 focus-within:shadow-violet-500/10 transition-all duration-300">
          <div className="pl-4 text-slate-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            className="flex-1 bg-transparent py-3.5 px-2 text-white placeholder-slate-500 focus:outline-none text-sm sm:text-base"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What are you looking for? e.g. 'gaming headset under $100'"
          />
          <button
            onClick={() => askAI()}
            disabled={loading}
            className="px-6 py-3 text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl text-white shadow-lg shadow-violet-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-95"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Searching
              </span>
            ) : (
              "Search"
            )}
          </button>
        </div>

        {/* Suggestion Chips */}
        {!hasSearched && (
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {SUGGESTION_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => handleChipClick(chip)}
                className="px-4 py-2 text-xs font-medium rounded-full bg-white/5 border border-white/10 text-slate-400 hover:bg-violet-500/15 hover:border-violet-500/30 hover:text-violet-300 transition-all duration-200"
              >
                {chip}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="max-w-3xl mx-auto px-6 mb-6">
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm text-center">
            {error}
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="max-w-7xl mx-auto px-6 pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl bg-white/5 border border-white/5 overflow-hidden animate-pulse">
                <div className="h-52 bg-white/5"></div>
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-white/10 rounded-full w-3/4"></div>
                  <div className="h-3 bg-white/5 rounded-full w-full"></div>
                  <div className="h-3 bg-white/5 rounded-full w-1/2"></div>
                  <div className="h-10 bg-white/5 rounded-xl mt-4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product Grid */}
      {!loading && products.length > 0 && (
        <div className="max-w-7xl mx-auto px-6 pb-16">
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-slate-400">
              Found <span className="text-white font-semibold">{products.length}</span> products
            </p>
            <button
              onClick={() => { setProducts([]); setHasSearched(false); setInput(""); }}
              className="text-xs text-slate-500 hover:text-violet-400 transition-colors"
            >
              ← New search
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product, idx) => (
              <div
                key={product.id || idx}
                className="group rounded-2xl bg-white/[0.03] border border-white/[0.06] overflow-hidden hover:bg-white/[0.06] hover:border-violet-500/20 hover:shadow-2xl hover:shadow-violet-500/5 transition-all duration-300"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                {/* Image */}
                <div className="relative h-52 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.style.display = "none";
                        e.target.nextSibling.style.display = "flex";
                      }}
                    />
                  ) : null}
                  <div className="w-full h-full items-center justify-center text-slate-600 text-4xl" style={{ display: product.image ? "none" : "flex" }}>
                    📦
                  </div>
                  {/* Price Badge */}
                  <div className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-sm border border-white/10 text-sm font-bold text-emerald-400">
                    ${product.price}
                  </div>
                  {/* Category Badge */}
                  {product.category && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-violet-500/20 backdrop-blur-sm border border-violet-500/20 text-[10px] uppercase tracking-wider text-violet-300 font-semibold">
                      {product.category}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="text-base font-bold text-white leading-tight group-hover:text-violet-200 transition-colors">
                      {product.name}
                    </h3>
                  </div>
                  {product.brand && (
                    <p className="text-xs text-slate-500 font-medium mb-2">{product.brand}</p>
                  )}
                  {product.rating && (
                    <div className="flex items-center gap-1.5 mb-3">
                      <span className="text-amber-400 text-xs tracking-wider">{renderStars(product.rating)}</span>
                      <span className="text-[11px] text-slate-500">{product.rating}</span>
                    </div>
                  )}
                  <p className="text-sm text-slate-400 leading-relaxed line-clamp-2 mb-4">
                    {product.description}
                  </p>
                  {product.buyLink ? (
                    <a
                      href={product.buyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full py-2.5 text-center text-sm font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-500/20 transition-all duration-200 active:scale-[0.98]"
                    >
                      View on Google Shopping →
                    </a>
                  ) : (
                    <button className="w-full py-2.5 text-sm font-semibold rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition-all">
                      View Details
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state after search */}
      {!loading && hasSearched && products.length === 0 && !error && (
        <div className="text-center text-slate-500 mt-16 pb-16">
          <div className="text-5xl mb-4">🔍</div>
          <p>No products found. Try a different search!</p>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between text-xs text-slate-600">
          <span>© 2024 ProRec AI — Smart Product Discovery</span>
          <span>Built with Gemini AI</span>
        </div>
      </footer>
    </div>
  );
}