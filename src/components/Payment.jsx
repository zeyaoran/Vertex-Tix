import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { formatRupiah } from "../utils/tickets";
import api from "../api/index";

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { total, method, event, category, qty, transaction } = location.state || {};

  const [timeLeft, setTimeLeft] = useState(900);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (!event || !transaction) {
    return <div className="text-white p-10">No Payment Data</div>;
  }

  const paymentCode = transaction.payment_reference || `TRX-${transaction.id_transaksi}`;

  const handlePaid = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.post(`/transactions/${transaction.id_transaksi}/pay`);

      toast.success("Payment successful.");
      navigate("/success", {
        state: {
          total: Number(res.data.data.total_harga),
          method,
          event,
          category,
          qty,
          transaction: res.data.data,
        },
      });
    } catch (err) {
      const message = err.response?.data?.message || "Payment could not be processed.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#07070c] min-h-screen text-white flex items-center justify-center">
      <div className="bg-[#111118] p-8 rounded-2xl w-full max-w-md border border-white/10 text-center">
        <h2 className="text-xl font-bold mb-2">Complete Payment</h2>
        <p className="text-gray-400 text-sm mb-6">Pay for {event.title}</p>

        <img
          src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${paymentCode}-${method}-${total}`}
          className="mx-auto bg-white p-2 rounded-lg"
          alt="payment qr"
        />

        <p className="mt-4 text-lg font-semibold text-pink-400">{formatRupiah(total)}</p>
        <p className="text-sm text-gray-400">Payment Method: {method}</p>
        <p className="text-xs text-gray-500 mb-4">Order: {paymentCode}</p>

        <p className="text-sm text-yellow-400 mb-6">
          Time left: {minutes}:{seconds.toString().padStart(2, "0")}
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <button
          onClick={handlePaid}
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg disabled:opacity-50"
        >
          {loading ? "Processing..." : "I Have Paid"}
        </button>
      </div>
    </div>
  );
}
