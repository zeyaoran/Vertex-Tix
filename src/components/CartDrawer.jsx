import { useNavigate } from "react-router-dom";
import { X, ShoppingBag, ArrowRight, ArrowLeft, Trash2, Minus, Plus, Ticket } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const TICKET_TIERS = [
  { value: "VIP", label: "VIP", color: "#f9a8d4", offset: 0 },
  { value: "CAT1", label: "CAT 1", color: "#c4b5fd", offset: -2000000 },
  { value: "CAT2", label: "CAT 2", color: "#93c5fd", offset: -3000000 },
];

function TicketTypePicker({ value, basePrice, onChange }) {
  return (
    <div className="flex gap-1.5 mt-2">
      {TICKET_TIERS.map((tier) => {
        const tierPrice = basePrice + tier.offset;
        const isActive = value === tier.value;
        return (
          <button
            key={tier.value}
            onClick={() => onChange(tier.value)}
            style={{
              flex: 1,
              padding: "5px 4px",
              borderRadius: "10px",
              border: isActive ? `1.5px solid ${tier.color}` : "1.5px solid rgba(255,255,255,0.08)",
              background: isActive ? `rgba(${hexToRgb(tier.color)}, 0.12)` : "rgba(255,255,255,0.03)",
              cursor: "pointer",
              transition: "all 0.18s ease",
            }}
          >
            <div
              style={{
                fontSize: "10px",
                fontWeight: 700,
                color: isActive ? tier.color : "rgba(255,255,255,0.35)",
                letterSpacing: "0.04em",
              }}
            >
              {tier.label}
            </div>
            <div
              style={{
                fontSize: "9px",
                color: isActive ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)",
                marginTop: "1px",
              }}
            >
              {(tierPrice / 1000000).toFixed(1)}M
            </div>
          </button>
        );
      })}
    </div>
  );
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

