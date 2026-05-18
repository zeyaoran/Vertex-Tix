import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/index";

export default function Artist() {
  const navigate = useNavigate();

  const [artists, setArtists] = useState([]);

  useEffect(() => {
    api
      .get("/artists")
      .then((res) => {
        setArtists(res.data.data || []);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  // tampilkan cuma 8 artist
  const visibleArtists = artists.slice(0, 9);

  return (
    <div className="bg-[#0b0b0f] text-white py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }} className="text-2xl font-bold">
            Top Artists
          </motion.h2>

          <motion.span whileHover={{ x: 5 }} onClick={() => navigate("/artists")} className="text-sm text-purple-400 cursor-pointer hover:text-pink-400 transition">
            View All
          </motion.span>
        </div>

        {/* LIST */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={{
            hidden: {},
            show: {
              transition: {
                staggerChildren: 0.12,
              },
            },
          }}
          className="flex gap-8 overflow-x-auto pb-4 scrollbar-hide"
        >
          {visibleArtists.map((artist) => (
            <motion.div
              key={artist.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              whileHover={{
                y: -8,
              }}
              viewport={{ once: true }}
              onClick={() =>
                navigate(`/artists/${artist.id}`, {
                  state: artist,
                })
              }
              className="flex flex-col items-center gap-3 min-w-[100px] group cursor-pointer"
            >
              {/* AVATAR */}
              <motion.div
                whileHover={{
                  rotate: 2,
                  scale: 1.05,
                  boxShadow: "0 0 35px rgba(236,72,153,0.45)",
                }}
                transition={{ duration: 0.3 }}
                className="
                  w-24
                  h-24
                  p-[3px]
                  rounded-full
                  overflow-hidden
                  bg-gradient-to-r
                  from-purple-500
                  to-pink-500
                  flex
                  items-center
                  justify-center
                "
              >
                <div className="w-full h-full bg-[#0b0b0f] p-[3px] rounded-full overflow-hidden">
                  <img
                    src={artist.image_url}
                    alt={artist.name}
                    className="
                      w-full
                      h-full
                      rounded-full
                      object-cover
                      aspect-square
                      group-hover:scale-110
                      transition
                      duration-500
                    "
                  />
                </div>
              </motion.div>

              {/* NAME */}
              <motion.p
                initial={{ opacity: 0.7 }}
                whileHover={{
                  scale: 1.05,
                }}
                className="text-sm font-semibold text-white text-center transition"
              >
                {artist.name}
              </motion.p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
