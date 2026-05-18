import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/index";
import { eventImage, formatRupiah, normalizeTickets } from "../utils/tickets";
import { getAuthUser } from "../utils/auth";

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const authUser = getAuthUser();

  // Support both: cart flow (location.state.cart) and direct event flow
  const cartItems = location.state?.cart || null;
  const initialEvent = cartItems ? null : location.state;

  const [event, setEvent] = useState(initialEvent);
  const [category, setCategory] = useState(() => {
    if (cartItems?.[0]?.ticket_type) return cartItems[0].ticket_type;
    return "VIP";
  });
  const [qty, setQty] = useState(() => {
    if (cartItems?.[0]?.qty) return cartItems[0].qty;
    return 1;
  });
  const [method, setMethod] = useState("OVO");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Cart mode: use first item as the "event"
  const cartItem = cartItems?.[0] || null;

  useEffect(() => {
    if (!initialEvent?.id) return;
    api
      .get(`/events/${initialEvent.id}`)
      .then((res) => setEvent(res.data.data))
      .catch(() => setEvent(initialEvent));
  }, [initialEvent]);

  const tickets = useMemo(() => {
    if (cartItem) {
      const rawTickets = cartItem.tickets || [];
      const base = cartItem.basePrice || cartItem.price;
      return ["VIP", "CAT1", "CAT2"].map((cat, index) => {
        const found = rawTickets.find((t) => t.category === cat);
        if (found) {
          return {
            category: cat,
            price: Number(found.price || 0),
            stock: Number(found.stock || 99),
            id: found.id,
          };
        }
        return {
          category: cat,
          price: Math.max(base - index * 2000000, 0),
          stock: 0,
          id: null,
        };
      });
    }
    return normalizeTickets(event);
  }, [event, cartItem]);

  const selectedTicket = tickets.find((t) => t.category === category) || tickets[0];
  const serviceFee = 100000;
  const subtotal = Number(selectedTicket?.price || 0) * qty;
  const total = subtotal + serviceFee;
  const maxQty = cartItem ? 10 : Number(selectedTicket?.stock || 0);
  const canCheckout = !!selectedTicket?.id;

  useEffect(() => {
    setQty(1);
  }, [category]);

  // Resolve event display data
  const displayEvent = cartItem ? { title: cartItem.title, image: cartItem.image, location: `${cartItem.city}, ${cartItem.country}`, date: cartItem.date } : event;

  if (!displayEvent) {
    return <div className="bg-[#07070c] min-h-screen flex items-center justify-center text-white">No Event Selected</div>;
  }

  const handleCheckout = async () => {
    if (!canCheckout) {
      setError("Ticket ini belum tersedia.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/transactions", {
        id_tiket: selectedTicket.id,
        jumlah: qty,
        metode_pembayaran: method,
        service_fee: serviceFee,
      });

      toast.success("Checkout successful. Continue to payment.");
      navigate("/payment", {
        state: {
          total: Number(res.data.data.total_harga),
          method,
          category,
          qty,
          event: displayEvent,
          ticket: selectedTicket,
          transaction: res.data.data,
        },
      });
    } catch (err) {
      const message = err.response?.data?.message || "Checkout failed.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const TIER_COLORS = {
    VIP: { active: "rgba(249,168,212,0.15)", border: "#f9a8d4", text: "#f9a8d4" },
    CAT1: { active: "rgba(196,181,253,0.15)", border: "#c4b5fd", text: "#c4b5fd" },
    CAT2: { active: "rgba(147,197,253,0.15)", border: "#93c5fd", text: "#93c5fd" },
  };

  return (
    <div
      style={{
        background: "#07070c",
        minHeight: "100vh",
        color: "#fff",
        paddingTop: 112,
        paddingBottom: 64,
        paddingLeft: 24,
        paddingRight: 24,
      }}
    >
      <div
        style={{
          maxWidth: 1080,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 20,
        }}
      >
        {/* LEFT — Order Summary */}
        <div
          style={{
            background: "#0e0e16",
            borderRadius: 20,
            padding: "24px",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <h2 style={{ fontWeight: 700, fontSize: 15, marginBottom: 18, letterSpacing: "-0.01em" }}>Order Summary</h2>

          {/* Event info */}
          <div
            style={{
              display: "flex",
              gap: 14,
              marginBottom: 22,
              padding: "14px",
              background: "rgba(255,255,255,0.03)",
              borderRadius: 14,
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <img
              src={displayEvent.image || eventImage(displayEvent)}
              alt={displayEvent.title}
              style={{
                width: 64,
                height: 64,
                borderRadius: 10,
                objectFit: "cover",
                background: "rgba(255,255,255,0.05)",
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <p style={{ fontWeight: 600, fontSize: 13, margin: 0, lineHeight: 1.4 }}>{displayEvent.title}</p>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", margin: "5px 0 0" }}>{displayEvent.location}</p>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", margin: "3px 0 0" }}>
                {displayEvent.date
                  ? new Date(displayEvent.date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "—"}
              </p>
            </div>
          </div>

          {/* Ticket category */}
          <div style={{ marginBottom: 18 }}>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 10, fontWeight: 500 }}>Ticket Category</p>
            <div style={{ display: "flex", gap: 8 }}>
              {tickets.map((ticket) => {
                const isActive = category === ticket.category;
                const colors = TIER_COLORS[ticket.category] || TIER_COLORS.VIP;
                const isDisabled = !ticket.id || ticket.stock <= 0;
                return (
                  <button
                    type="button"
                    key={ticket.category}
                    onClick={() => !isDisabled && setCategory(ticket.category)}
                    disabled={isDisabled}
                    style={{
                      flex: 1,
                      padding: "10px 8px",
                      borderRadius: 12,
                      border: isActive ? `1.5px solid ${colors.border}` : "1.5px solid rgba(255,255,255,0.08)",
                      background: isActive ? colors.active : "rgba(255,255,255,0.03)",
                      cursor: isDisabled ? "not-allowed" : "pointer",
                      opacity: isDisabled ? 0.35 : 1,
                      transition: "all 0.18s",
                      textAlign: "center",
                    }}
                  >
                    <p
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        margin: 0,
                        color: isActive ? colors.text : "rgba(255,255,255,0.4)",
                        letterSpacing: "0.03em",
                      }}
                    >
                      {ticket.category}
                    </p>
                    <p
                      style={{
                        fontSize: 10,
                        margin: "4px 0 0",
                        color: isActive ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.3)",
                      }}
                    >
                      {formatRupiah(ticket.price)}
                    </p>
                    {!cartItem && <p style={{ fontSize: 9, margin: "2px 0 0", color: "rgba(255,255,255,0.2)" }}>Stok: {ticket.stock}</p>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity */}
          <div style={{ marginBottom: 22 }}>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 10, fontWeight: 500 }}>Quantity</p>
            <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  borderRadius: 12,
                  padding: "3px",
                  gap: 2,
                }}
              >
                <button
                  type="button"
                  onClick={() => setQty(qty > 1 ? qty - 1 : 1)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 9,
                    background: "transparent",
                    border: "none",
                    color: qty <= 1 ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.7)",
                    fontSize: 18,
                    cursor: qty <= 1 ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  −
                </button>
                <span
                  style={{
                    width: 32,
                    textAlign: "center",
                    fontWeight: 600,
                    fontSize: 14,
                    color: "#fff",
                  }}
                >
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty(qty < maxQty ? qty + 1 : qty)}
                  disabled={qty >= maxQty}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 9,
                    background: "transparent",
                    border: "none",
                    color: qty >= maxQty ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.7)",
                    fontSize: 18,
                    cursor: qty >= maxQty ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Price breakdown */}
          <div
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 14,
              padding: "14px 16px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>Subtotal</span>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>{formatRupiah(subtotal)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>Service Fee</span>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>{formatRupiah(serviceFee)}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 12,
                borderTop: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 700, color: "#f472b6" }}>Total</span>
              <span style={{ fontSize: 14, fontWeight: 800, color: "#f472b6", letterSpacing: "-0.02em" }}>{formatRupiah(total)}</span>
            </div>
          </div>
        </div>

        {/* RIGHT — Info + Payment */}
        <div
          style={{
            background: "#0e0e16",
            borderRadius: 20,
            padding: "24px",
            border: "1px solid rgba(255,255,255,0.07)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <h2 style={{ fontWeight: 700, fontSize: 15, marginBottom: 14, letterSpacing: "-0.01em" }}>Your Information</h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
            {[
              { value: authUser?.name || "", placeholder: "Full Name" },
              { value: authUser?.email || "", placeholder: "Email" },
            ].map((field) => (
              <input key={field.placeholder} readOnly value={field.value} placeholder={field.placeholder} style={{ width: "100%", padding: "11px 14px", borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", color: "#fff", fontSize: 13, outline: "none", boxSizing: "border-box",}}/> 
              ))}
          </div>

          <h2 style={{ fontWeight: 700, fontSize: 15, marginBottom: 14, letterSpacing: "-0.01em" }}>Payment Method</h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
            {["OVO", "GoPay", "DANA", "Bank Transfer"].map((m) => {
              const isActive = method === m;
              return (
                <button type="button" key={m} onClick={() => setMethod(m)} style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: isActive ? "1.5px solid rgba(236,72,153,0.5)" : "1px solid rgba(255,255,255,0.07)", background: isActive ? "linear-gradient(135deg, rgba(236,72,153,0.15) 0%, rgba(168,85,247,0.15) 100%)" : "rgba(255,255,255,0.03)", color: isActive ? "#fff" : "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: isActive ? 600 : 400, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.18s", textAlign: "left", }} >
                  <span>{m}</span>
                  <span
                    style={{ width: 16, height: 16, borderRadius: "50%", border: isActive ? "5px solid #ec4899" : "2px solid rgba(255,255,255,0.2)", display: "inline-block", flexShrink: 0, boxSizing: "border-box", transition: "all 0.18s", }}/>
                </button>
              );
            })}
          </div>

          {error && (
            <div
              style={{
                marginTop: 16,
                borderRadius: 12,
                border: "1px solid rgba(239,68,68,0.3)",
                background: "rgba(239,68,68,0.08)",
                padding: "12px 16px",
                fontSize: 12,
                color: "#fca5a5",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={loading || !canCheckout}
            style={{
              marginTop: 20,
              width: "100%",
              padding: "14px",
              borderRadius: 14,
              background: loading || !canCheckout ? "rgba(255,255,255,0.07)" : "linear-gradient(135deg, #ec4899 0%, #a855f7 100%)",
              border: "none",
              color: loading || !canCheckout ? "rgba(255,255,255,0.3)" : "#fff",
              fontSize: 14,
              fontWeight: 700,
              cursor: loading || !canCheckout ? "not-allowed" : "pointer",
              letterSpacing: "-0.01em",
              boxShadow: loading || !canCheckout ? "none" : "0 4px 24px rgba(168,85,247,0.3)",
              transition: "all 0.18s",
            }}
          >
            {loading ? "Processing..." : `Continue — ${formatRupiah(total)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
