import { useState, useEffect } from "react";
import {
  Heart,
  Camera,
  PlayCircle,
  MessageCircle,
  Music2,
} from "lucide-react";

import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import api from "../api/index";

export default function Artists() {

  const [artistsData, setArtistsData] = useState([]);
  const [selected, setSelected] = useState(null);

  const navigate = useNavigate();
  const { id: artistId } = useParams();

  useEffect(() => {
    api
      .get("/artists")
      .then((res) => {

        const backendData = res.data.data.map((artist) => ({
          id: artist.id,
          name: artist.name,
          desc: artist.description,

          avatar: artist.image_url,
          banner: artist.image_url,
          concert: artist.image_url,

          events: artist.events || [],
        }));

        setArtistsData(backendData);

        if (backendData.length > 0) {
          const selectedArtist = backendData.find((artist) => String(artist.id) === String(artistId));
          setSelected(selectedArtist || backendData[0]);
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }, [artistId]);

  if (!selected) {
    return (
      <div className="bg-[#0b0b0f] min-h-screen flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-[#0b0b0f] text-white min-h-screen pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">

        {/* LEFT */}
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold">
            Artists
          </h2>

          <p className="text-gray-400 text-sm mb-6">
            Discover your favorite K-Pop artists.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">

            {artistsData.map((artist) => (
              <motion.div
                key={artist.id}
                whileHover={{
                  y: -6,
                  scale: 1.05,
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelected(artist);
                  navigate(`/artists/${artist.id}`);
                }}
                className="flex flex-col items-center gap-2 cursor-pointer group"
              >

                {/* AVATAR */}
                <div
                  className={`p-[3px] rounded-full ${
                    selected.id === artist.id
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 shadow-[0_0_25px_rgba(236,72,153,0.45)]"
                      : "bg-white/10"
                  }`}
                >
                  <div className="bg-[#0b0b0f] p-[3px] rounded-full">
                    <img
                      src={artist.avatar}
                      alt={artist.name}
                      className="w-20 h-20 rounded-full object-cover group-hover:scale-110 transition duration-500"
                    />
                  </div>
                </div>

                <p className="text-xs text-center">
                  {artist.name}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div className="bg-[#111118] rounded-2xl overflow-hidden relative">

          {/* BG */}
          <div className="relative h-40 overflow-hidden">

            <AnimatePresence mode="wait">
              <motion.img
                key={selected.banner}
                src={selected.banner}
                initial={{
                  opacity: 0,
                  scale: 1.1,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>

            <div className="absolute inset-0 bg-gradient-to-t from-[#111118] to-transparent"></div>
          </div>

          {/* CONTENT */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.name}
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="p-6"
            >

              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold">
                    {selected.name}
                  </h3>

                  <p className="text-xs text-gray-400">
                    K-Pop • World Artist
                  </p>
                </div>

                <motion.div
                  whileHover={{
                    scale: 1.2,
                  }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Heart className="cursor-pointer hover:text-pink-400 transition" />
                </motion.div>
              </div>

              <p className="text-sm text-gray-300 mt-4 leading-relaxed">
                {selected.desc}
              </p>

              {/* SOCIAL */}
              <div className="flex gap-3 mt-4">

                <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-pointer hover:bg-pink-500 hover:scale-110 transition duration-300">
                  <Camera size={16} />
                </div>

                <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-pointer hover:bg-red-500 hover:scale-110 transition duration-300">
                  <PlayCircle size={16} />
                </div>

                <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-pointer hover:bg-sky-500 hover:scale-110 transition duration-300">
                  <MessageCircle size={16} />
                </div>

                <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-pointer hover:bg-purple-500 hover:scale-110 transition duration-300">
                  <Music2 size={16} />
                </div>
              </div>

              {/* UPCOMING */}
              <div className="mt-6">

                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-sm font-semibold">
                    Upcoming Concerts
                  </h4>
                </div>

                <div className="space-y-3">

                  {selected.events.length > 0 ? (
                    selected.events.map((event) => (

                      <motion.div
                        key={event.id}
                        whileHover={{
                          x: 5,
                          scale: 1.02,
                        }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() =>
                          navigate("/checkout", {
                            state: {
                              id: event.id,
                              artist: selected.name,
                              image: event.image_url,
                              title: event.title,
                              location: event.location,
                              date: event.date,
                              price: event.price,
                              tickets: event.tickets || [],
                            },
                          })
                        }
                        className="flex gap-3 items-center cursor-pointer bg-white/5 hover:bg-white/10 p-2 rounded-xl transition duration-300"
                      >

                        <img
                          src={event.image_url}
                          alt={event.title}
                          className="w-14 h-14 rounded-lg object-cover"
                        />

                        <div className="text-xs flex-1">

                          <p className="font-semibold">
                            {event.title}
                          </p>

                          <p className="text-gray-400">
                            {event.location}
                          </p>

                          <p className="text-pink-400">
                            From Rp{" "}
                            {Number(event.price).toLocaleString("id-ID")}
                          </p>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      No upcoming concerts
                    </p>
                  )}

                </div>
              </div>

            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
