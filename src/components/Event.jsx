import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

import { MapPin, CalendarDays } from "lucide-react";

import api from "../api/index";

export default function Event() {

  const navigate = useNavigate();

  const [events, setEvents] = useState([]);

  useEffect(() => {

    api.get("/events")
      .then((res) => {

        console.log(res.data);

        setEvents(res.data.data || []);
      })
      .catch((err) => {
        console.log(err);
      });

  }, []);

  return (
    <div className="bg-[#0b0b0f] text-white py-16">

      <div className="max-w-7xl mx-auto px-6">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-8">

          <h2 className="text-2xl font-bold">
            Popular Events
          </h2>

          <span
            onClick={() => navigate("/events")}
            className="text-sm text-purple-400 cursor-pointer hover:underline"
          >
            View All
          </span>
        </div>

        {/* LIST */}
        <div className="space-y-4">

          {events.slice(0, 3).map((event, index) => (

            <motion.div
              key={event.id}
              initial={{
                opacity: 0,
                y: 30,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.5,
                delay: index * 0.15,
              }}
              viewport={{ once: true }}
              whileHover={{
                y: -4,
              }}
              className="flex items-center justify-between bg-[#111118] p-4 rounded-xl cursor-pointer hover:-translate-y-2 hover:shadow-[0_0_40px_rgba(236,72,153,0.6)] transition duration-300 group"
            >

              {/* LEFT */}
              <div className="flex items-center gap-4">

                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-16 h-16 rounded-lg object-cover transition duration-500 group-hover:scale-110"
                />

                <div>

                  <p className="font-semibold">
                    {event.title}
                  </p>

                  <p className="text-pink-400 text-sm">
                    {event.artist?.name}
                  </p>

                  <div className="text-sm text-gray-400 flex gap-4 mt-1">

                    <div className="flex items-center gap-1">
                      <MapPin
                        size={16}
                        className="text-purple-400"
                      />

                      <span>
                        {event.location}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <CalendarDays
                        size={16}
                        className="text-pink-400"
                      />

                      <span>
                        {new Date(event.date)
                          .toLocaleDateString("id-ID")}
                      </span>
                    </div>

                  </div>
                </div>
              </div>

              {/* RIGHT */}
              <div className="flex items-center gap-6">

                <p className="text-pink-400 font-semibold text-sm text-right">
                  From <br />

                  Rp{" "}
                  {Number(event.price || 0)
                    .toLocaleString("id-ID")}
                </p>

                {/* BUTTON */}
                <motion.button
                  whileHover={{
                    scale: 1.05,
                    boxShadow:
                      "0 0 20px rgba(236,72,153,0.4)",
                  }}
                  whileTap={{
                    scale: 0.95,
                  }}
                  onClick={() =>
                    navigate("/checkout", {
                      state: event,
                    })
                  }
                  className="bg-gradient-to-r from-purple-400 to-pink-400 px-4 py-2 rounded-lg text-sm hover:opacity-90 transition"
                >
                  Book Now
                </motion.button>
              </div>

            </motion.div>
          ))}

        </div>

      </div>
    </div>
  );
}