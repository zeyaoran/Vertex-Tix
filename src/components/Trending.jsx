import { useState, useEffect } from "react";
import { Heart, MapPin, Calendar, Search, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import api from "../api/index";

export default function Trending() {
  const navigate = useNavigate();

  const [concerts, setConcerts] = useState([]);

  // Input states (belum diapply)
  const [searchInput, setSearchInput] = useState("");
  const [countryInput, setCountryInput] = useState("All");
  const [monthInput, setMonthInput] = useState("All");
  const [categoryInput, setCategoryInput] = useState("All");

  // Applied states (yang beneran nyaring)
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("All");
  const [month, setMonth] = useState("All");
  const [category, setCategory] = useState("All");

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

  // Country dynamic dari data
  const countries = ["All", ...Array.from(new Set(concerts.map((e) => e.country).filter(Boolean)))];

  const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const handleSearch = () => {
    setSearch(searchInput);
    setCountry(countryInput);
    setMonth(monthInput);
    setCategory(categoryInput);
  };

  const handleReset = () => {
    setSearchInput("");
    setCountryInput("All");
    setMonthInput("All");
    setCategoryInput("All");
    setSearch("");
    setCountry("All");
    setMonth("All");
    setCategory("All");
  };

  const isFilterActive = search || country !== "All" || month !== "All" || category !== "All";

  const filteredConcerts = concerts.filter((item) => {
    const matchSearch = item.title?.toLowerCase().includes(search.toLowerCase()) || item.artist?.name?.toLowerCase().includes(search.toLowerCase());

    const matchCountry = country === "All" || item.country === country || item.location?.includes(country);

    const eventMonth = item.date ? MONTH_NAMES[new Date(item.date).getMonth()] : "";
    const matchMonth = month === "All" || eventMonth === month;

    const matchCategory = category === "All" || item.category === category || item.title?.includes(category);

    return matchSearch && matchCountry && matchMonth && matchCategory;
  });

  return (
    <div className="bg-[#0b0b0f] text-white py-16">
      <div className="max-w-7xl mx-auto px-6">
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
                <option key={c} value={c}>
                  {c === "All" ? "All Countries" : c}
                </option>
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
              {MONTH_NAMES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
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

        {/* TITLE */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Trending Concerts</h2>
          <span onClick={() => navigate("/events")} className="text-sm text-purple-400 cursor-pointer hover:text-pink-400 transition">
            View All
          </span>
        </div>

        {/* CARDS */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.15 } },
          }}
          className="grid md:grid-cols-4 gap-6"
        >
          {filteredConcerts.slice(0, 4).map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              whileHover={{ y: -10, scale: 1.02 }}
              className="relative h-80 rounded-2xl overflow-hidden group transition duration-300 hover:shadow-[0_0_30px_rgba(236,72,153,0.4)]"
            >
              {/* IMAGE */}
              <img src={item.image_url} alt={item.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition duration-700 ease-out" />

              {/* OVERLAY */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />

              {/* TAG */}
              <span className="absolute top-3 left-3 bg-pink-500 text-xs px-3 py-1 rounded-full">HOT</span>

              {/* HEART */}
              <div className="absolute top-3 right-3 bg-white/10 backdrop-blur-md p-2 rounded-full">
                <Heart size={16} className="text-white" />
              </div>

              {/* CONTENT */}
              <div className="absolute bottom-0 p-5 w-full">
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="text-sm text-pink-400 mb-2">{item.artist?.name}</p>

                <p className="flex items-center gap-2 text-sm text-gray-300 mt-2">
                  <MapPin size={14} className="text-pink-400" />
                  {item.location}
                </p>

                <p className="flex items-center gap-2 text-sm text-gray-400">
                  <Calendar size={14} />
                  {new Date(item.date).toLocaleDateString("id-ID")}
                </p>

                <div className="flex items-center justify-between mt-4">
                  <p className="text-pink-400 font-semibold">From Rp {Number(item.price || 0).toLocaleString("id-ID")}</p>

                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(236,72,153,0.5)" }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate("/checkout", { state: item })}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-500 text-white text-sm font-semibold shadow-lg shadow-pink-500/30 transition duration-300"
                  >
                    Book Now
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* EMPTY */}
        {filteredConcerts.length === 0 && <p className="text-center text-gray-400 mt-10">No concerts found 😢</p>}
      </div>
    </div>
  );
}
