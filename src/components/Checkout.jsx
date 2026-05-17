import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import { eventImage, formatRupiah, normalizeTickets } from "../utils/tickets";
import { getAuthUser } from "../utils/auth";

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialEvent = location.state;

  const [event, setEvent] = useState(initialEvent);
  const [category, setCategory] = useState("VIP");
  const [qty, setQty] = useState(1);
  const [method, setMethod] = useState("OVO");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const authUser = getAuthUser();

  useEffect(() => {
    if (!initialEvent?.id) {
      return;
    }

    api.get(`/events/${initialEvent.id}`)
      .then((res) => setEvent(res.data.data))
      .catch(() => setEvent(initialEvent));
  }, [initialEvent]);

  const tickets = useMemo(() => normalizeTickets(event), [event]);
  const selectedTicket = tickets.find((ticket) => ticket.category === category) || tickets[0];
  const serviceFee = 100000;
  const subtotal = Number(selectedTicket?.price || 0) * qty;
  const total = subtotal + serviceFee;
  const maxQty = Number(selectedTicket?.stock || 0);
  const canCheckout = selectedTicket?.id && maxQty >= qty;

  useEffect(() => {
    setQty(1);
  }, [category]);

  if (!event) {
    return (
      <div className="bg-[#07070c] min-h-screen flex items-center justify-center text-white">
        No Event Selected
      </div>
    );
  }

  const handleCheckout = async () => {
    if (!canCheckout) {
      setError("Ticket ini belum tersedia atau stoknya tidak cukup.");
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
          event,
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

  return (
    <div className="bg-[#07070c] min-h-screen text-white pt-32 px-6 pb-16">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6">
        <div className="bg-[#111118] rounded-2xl p-6 border border-white/10 shadow-lg">
          <h2 className="font-semibold mb-4">Order Summary</h2>

          <div className="flex gap-4 mb-6">
            <img
              src={eventImage(event)}
              alt={event.title}
              className="w-20 h-20 rounded-lg object-cover bg-white/5"
            />

            <div>
              <p className="font-semibold text-sm">{event.title}</p>
              <p className="text-xs text-gray-400">
                {event.location} - {new Date(event.date).toLocaleDateString("id-ID")}
              </p>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">Ticket Category</p>

            <div className="grid grid-cols-3 gap-2">
              {tickets.map((ticket) => (
                <button
                  type="button"
                  key={ticket.category}
                  onClick={() => setCategory(ticket.category)}
                  disabled={!ticket.id || ticket.stock <= 0}
                  className={`p-3 rounded-xl text-center cursor-pointer transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    category === ticket.category
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 scale-105"
                      : "bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <p className="font-semibold text-sm">{ticket.category}</p>
                  <p className="text-xs opacity-80">{formatRupiah(ticket.price)}</p>
                  <p className="mt-1 text-[11px] opacity-70">Stock: {ticket.stock}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-2">Quantity</p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQty(qty > 1 ? qty - 1 : 1)}
                className="w-10 h-10 rounded-lg bg-white/10"
              >
                -
              </button>

              <span>{qty}</span>

              <button
                type="button"
                onClick={() => setQty(qty < maxQty ? qty + 1 : qty)}
                disabled={qty >= maxQty}
                className="w-10 h-10 rounded-lg bg-white/10 disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          <div className="space-y-2 mt-6 text-sm">
            <div className="flex justify-between text-gray-400">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>

            <div className="flex justify-between text-gray-400">
              <span>Service Fee</span>
              <span>{formatRupiah(serviceFee)}</span>
            </div>

            <div className="flex justify-between pt-3 border-t border-white/10 text-pink-400 font-bold">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>
        </div>

        <div className="bg-[#111118] rounded-2xl p-6 border border-white/10 shadow-lg">
          <h2 className="font-semibold mb-4">Your Information</h2>

          <div className="space-y-3 mb-6">
            <input
              className="w-full p-3 rounded-lg bg-black/40 border border-white/10"
              value={authUser?.name || ""}
              readOnly
              placeholder="Full Name"
            />

            <input
              className="w-full p-3 rounded-lg bg-black/40 border border-white/10"
              value={authUser?.email || ""}
              readOnly
              placeholder="Email"
            />
          </div>

          <h2 className="font-semibold mb-4">Payment Method</h2>

          <div className="space-y-3">
            {["OVO", "GoPay", "DANA", "Bank Transfer"].map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setMethod(m)}
                className={`w-full p-3 rounded-lg cursor-pointer flex justify-between ${
                  method === m
                    ? "bg-gradient-to-r from-purple-500 to-pink-500"
                    : "bg-white/5"
                }`}
              >
                <span>{m}</span>
                <input type="radio" checked={method === m} readOnly />
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={loading || !canCheckout}
            className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Processing..." : `Continue - ${formatRupiah(total)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
