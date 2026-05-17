import { useState, useEffect } from "react";
import {
  Heart,
  MapPin,
  Calendar,
  Search,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import api from "../api/index";

export default function Trending() {

  const navigate = useNavigate();

  const [concerts, setConcerts] = useState([]);

  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("All");
  const [date, setDate] = useState("All");
  const [category, setCategory] = useState("All");

  useEffect(() => {

    api.get("/events")
      .then((res) => {

        console.log(res.data);

        setConcerts(res.data.data || []);
      })
      .catch((err) => {
        console.log(err);
      });

  }, []);

  const filteredConcerts = concerts.filter((item) => {

    const matchSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.artist?.name?.toLowerCase().includes(search.toLowerCase());

    const matchCountry =
      country === "All" ||
      item.location?.includes(country);

    const eventMonth = new Date(item.date)
      .toLocaleString("en-US", {
        month: "long",
      });

    const matchDate =
      date === "All" ||
      eventMonth === date;

    const matchCategory =
      category === "All" ||
      item.category === category;

    return (
      matchSearch &&
      matchCountry &&
      matchDate &&
      matchCategory
    );
  });

  return (
    <div className="bg-[#0b0b0f] text-white py-16">

      <div className="max-w-7xl mx-auto px-6">

        {/* SEARCH */}
        <div className="flex flex-wrap items-center gap-4 mb-10 w-full">

          <div className="flex items-center bg-white/5 border border-white/10 rounded-lg px-3 flex-1 min-w-[250px]">

            <Search
              size={18}
              className="text-gray-400 mr-2"
            />

            <input
              type="text"
              placeholder="Search concerts, artists..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="bg-transparent outline-none w-full py-2 text-sm text-white"
            />
          </div>

          {/* COUNTRY */}
          <select
            value={country}
            onChange={(e) =>
              setCountry(e.target.value)
            }
            className="px-4 py-2 rounded-lg bg-[#1a1a22] border border-white/10 text-white"
          >
            <option value="All">
              All Countries
            </option>

            <option value="Korea">
              Korea
            </option>

            <option value="Japan">
              Japan
            </option>

            <option value="Indonesia">
              Indonesia
            </option>
          </select>

          {/* MONTH */}
          <select
            value={date}
            onChange={(e) =>
              setDate(e.target.value)
            }
            className="px-4 py-2 rounded-lg bg-[#1a1a22] border border-white/10 text-white"
          >
            <option value="All">
              All Months
            </option>

            <option value="March">
              March
            </option>

            <option value="April">
              April
            </option>

            <option value="May">
              May
            </option>

            <option value="June">
              June
            </option>

            <option value="July">
              July
            </option>

            <option value="August">
              August
            </option>
          </select>

          {/* CATEGORY */}
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value)
            }
            className="px-4 py-2 rounded-lg bg-[#1a1a22] border border-white/10 text-white"
          >
            <option value="All">
              All Categories
            </option>

            <option value="World Tour">
              World Tour
            </option>

            <option value="Concert">
              Concert
            </option>
          </select>

          <button className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 transition">
            Search
          </button>
        </div>

        {/* TITLE */}
        <div className="flex justify-between items-center mb-6">

          <h2 className="text-2xl font-bold">
            Trending Concerts
          </h2>

          <span
            onClick={() => navigate("/events")}
            className="text-sm text-purple-400 cursor-pointer hover:text-pink-400 transition"
          >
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
            show: {
              transition: {
                staggerChildren: 0.15,
              },
            },
          }}
          className="grid md:grid-cols-4 gap-6"
        >

          {filteredConcerts.slice(0, 4).map((item) => (

            <motion.div
              key={item.id}
              initial={{
                opacity: 0,
                y: 40,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{ once: true }}
              transition={{
                duration: 0.5,
              }}
              whileHover={{
                y: -10,
                scale: 1.02,
              }}
              className="relative h-80 rounded-2xl overflow-hidden group transition duration-300 hover:shadow-[0_0_30px_rgba(236,72,153,0.4)]"
            >

              {/* IMAGE */}
              <img
                src={item.image_url}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition duration-700 ease-out"
              />

              {/* OVERLAY */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent"></div>

              {/* TAG */}
              <span className="absolute top-3 left-3 bg-pink-500 text-xs px-3 py-1 rounded-full">
                HOT
              </span>

              {/* HEART */}
              <div className="absolute top-3 right-3 bg-white/10 backdrop-blur-md p-2 rounded-full">
                <Heart
                  size={16}
                  className="text-white"
                />
              </div>

              {/* CONTENT */}
              <div className="absolute bottom-0 p-5 w-full">

                <h3 className="text-lg font-bold">
                  {item.title}
                </h3>

                <p className="text-sm text-pink-400 mb-2">
                  {item.artist?.name}
                </p>

                <p className="flex items-center gap-2 text-sm text-gray-300 mt-2">
                  <MapPin
                    size={14}
                    className="text-pink-400"
                  />

                  {item.location}
                </p>

                <p className="flex items-center gap-2 text-sm text-gray-400">

                  <Calendar size={14} />

                  {new Date(item.date).toLocaleDateString("id-ID")}
                </p>

                <div className="flex items-center justify-between mt-4">

                  <p className="text-pink-400 font-semibold">
                    From Rp{" "}
                    {Number(item.price || 0).toLocaleString("id-ID")}
                  </p>

                  <motion.button
                    whileHover={{
                      scale: 1.05,
                      boxShadow:
                        "0 0 25px rgba(236,72,153,0.5)",
                    }}
                    whileTap={{
                      scale: 0.95,
                    }}
                    onClick={() =>
                      navigate("/checkout", {
                        state: item,
                      })
                    }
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
        {filteredConcerts.length === 0 && (
          <p className="text-center text-gray-400 mt-10">
            No concerts found 😢
          </p>
        )}

      </div>
    </div>
  );
}