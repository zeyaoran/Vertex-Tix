import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SearchModal({ showSearch, setShowSearch }) {
  return (
    <AnimatePresence>
      {showSearch && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSearch(false)}
            className="
              fixed inset-0
              bg-black/60
              z-40
            "
          />

          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="
              fixed top-32 left-1/2
              -translate-x-1/2
              z-50
              w-[90%] max-w-2xl
            "
          >
            <div
              className="
                bg-[#111]/95
                backdrop-blur-2xl
                border border-white/10
                rounded-3xl
                p-6
              "
            >
              <div className="flex items-center gap-4">
                <Search />

                <input
                  type="text"
                  placeholder="Search concert..."
                  className="
                    bg-transparent
                    outline-none
                    w-full
                  "
                />

                <button onClick={() => setShowSearch(false)}>
                  <X />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
