import { Music4 } from "lucide-react";
import { motion } from "framer-motion";

export default function LoadingScreen({
  title = "Opening Vertex Tix",
  subtitle = "Preparing your concert pass...",
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050509] px-6 text-white">
      <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-pink-500/25 blur-[130px]" />
      <div className="absolute -bottom-40 -right-24 h-[460px] w-[460px] rounded-full bg-purple-600/25 blur-[140px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06),transparent_38%)]" />

      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="relative flex w-full max-w-md flex-col items-center rounded-[34px] border border-white/10 bg-white/[0.06] p-8 text-center shadow-[0_0_80px_rgba(236,72,153,0.18)] backdrop-blur-2xl"
      >
        <div className="relative mb-7 flex h-24 w-24 items-center justify-center">
          <motion.div
            className="absolute inset-0 rounded-full border border-pink-300/40"
            animate={{ scale: [1, 1.25, 1], opacity: [0.9, 0.25, 0.9] }}
            transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute inset-2 rounded-full border border-purple-300/40"
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 shadow-[0_0_35px_rgba(236,72,153,0.45)]">
            <Music4 size={30} />
          </div>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-pink-300">
          Vertex Tix
        </p>
        <h1 className="mt-3 text-3xl font-black">{title}</h1>
        <p className="mt-3 text-sm text-gray-300">{subtitle}</p>

        <div className="mt-8 flex gap-2">
          {[0, 1, 2].map((item) => (
            <motion.span
              key={item}
              className="h-2.5 w-2.5 rounded-full bg-pink-300"
              animate={{ y: [0, -8, 0], opacity: [0.35, 1, 0.35] }}
              transition={{
                duration: 0.85,
                repeat: Infinity,
                delay: item * 0.14,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
