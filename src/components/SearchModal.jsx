import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/index";

export default function SearchModal({ showSearch, setShowSearch }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // autofocus
  useEffect(() => {
    if (showSearch) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [showSearch]);

  // SEARCH BACKEND + FILTER
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const delay = setTimeout(() => {
      api
        .get(`/artists?q=${query}`)
        .then((res) => {
          const data = res.data.data || res.data;

          const mapped = data.map((a) => ({
            id: a.id,
            name: a.name,
            genre: a.genre || "K-Pop",
            image: a.image_url,
          }));

          const q = query.toLowerCase().trim();

          // EXACT MATCH
          const exact = mapped.find((a) => a.name.toLowerCase() === q);
          if (exact) {
            setResults([exact]);
            return;
          }

          // STARTS WITH
          const starts = mapped.filter((a) => a.name.toLowerCase().startsWith(q));
          if (starts.length > 0) {
            setResults(starts.slice(0, 5));
            return;
          }

          // FALLBACK
          const filtered = mapped.filter((a) => a.name.toLowerCase().includes(q));

          setResults(filtered.slice(0, 5));
        })
        .catch(() => setResults([]));
    }, 300);

    return () => clearTimeout(delay);
  }, [query]);

  return (
    <AnimatePresence>
      {showSearch && (
        <>
          {/* BACKDROP */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSearch(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(2,6,23,0.85)",
              backdropFilter: "blur(18px)",
              zIndex: 40,
            }}
          />

          {/* MODAL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            style={{
              position: "fixed",
              top: "100px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "520px",
              zIndex: 50,
            }}
          >
            <div
              style={{
                background: "#0f172a",
                borderRadius: 18,
                overflow: "hidden",
                border: "1px solid rgba(255,255,255,0.08)",
                boxShadow: "0 30px 80px rgba(0,0,0,0.8)",
              }}
            >
              {/* INPUT */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: 16,
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <Search size={18} color="#a855f7" />

                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari artist favorit kamu..."
                  style={{
                    flex: 1,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(168,85,247,0.3)",
                    padding: "9px 12px",
                    borderRadius: 10,
                    color: "#fff",
                    outline: "none",
                    boxShadow: "0 0 10px rgba(168,85,247,0.2)",
                  }}
                />

                {query && (
                  <button onClick={() => setQuery("")}>
                    <X size={16} color="#aaa" />
                  </button>
                )}
              </div>

              {/* RESULTS */}
              <div style={{ maxHeight: 360, overflowY: "auto" }}>
                <AnimatePresence>
                  {results.length > 0 && <p style={{ fontSize: 12, color: "#888", padding: "8px 12px" }}>Top Result</p>}

                  {results.map((a, i) => (
                    <motion.div
                      key={a.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        delay: i * 0.05,
                        type: "spring",
                        stiffness: 300,
                        damping: 25,
                      }}
                      whileHover={{
                        scale: 1.03,
                        backgroundColor: "rgba(168,85,247,0.12)",
                      }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        navigate(`/artists/${a.id}`);
                        setShowSearch(false);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: 12,
                        cursor: "pointer",
                        borderBottom: "1px solid rgba(255,255,255,0.05)",
                        borderRadius: 10,
                        margin: "4px 8px",
                      }}
                    >
                      {/* Avatar */}
                      <motion.img
                        src={a.image || `https://ui-avatars.com/api/?name=${a.name}`}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: i * 0.05 }}
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: "50%",
                          objectFit: "cover",
                          border: "2px solid rgba(168,85,247,0.4)",
                        }}
                      />

                      {/* Info */}
                      <div style={{ flex: 1 }}>
                        <p
                          style={{
                            color: "#fff",
                            margin: 0,
                            fontWeight: 600,
                          }}
                        >
                          {a.name}
                        </p>
                        <p
                          style={{
                            color: "#888",
                            fontSize: 12,
                            margin: 0,
                          }}
                        >
                          {a.genre}
                        </p>
                      </div>

                      {/* Arrow */}
                      <motion.div initial={{ x: -5, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} style={{ color: "#a855f7" }}>
                        →
                      </motion.div>
                    </motion.div>
                  ))}

                  {/* EMPTY */}
                  {query && results.length === 0 && (
                    <p
                      style={{
                        textAlign: "center",
                        padding: 24,
                        color: "#666",
                      }}
                    >
                      Tidak ditemukan
                    </p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}