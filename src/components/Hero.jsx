import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import bgHero from "../assets/Hero.png";

export default function Hero() {
  const navigate = useNavigate();

  return (
    <div className="relative h-screen flex items-center text-white overflow-hidden">

      {/* BACKGROUND IMAGE */}
      <motion.img
        src={bgHero}
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 8 }}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* OVERLAY */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-purple-900/70 to-transparent"></div>

      {/* GLOW EFFECT */}
      <div className="absolute w-[500px] h-[500px] bg-pink-500/20 blur-[120px] rounded-full top-20 left-20 animate-pulse"></div>

      {/* CONTENT */}
      <div className="relative z-10 max-w-7xl px-20">

        {/* TITLE */}
        <motion.h1
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-5xl md:text-7xl font-extrabold leading-tight"
        >
          Find Your Next <br />

          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-pink-500 bg-clip-text text-transparent">
            K-Pop Concert
          </span>
        </motion.h1>

        {/* DESC */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="mt-5 text-gray-300 text-lg max-w-xl"
        >
          Discover upcoming concerts and experience your favorite idols live with unforgettable moments and exclusive tickets.
        </motion.p>

        {/* BUTTON */}
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          whileHover={{
            scale: 1.05,
            boxShadow: "0px 0px 30px rgba(236,72,153,0.6)",
          }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/events")}
          className="mt-8 px-8 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold shadow-lg shadow-pink-500/30 transition"
        >
          Explore Events
        </motion.button>

      </div>
    </div>
  );
}