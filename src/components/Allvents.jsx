import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, CalendarDays, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../api/index";

export default function Allvents() {

  const navigate = useNavigate();

  const [concerts, setConcerts] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {

    api.get("/events")
      .then((res) => {

        // 🔥 FIX
        setConcerts(res.data.data || []);

      })
      .catch((err) => {
        console.log(err);
      });

  }, []);

  // 🔥 FILTER AMAN
  const filteredConcerts = Array.isArray(concerts)
    ? concerts.filter((event) =>
        event.title
          ?.toLowerCase()
          .includes(search.toLowerCase())
      )
    : [];

  return (
    <div className="bg-[#0b0b0f] min-h-screen text-white pt-28 pb-16">

      <div className="max-w-7xl mx-auto px-6">

        {/* HEADER */}
        <div className="mb-10">

          <h1 className="text-4xl font-bold mb-3">
            All Events
          </h1>

          <p className="text-gray-400">
            Discover upcoming concerts and world tours.
          </p>

        </div>

        {/* SEARCH */}
        <div className="relative mb-10">

          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            size={18}
          />

          <input
            type="text"
            placeholder="Search concert..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#111118] border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-pink-500 transition"
          />

        </div>

        {/* EMPTY */}
        {filteredConcerts.length === 0 && (
          <div className="text-center text-gray-500 py-20">
            No concerts found
          </div>
        )}

        {/* LIST */}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">

          {filteredConcerts.map((event, index) => (

            <motion.div
              key={event.id}
              initial={{
                opacity: 0,
                y: 40,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.5,
                delay: index * 0.08,
              }}
              whileHover={{
                y: -8,
              }}
              className="bg-[#111118] rounded-2xl overflow-hidden border border-white/5 hover:border-pink-500/40 transition"
            >

              {/* IMAGE */}
              <div className="overflow-hidden h-52">

                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-full h-full object-cover hover:scale-110 transition duration-500"
                />

              </div>

              {/* CONTENT */}
              <div className="p-5">

                {/* ARTIST */}
                <p className="text-pink-400 text-sm mb-1">
                  {event.artist?.name || "K-Pop Artist"}
                </p>

                {/* TITLE */}
                <h2 className="font-bold text-lg mb-3">
                  {event.title}
                </h2>

                {/* LOCATION */}
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">

                  <MapPin size={16} />

                  <span>
                    {event.location}
                  </span>

                </div>

                {/* DATE */}
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">

                  <CalendarDays size={16} />

                  <span>
                    {new Date(event.date).toLocaleDateString(
                      "id-ID",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </span>

                </div>

                {/* PRICE */}
                <div className="flex items-center justify-between">

                  <div>

                    <p className="text-xs text-gray-500">
                      Starting From
                    </p>

                    <p className="text-pink-400 font-bold">
                      Rp{" "}
                      {Number(event.price).toLocaleString(
                        "id-ID"
                      )}
                    </p>

                  </div>

                  {/* BUTTON */}
                  <motion.button
                    whileHover={{
                      scale: 1.05,
                    }}
                    whileTap={{
                      scale: 0.95,
                    }}
                    onClick={() =>
                      navigate("/checkout", {
                        state: event,
                      })
                    }
                    className="bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-2 rounded-lg text-sm"
                  >
                    Book Now
                  </motion.button>

                </div>

              </div>

            </motion.div>

          ))}

        </div>

      </div>

    </div>
  );
}