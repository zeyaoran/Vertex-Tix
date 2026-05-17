import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { Search, ShoppingCart, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ProfileMenu from "./ProfileMenu";

export default function Navbar() {
  const [showSearch, setShowSearch] = useState(false);
  const [showCart, setShowCart] = useState(false);

  // CART STATE
  const [cartItems, setCartItems] = useState([]);

  // LOAD CART
  useEffect(() => {
    const loadCart = () => {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];

      setCartItems(cart);
    };

    loadCart();

    // auto refresh cart
    window.addEventListener("storage", loadCart);

    return () => {
      window.removeEventListener("storage", loadCart);
    };
  }, []);

  // TOTAL BADGE
  const cartCount = cartItems.length;

  return (
    <>
      {/* NAVBAR */}
      <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 w-full flex justify-center px-4">
        <div
          className="
            flex items-center justify-between
            w-[85%] max-w-5xl
            px-10 py-4
            rounded-full
            bg-white/10 backdrop-blur-xl
            border border-white/20
            shadow-[0_0_30px_rgba(168,85,247,0.25)]
          "
        >
          {/* LOGO */}
          <h1 className="font-bold text-lg tracking-wide">Vertex Tix</h1>

          {/* MENU */}
          <div className="hidden md:flex items-center gap-10">
            <NavLink to="/home">
              {({ isActive }) => (
                <div className="relative pb-1 cursor-pointer">
                  <span
                    className={`
                      transition
                      ${isActive ? "text-white" : "text-gray-300"}
                      hover:text-purple-400
                    `}
                  >
                    Explore
                  </span>

                  <span
                    className={`
                      absolute left-0 -bottom-1
                      h-[2px] w-full
                      bg-gradient-to-r
                      from-purple-500 to-pink-500
                      transform transition-all duration-300
                      ${isActive ? "scale-x-100" : "scale-x-0"}
                      origin-left
                    `}
                  />
                </div>
              )}
            </NavLink>

            <NavLink to="/events">
              {({ isActive }) => (
                <div className="relative pb-1 cursor-pointer">
                  <span
                    className={`
                      transition
                      ${isActive ? "text-white" : "text-gray-300"}
                      hover:text-purple-400
                    `}
                  >
                    Events
                  </span>

                  <span
                    className={`
                      absolute left-0 -bottom-1
                      h-[2px] w-full
                      bg-gradient-to-r
                      from-purple-500 to-pink-500
                      transform transition-all duration-300
                      ${isActive ? "scale-x-100" : "scale-x-0"}
                      origin-left
                    `}
                  />
                </div>
              )}
            </NavLink>

            <NavLink to="/artists">
              {({ isActive }) => (
                <div className="relative pb-1 cursor-pointer">
                  <span
                    className={`
                      transition
                      ${isActive ? "text-white" : "text-gray-300"}
                      hover:text-purple-400
                    `}
                  >
                    Artists
                  </span>

                  <span
                    className={`
                      absolute left-0 -bottom-1
                      h-[2px] w-full
                      bg-gradient-to-r
                      from-purple-500 to-pink-500
                      transform transition-all duration-300
                      ${isActive ? "scale-x-100" : "scale-x-0"}
                      origin-left
                    `}
                  />
                </div>
              )}
            </NavLink>

            <NavLink to="/mytickets">
              {({ isActive }) => (
                <div className="relative pb-1 cursor-pointer">
                  <span
                    className={`
                      transition
                      ${isActive ? "text-white" : "text-gray-300"}
                      hover:text-purple-400
                    `}
                  >
                    My Tickets
                  </span>

                  <span
                    className={`
                      absolute left-0 -bottom-1
                      h-[2px] w-full
                      bg-gradient-to-r
                      from-purple-500 to-pink-500
                      transform transition-all duration-300
                      ${isActive ? "scale-x-100" : "scale-x-0"}
                      origin-left
                    `}
                  />
                </div>
              )}
            </NavLink>
          </div>

          {/* ICONS */}
          <div className="flex items-center gap-5">
            {/* SEARCH */}
            <button
              onClick={() => setShowSearch(true)}
              className="
                hover:scale-110
                transition
                relative
              "
            >
              <Search className="cursor-pointer" />
            </button>

            {/* CART */}
            <button
              onClick={() => setShowCart(true)}
              className="
                hover:scale-110
                transition
                relative
              "
            >
              <ShoppingCart className="cursor-pointer" />

              {/* BADGE */}
              {cartCount > 0 && (
                <span
                  className="
                    absolute -top-2 -right-2
                    w-5 h-5
                    rounded-full
                    bg-pink-500
                    text-[10px]
                    flex items-center justify-center
                    text-white font-bold
                  "
                >
                  {cartCount}
                </span>
              )}
            </button>

            <ProfileMenu />
          </div>
        </div>
      </div>

      {/* SEARCH MODAL */}
      <AnimatePresence>
        {showSearch && (
          <>
            {/* BACKDROP */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSearch(false)}
              className="
                fixed inset-0
                bg-black/50
                backdrop-blur-sm
                z-40
              "
            />

            {/* MODAL */}
            <motion.div
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="
                fixed top-28 left-1/2
                -translate-x-1/2
                z-50
                w-[90%] max-w-2xl
              "
            >
              <div
                className="
                  bg-[#111]/90
                  backdrop-blur-2xl
                  border border-white/10
                  rounded-3xl
                  p-5
                  shadow-[0_0_40px_rgba(168,85,247,0.2)]
                "
              >
                <div className="flex items-center gap-4">
                  <Search className="text-gray-400" />

                  <input
                    type="text"
                    placeholder="Search artist, concert..."
                    className="
                      bg-transparent
                      outline-none
                      w-full
                      text-white
                      placeholder:text-gray-500
                    "
                  />

                  <button onClick={() => setShowSearch(false)}>
                    <X className="text-gray-400" />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* CART DRAWER */}
      <AnimatePresence>
        {showCart && (
          <>
            {/* BACKDROP */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCart(false)}
              className="
                fixed inset-0
                bg-black/50
                backdrop-blur-sm
                z-40
              "
            />

            {/* DRAWER */}
            <motion.div
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              transition={{ duration: 0.3 }}
              className="
                fixed right-0 top-0
                h-screen w-full sm:w-[400px]
                bg-[#111]/95
                backdrop-blur-2xl
                border-l border-white/10
                z-50
                p-6
                overflow-y-auto
              "
            >
              {/* HEADER */}
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Your Cart</h2>

                <button onClick={() => setShowCart(false)}>
                  <X />
                </button>
              </div>

              {/* EMPTY */}
              {cartItems.length === 0 && (
                <div className="mt-20 text-center">
                  <p className="text-gray-400">Your cart is empty 😢</p>
                </div>
              )}

              {/* ITEMS */}
              <div className="mt-8 space-y-4">
                {cartItems.map((item, index) => (
                  <div
                    key={index}
                    className="
                      bg-white/5
                      border border-white/10
                      rounded-2xl
                      p-4
                      flex items-center gap-4
                      hover:bg-white/10
                      transition
                    "
                  >
                    {/* IMAGE */}
                    <img
                      src={item.image}
                      alt={item.title}
                      className="
                        w-20 h-20
                        object-cover
                        rounded-xl
                      "
                    />

                    {/* INFO */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{item.title}</h3>

                      <p className="text-sm text-gray-400">
                        {item.city}, {item.country}
                      </p>

                      <div className="flex items-center justify-between mt-3">
                        <p className="text-pink-400 font-semibold text-lg">Rp {Number(item.price).toLocaleString("id-ID")}</p>

                        <div
                          className="
      flex items-center gap-3
      bg-pink-500/20
      border border-pink-500/30
      px-3 py-1
      rounded-full
    "
                        >
                          <span className="text-sm text-gray-300">Qty</span>

                          <span className="font-bold text-pink-300 text-lg">{item.qty || 1}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* FOOTER */}
              {cartItems.length > 0 && (
                <button
                  className="
                    w-full mt-8
                    py-4
                    rounded-2xl
                    bg-gradient-to-r
                    from-purple-500 to-pink-500
                    font-semibold
                    hover:scale-[1.02]
                    transition
                    duration-300
                    shadow-[0_0_30px_rgba(168,85,247,0.4)]
                  "
                >
                  Checkout Now
                </button>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