export default function CartDrawer({ showCart, setShowCart, cartItems, setCartItems }) {
  const navigate = useNavigate();

  const handleCheckout = () => {
    setShowCart(false);
    navigate("/checkout", { state: { cart: cartItems } });
    // Clear cart after checkout
    setCartItems([]);
    localStorage.removeItem("cart");
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const cartCount = cartItems.reduce((total, item) => total + (item.qty || 1), 0);
  const totalPrice = cartItems.reduce((total, item) => total + item.price * (item.qty || 1), 0);

  const removeItem = (index) => {
    const updatedCart = cartItems.filter((_, i) => i !== index);
    setCartItems(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const updateQty = (index, type) => {
    const updatedCart = [...cartItems];
    if (type === "plus") updatedCart[index].qty = (updatedCart[index].qty || 1) + 1;
    if (type === "minus" && (updatedCart[index].qty || 1) > 1) updatedCart[index].qty = (updatedCart[index].qty || 1) - 1;
    setCartItems(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const updateTicketType = (index, newType) => {
    const updatedCart = [...cartItems];
    const item = updatedCart[index];
    const base = item.basePrice || item.price;
    item.basePrice = base;
    item.ticket_type = newType;
    const tier = TICKET_TIERS.find((t) => t.value === newType);
    item.price = base + tier.offset;
    setCartItems(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const tierColor = (type) => {
    const tier = TICKET_TIERS.find((t) => t.value === type);
    return tier?.color || "#f9a8d4";
  };

  return (
    <AnimatePresence>
      {showCart && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCart(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 40,
              background: "rgba(0,0,0,0.8)",
              backdropFilter: "blur(8px)",
            }}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              zIndex: 50,
              height: "100svh",
              width: "min(100vw, 480px)",
              display: "flex",
              flexDirection: "column",
              background: "#0a0a0d",
              borderLeft: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            {/* Top ambient glow */}
            <div
              style={{
                position: "absolute",
                top: -60,
                right: -60,
                width: 240,
                height: 240,
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 70%)",
                pointerEvents: "none",
              }}
            />

            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "20px 20px 18px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                position: "relative",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: "rgba(236,72,153,0.12)",
                    border: "1px solid rgba(236,72,153,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ShoppingBag size={17} color="#f472b6" />
                </div>
                <div>
                  <div style={{ color: "#fff", fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>Your Cart</div>
                  {cartCount > 0 && (
                    <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, marginTop: 1 }}>
                      {cartCount} ticket{cartCount !== 1 ? "s" : ""} selected
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => setShowCart(false)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "rgba(255,255,255,0.45)",
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.09)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
              >
                <X size={15} />
              </button>
            </div>

            {/* Empty state */}
            {cartItems.length === 0 ? (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 16,
                  padding: "0 40px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 20,
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ticket size={32} color="rgba(255,255,255,0.15)" />
                </div>
                <div>
                  <p style={{ color: "#fff", fontWeight: 600, fontSize: 17, margin: 0 }}>Nothing here yet</p>
                  <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 13, marginTop: 6 }}>Add tickets to get started</p>
                </div>
                <button
                  onClick={() => setShowCart(false)}
                  style={{
                    marginTop: 8,
                    padding: "10px 22px",
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.7)",
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  Browse Events
                </button>
              </div>
            ) : (
              <>
                {/* Items */}
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "14px 16px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <AnimatePresence>
                    {cartItems.map((item, index) => (
                      <motion.div
                        key={`${item.id || index}-${index}`}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 50, scale: 0.95 }}
                        transition={{ delay: index * 0.05, duration: 0.22 }}
                        style={{
                          borderRadius: 18,
                          background: "rgba(255,255,255,0.028)",
                          border: "1px solid rgba(255,255,255,0.07)",
                          overflow: "hidden",
                          position: "relative",
                        }}
                      >
                        {/* Ticket type accent line */}
                        <div
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            height: 2,
                            background: `linear-gradient(90deg, ${tierColor(item.ticket_type)}, transparent)`,
                            opacity: 0.6,
                          }}
                        />

                        <div style={{ display: "flex", gap: 12, padding: "14px 14px 12px" }}>
                          {/* Image */}
                          <div style={{ position: "relative", flexShrink: 0 }}>
                            <img
                              src={item.image}
                              alt={item.title}
                              style={{
                                width: 86,
                                height: 86,
                                borderRadius: 12,
                                objectFit: "cover",
                                display: "block",
                              }}
                            />
                            {/* Tier badge on image */}
                            <span
                              style={{
                                position: "absolute",
                                bottom: 6,
                                left: 6,
                                fontSize: 9,
                                fontWeight: 700,
                                letterSpacing: "0.06em",
                                padding: "2px 7px",
                                borderRadius: 6,
                                background: "rgba(0,0,0,0.75)",
                                color: tierColor(item.ticket_type),
                                border: `1px solid ${tierColor(item.ticket_type)}40`,
                                backdropFilter: "blur(8px)",
                              }}
                            >
                              {item.ticket_type}
                            </span>
                          </div>

                          {/* Info */}
                          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                              <div style={{ minWidth: 0 }}>
                                <h3
                                  style={{
                                    color: "#fff",
                                    fontWeight: 600,
                                    fontSize: 13,
                                    margin: 0,
                                    lineHeight: 1.35,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    maxWidth: 190,
                                  }}
                                >
                                  {item.title}
                                </h3>
                                <p style={{ color: "#f472b6", fontSize: 11, margin: "3px 0 0", fontWeight: 500 }}>{item.artist_name}</p>
                                <p style={{ color: "rgba(255,255,255,0.28)", fontSize: 10, margin: "2px 0 0" }}>
                                  {item.city}, {item.country}
                                </p>
                              </div>

                              {/* Delete */}
                              <button
                                onClick={() => removeItem(index)}
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: 8,
                                  background: "transparent",
                                  border: "none",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  cursor: "pointer",
                                  color: "rgba(255,255,255,0.2)",
                                  transition: "all 0.15s",
                                  flexShrink: 0,
                                  marginLeft: 4,
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.color = "#f87171";
                                  e.currentTarget.style.background = "rgba(239,68,68,0.1)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.color = "rgba(255,255,255,0.2)";
                                  e.currentTarget.style.background = "transparent";
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>

                            {/* Ticket type picker */}
                            <TicketTypePicker value={item.ticket_type || "VIP"} basePrice={item.basePrice || item.price} onChange={(type) => updateTicketType(index, type)} />
                          </div>
                        </div>

                        {/* Bottom row: price + qty */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 14px 12px",
                            borderTop: "1px solid rgba(255,255,255,0.05)",
                          }}
                        >
                          <div>
                            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, margin: 0 }}>Subtotal</p>
                            <p
                              style={{
                                color: "#fff",
                                fontWeight: 700,
                                fontSize: 15,
                                margin: "2px 0 0",
                                letterSpacing: "-0.02em",
                              }}
                            >
                              Rp {(item.price * (item.qty || 1)).toLocaleString("id-ID")}
                            </p>
                          </div>

                          {/* Qty control */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                              background: "rgba(255,255,255,0.05)",
                              border: "1px solid rgba(255,255,255,0.09)",
                              borderRadius: 12,
                              padding: "3px",
                            }}
                          >
                            <button
                              onClick={() => updateQty(index, "minus")}
                              disabled={(item.qty || 1) <= 1}
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: 9,
                                background: "transparent",
                                border: "none",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: (item.qty || 1) <= 1 ? "not-allowed" : "pointer",
                                color: (item.qty || 1) <= 1 ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.6)",
                                transition: "all 0.15s",
                              }}
                            >
                              <Minus size={11} />
                            </button>

                            <span
                              style={{
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: 13,
                                width: 22,
                                textAlign: "center",
                              }}
                            >
                              {item.qty || 1}
                            </span>

                            <button
                              onClick={() => updateQty(index, "plus")}
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: 9,
                                background: "transparent",
                                border: "none",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                color: "rgba(255,255,255,0.6)",
                                transition: "all 0.15s",
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
                              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Footer */}
                <div
                  style={{
                    padding: "14px 16px 20px",
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                    background: "rgba(0,0,0,0.3)",
                    backdropFilter: "blur(10px)",
                  }}
                >
                  {/* Summary */}
                  <div
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                      borderRadius: 14,
                      padding: "12px 14px",
                      marginBottom: 12,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
                        {cartCount} ticket{cartCount !== 1 ? "s" : ""}
                      </span>
                      <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>Service fee included</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        marginTop: 8,
                      }}
                    >
                      <span style={{ color: "rgba(255,255,255,0.55)", fontSize: 13, fontWeight: 500 }}>Total</span>
                      <span
                        style={{
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: 22,
                          letterSpacing: "-0.03em",
                        }}
                      >
                        Rp {totalPrice.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div style={{ display: "flex", gap: 10 }}>
                    {/* Back button */}
                    <button
                      onClick={() => setShowCart(false)}
                      style={{
                        flex: "0 0 auto",
                        padding: "0 18px",
                        height: 50,
                        borderRadius: 14,
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "rgba(255,255,255,0.6)",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        transition: "all 0.18s",
                        whiteSpace: "nowrap",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.09)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
                    >
                      <ArrowLeft size={14} />
                      Back
                    </button>

                    {/* Checkout button */}
                    <button
                      onClick={handleCheckout}
                      style={{
                        flex: 1,
                        height: 50,
                        borderRadius: 14,
                        background: "linear-gradient(135deg, #ec4899 0%, #a855f7 100%)",
                        border: "none",
                        color: "#fff",
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        boxShadow: "0 4px 28px rgba(168,85,247,0.35)",
                        letterSpacing: "-0.01em",
                        transition: "all 0.18s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.88")}
                      onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                      onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.97)")}
                      onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
                    >
                      Checkout
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
