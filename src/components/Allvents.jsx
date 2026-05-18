import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, CalendarDays, Search, Heart, ShoppingCart, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../api/index";

export default function AllEvents() {
  const navigate = useNavigate();

  const [concerts, setConcerts] = useState([]);

  // Input states (belum diapply)
  const [searchInput, setSearchInput] = useState("");
  const [countryInput, setCountryInput] = useState("All");
  const [monthInput, setMonthInput] = useState("All");
  const [categoryInput, setCategoryInput] = useState("All");

  // Applied states (yang beneran filter)
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("All");
  const [month, setMonth] = useState("All");
  const [category, setCategory] = useState("All");

  const [showToast, setShowToast] = useState(false);
  const [toastData, setToastData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const concertsPerPage = 8;

  const [favorites, setFavorites] = useState(
    JSON.parse(localStorage.getItem("favorites")) || []
  );

  useEffect(() => {
    api
      .get("/events")
      .then((res) => {
        setConcerts(res.data.data || []);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  // Ambil list country unik dari data
  const countries = ["All", ...Array.from(new Set(concerts.map((e) => e.country).filter(Boolean)))];

  const handleSearch = () => {
    setSearch(searchInput);
    setCountry(countryInput);
    setMonth(monthInput);
    setCategory(categoryInput);
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = () => {
    setSearchInput(""); setCountryInput("All"); setMonthInput("All"); setCategoryInput("All");
    setSearch(""); setCountry("All"); setMonth("All"); setCategory("All");
    setCurrentPage(1);
  };

  const isFilterActive = search || country !== "All" || month !== "All" || category !== "All";

  const toggleFavorite = (event) => {
    let updatedFavorites = [...favorites];
    const exists = updatedFavorites.find((item) => item.id === event.id);
    if (exists) {
      updatedFavorites = updatedFavorites.filter((item) => item.id !== event.id);
    } else {
      updatedFavorites.push(event);
    }
    setFavorites(updatedFavorites);
    localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
  };

  const addToCart = (event) => {
    const existingCart = JSON.parse(localStorage.getItem("cart")) || [];
    const newItem = {
      id: Date.now(),
      title: event.title,
      artist_name: event.artist?.name || "K-Pop Artist",
      image: event.image_url,
      city: event.location,
      country: "Indonesia",
      date: event.date,
      ticket_type: "VIP",
      price: Number(event.price),
      basePrice: Number(event.price),
      qty: 1,
      tickets: event.tickets || [],
      id_tiket: event.tickets?.find((t) => t.category === "VIP")?.id || null,
    };
    const updatedCart = [...existingCart, newItem];
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("cartUpdated"));
    window.dispatchEvent(new Event("openCart"));
    setToastData({ title: event.title, image: event.image_url });
    setShowToast(false);
    setTimeout(() => setShowToast(true), 10);
    setTimeout(() => setShowToast(false), 2600);
  };

  const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  const filteredConcerts = Array.isArray(concerts)
    ? concerts.filter((event) => {
        const matchSearch = event.title?.toLowerCase().includes(search.toLowerCase()) ||
          event.artist?.name?.toLowerCase().includes(search.toLowerCase());

        const matchCountry = country === "All" || event.country === country || event.location?.includes(country);

        const eventMonth = event.date ? MONTH_NAMES[new Date(event.date).getMonth()] : "";
        const matchMonth = month === "All" || eventMonth === month;

        const matchCategory = category === "All" || event.category === category || event.title?.includes(category);

        return matchSearch && matchCountry && matchMonth && matchCategory;
      })
    : [];

  const totalPages = Math.ceil(filteredConcerts.length / concertsPerPage);
  const startIndex = (currentPage - 1) * concertsPerPage;
  const endIndex = startIndex + concertsPerPage;
  const currentConcerts = filteredConcerts.slice(startIndex, endIndex);

  // Generate nomor halaman yang ditampilkan (max 5 angka)
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="bg-[#0b0b0f] min-h-screen text-white pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-6">

        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold mb-3">All Events</h1>
          <p className="text-gray-400">Discover upcoming concerts and world tours.</p>
        </div>

        {/* SEARCH + FILTER BAR */}
        <div className="flex flex-wrap items-center gap-3 mb-10 w-full">

          {/* Search Input */}
          <div className="flex items-center gap-2 bg-[#111118] border border-white/10 rounded-xl px-4 py-2.5 flex-1 min-w-[220px] focus-within:border-pink-500/50 transition-all">
            <Search size={16} className="text-gray-500 shrink-0" />
            <input
              type="text"
              placeholder="Search concerts, artists..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="bg-transparent outline-none w-full text-sm text-white placeholder:text-gray-600"
            />
          </div>

          {/* COUNTRY — dynamic */}
          <div className="relative">
            <select
              value={countryInput}
              onChange={(e) => setCountryInput(e.target.value)}
              className="appearance-none pl-4 pr-8 py-2.5 rounded-xl bg-[#111118] border border-white/10 text-sm text-white focus:border-pink-500/50 outline-none transition-all cursor-pointer hover:border-white/20"
            >
              {countries.map((c) => (
                <option key={c} value={c}>{c === "All" ? "All Countries" : c}</option>
              ))}
            </select>
            <ChevronRight size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 rotate-90 pointer-events-none" />
          </div>

          {/* MONTH */}
          <div className="relative">
            <select
              value={monthInput}
              onChange={(e) => setMonthInput(e.target.value)}
              className="appearance-none pl-4 pr-8 py-2.5 rounded-xl bg-[#111118] border border-white/10 text-sm text-white focus:border-pink-500/50 outline-none transition-all cursor-pointer hover:border-white/20"
            >
              <option value="All">All Months</option>
              {["January","February","March","April","May","June","July","August","September","October","November","December"].map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronRight size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 rotate-90 pointer-events-none" />
          </div>

          {/* CATEGORY */}
          <div className="relative">
            <select
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
              className="appearance-none pl-4 pr-8 py-2.5 rounded-xl bg-[#111118] border border-white/10 text-sm text-white focus:border-pink-500/50 outline-none transition-all cursor-pointer hover:border-white/20"
            >
              <option value="All">All Categories</option>
              <option value="World Tour">World Tour</option>
              <option value="Concert">Concert</option>
            </select>
            <ChevronRight size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 rotate-90 pointer-events-none" />
          </div>

          {/* SEARCH BUTTON */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSearch}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 transition-all shadow-md shadow-pink-500/20"
          >
            Search
          </motion.button>

          {/* RESET — muncul kalau ada filter aktif */}
          {isFilterActive && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleReset}
              className="px-4 py-2.5 rounded-xl text-sm text-gray-400 border border-white/10 hover:border-white/20 hover:text-white transition-all"
            >
              Reset
            </motion.button>
          )}

        </div>



        {/* EMPTY */}
        {filteredConcerts.length === 0 && (
          <div className="text-center text-gray-500 py-20">No concerts found</div>
        )}

        {/* GRID */}
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
          {currentConcerts.map((event, index) => {
            const isFavorite = favorites.some((item) => item.id === event.id);
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
                whileHover={{ y: -6 }}
                className="bg-[#111118] rounded-2xl overflow-hidden border border-white/5 hover:border-pink-500/40 transition-all relative"
              >
                {/* HEART */}
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  whileHover={{ scale: 1.1 }}
                  onClick={() => toggleFavorite(event)}
                  className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md"
                  style={{
                    background: "rgba(0,0,0,0.5)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <Heart
                    size={16}
                    className={
                      isFavorite ? "fill-pink-500 text-pink-500" : "text-white"
                    }
                  />
                </motion.button>

                {/* IMAGE */}
                <div className="overflow-hidden h-44">
                  <img
                    src={event.image_url}
                    alt={event.title}
                    className="w-full h-full object-cover hover:scale-110 transition duration-500"
                  />
                </div>

                {/* CONTENT */}
                <div className="p-4">
                  <p className="text-pink-400 text-xs mb-1">
                    {event.artist?.name || "K-Pop Artist"}
                  </p>
                  <h2 className="font-bold text-base mb-3 leading-snug line-clamp-1">
                    {event.title}
                  </h2>

                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-1.5">
                    <MapPin size={13} />
                    <span className="truncate">{event.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
                    <CalendarDays size={13} />
                    <span>
                      {new Date(event.date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-gray-500">Starting From</p>
                      <p className="text-pink-400 font-bold text-sm">
                        Rp {Number(event.price).toLocaleString("id-ID")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => addToCart(event)}
                        className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/10 bg-white/5 hover:bg-pink-500/20 transition"
                      >
                        <ShoppingCart size={15} />
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          navigate("/checkout", { state: event })
                        }
                        className="bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-2 rounded-lg text-xs font-medium"
                      >
                        Book Now
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── PAGINATION ── */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center mt-14">
            {/* Container pill */}
            <div className="inline-flex items-center gap-1 bg-[#111118] border border-white/8 rounded-2xl p-1.5">

              {/* PREV */}
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`
                  flex items-center gap-1 px-3 h-9 rounded-xl text-xs font-medium transition-all
                  ${currentPage === 1
                    ? "text-gray-700 cursor-not-allowed"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                  }
                `}
              >
                <ChevronLeft size={14} />
                Prev
              </motion.button>

              {/* DIVIDER */}
              <div className="w-px h-5 bg-white/10 mx-0.5" />

              {/* PAGE NUMBERS */}
              {getPageNumbers().map((page, idx) =>
                page === "..." ? (
                  <span
                    key={`dots-${idx}`}
                    className="w-9 h-9 flex items-center justify-center text-gray-600 text-xs select-none"
                  >
                    ···
                  </span>
                ) : (
                  <motion.button
                    key={page}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handlePageChange(page)}
                    className={`
                      w-9 h-9 rounded-xl text-xs font-semibold transition-all
                      ${currentPage === page
                        ? "bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-md shadow-pink-500/30"
                        : "text-gray-500 hover:text-white hover:bg-white/5"
                      }
                    `}
                  >
                    {page}
                  </motion.button>
                )
              )}

              {/* DIVIDER */}
              <div className="w-px h-5 bg-white/10 mx-0.5" />

              {/* NEXT */}
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`
                  flex items-center gap-1 px-3 h-9 rounded-xl text-xs font-medium transition-all
                  ${currentPage === totalPages
                    ? "text-gray-700 cursor-not-allowed"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                  }
                `}
              >
                Next
                <ChevronRight size={14} />
              </motion.button>

            </div>
          </div>
        )}
      </div>

      {/* TOAST */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.9 }}
            transition={{ duration: 0.4 }}
            className="fixed top-6 right-6 z-[9999]"
          >
            <div className="w-[360px] overflow-hidden rounded-3xl border border-white/10 bg-[#111]/90 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
              <div className="flex items-center gap-4 p-4">
                <div className="relative">
                  <img
                    src={toastData?.image}
                    alt=""
                    className="w-16 h-16 rounded-2xl object-cover"
                  />
                  <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center border-2 border-[#111]">
                    <Check size={14} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold text-sm">Added to Cart</p>
                  <p className="text-gray-400 text-sm truncate mt-1">
                    {toastData?.title}
                  </p>
                  <div className="mt-3 w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: 2.3, ease: "linear" }}
                      className="h-full bg-gradient-to-r from-pink-500 to-purple-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}