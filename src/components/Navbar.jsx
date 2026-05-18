import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { Search, ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "./ConfirmDialog";
import ProfileMenu from "./ProfileMenu";
import CartDrawer from "./CartDrawer";
import SearchModal from "./SearchModal"; // ← komponen baru
import logo from "../assets/logo.png";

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
    window.addEventListener("storage", loadCart);
    window.addEventListener("cartUpdated", loadCart);
    return () => {
      window.removeEventListener("storage", loadCart);
      window.removeEventListener("cartUpdated", loadCart);
    };
  }, []);

  useEffect(() => {
    const handleOpenCart = () => setShowCart(true);
    window.addEventListener("openCart", handleOpenCart);
    return () => window.removeEventListener("openCart", handleOpenCart);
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
          <div className="flex items-center gap-2">
            <img src={logo} alt="logo" className="w-10 h-10 object-contain" />
            <h1 className="font-bold text-lg tracking-wide">Vertex Tix</h1>
          </div>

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
            <button onClick={() => setShowSearch(true)} className="hover:scale-110 transition relative">
              <Search className="cursor-pointer" />
            </button>

            {/* CART */}
            <button onClick={() => setShowCart(true)} className="hover:scale-110 transition relative">
              <ShoppingCart className="cursor-pointer" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-pink-500 text-[10px] flex items-center justify-center text-white font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            <ProfileMenu />
          </div>
        </div>
      </div>

      {/* Search Modal — komponen baru yang keren */}
      <SearchModal showSearch={showSearch} setShowSearch={setShowSearch} />

      {/* Cart Drawer */}
      <CartDrawer showCart={showCart} setShowCart={setShowCart} cartItems={cartItems} setCartItems={setCartItems} />
    </>
  );
}