import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { Search, ShoppingCart, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import ConfirmDialog from "./ConfirmDialog";
import ProfileMenu from "./ProfileMenu";

export default function Navbar() {
  const [showSearch, setShowSearch] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [confirmClearCart, setConfirmClearCart] = useState(false);

  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const loadCart = () => {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];

      setCartItems(cart);
    };

    loadCart();

    const handleCartUpdate = () => {
      loadCart();
    };

    window.addEventListener("storage", loadCart);

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("storage", loadCart);

      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, []);

  const cartCount = cartItems.reduce((total, item) => total + (item.qty || 1), 0);

  return (
    <>
      <ConfirmDialog
        open={confirmClearCart}
        title="Clear cart?"
        message="All items in the cart will be removed. This action cannot be undone."
        confirmText="Clear"
        cancelText="Cancel"
        onConfirm={() => {
          localStorage.removeItem("cart");
          setCartItems([]);
          setConfirmClearCart(false);
          window.dispatchEvent(new Event("cartUpdated"));
          toast.success("Cart cleared successfully.");
        }}
        onCancel={() => setConfirmClearCart(false)}
      />

      <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 w-full flex justify-center">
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
          {/* Logo */}
          <h1 className="font-bold text-lg tracking-wide">Vertex Tix</h1>

          {/* Menu */}
          <div className="flex items-center gap-10">
            <NavLink to="/home">
              {({ isActive }) => (
                <div className="relative pb-1 cursor-pointer">
                  <span className={`transition ${isActive ? "text-white" : "text-gray-300"} hover:text-purple-400`}>Explore</span>

                  <span className={`absolute left-0 -bottom-1 h-[2px] w-full bg-gradient-to-r from-purple-500 to-pink-500 transform transition-all duration-300 ${isActive ? "scale-x-100" : "scale-x-0"} origin-left`} />
                </div>
              )}
            </NavLink>

            <NavLink to="/events">
              {({ isActive }) => (
                <div className="relative pb-1 cursor-pointer">
                  <span className={`transition ${isActive ? "text-white" : "text-gray-300"} hover:text-purple-400`}>Events</span>

                  <span className={`absolute left-0 -bottom-1 h-[2px] w-full bg-gradient-to-r from-purple-500 to-pink-500 transform transition-all duration-300 ${isActive ? "scale-x-100" : "scale-x-0"} origin-left`} />
                </div>
              )}
            </NavLink>

            <NavLink to="/artists">
              {({ isActive }) => (
                <div className="relative pb-1 cursor-pointer">
                  <span className={`transition ${isActive ? "text-white" : "text-gray-300"} hover:text-purple-400`}>Artists</span>

                  <span className={`absolute left-0 -bottom-1 h-[2px] w-full bg-gradient-to-r from-purple-500 to-pink-500 transform transition-all duration-300 ${isActive ? "scale-x-100" : "scale-x-0"} origin-left`} />
                </div>
              )}
            </NavLink>

            <NavLink to="/mytickets">
              {({ isActive }) => (
                <div className="relative pb-1 cursor-pointer">
                  <span className={`transition ${isActive ? "text-white" : "text-gray-300"} hover:text-purple-400`}>My Tickets</span>

                  <span className={`absolute left-0 -bottom-1 h-[2px] w-full bg-gradient-to-r from-purple-500 to-pink-500 transform transition-all duration-300 ${isActive ? "scale-x-100" : "scale-x-0"} origin-left`} />
                </div>
              )}
            </NavLink>
          </div>

          {/* Icons */}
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

            <motion.div initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} transition={{ duration: 0.3 }} className=" fixed right-0 top-0 h-screen w-[400px] bg-[#111]/95 backdrop-blur-2xl border-l border-white/10 z-50 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold">Your Cart</h2>

                  <button
                    onClick={() => setConfirmClearCart(true)}
                    className="
      text-xs
      px-3 py-1
      rounded-full
      bg-red-500/20
      border border-red-500/30
      text-red-300
      hover:bg-red-500/30
      transition
    "
                  >
                    Clear
                  </button>
                </div>

                <button onClick={() => setShowCart(false)}>
                  <X />
                </button>
              </div>

              <div className="mt-8 space-y-4">
                {cartItems.length > 0 ? (
                  cartItems.map((item, index) => (
                    <div
                      key={`${item.id}-${index}`}
                      className="
          flex items-center gap-4
          bg-white/5
          border border-white/10
          rounded-2xl
          p-4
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
            rounded-xl
            object-cover
          "
                      />

                      {/* INFO */}
                      <div className="flex-1">
                        <h3 className="font-semibold line-clamp-1">{item.title}</h3>

                        <p className="text-sm text-pink-400 mt-1">{item.artist_name}</p>

                        {/* PRICE + QTY */}
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-sm text-gray-300">Rp {Number(item.price).toLocaleString("id-ID")}</p>

                          <div
                            className="
                px-3 py-1
                rounded-full
                bg-pink-500/20
                border border-pink-500/30
                text-pink-300
                text-xs
                font-semibold
              "
                          >
                            Qty: {item.qty || 1}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-400 mt-20">Cart is empty 🛒</div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
