import { useNavigate, useLocation } from "react-router-dom";
import { useEffect } from "react";

export default function Success() {
  const navigate = useNavigate();
  const location = useLocation();

  const total = location.state?.total || 5100000;
  const transaction = location.state?.transaction;

  const format = (n) => "Rp " + n.toLocaleString("id-ID");

  useEffect(() => {
    // simple confetti effect
    const interval = setInterval(() => {
      const confetti = document.createElement("div");
      confetti.className = "confetti";
      confetti.style.left = Math.random() * 100 + "vw";
      document.body.appendChild(confetti);

      setTimeout(() => confetti.remove(), 2000);
    }, 150);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#07070c] min-h-screen text-white flex items-center justify-center">

      <div className="bg-[#111118] p-10 rounded-3xl text-center border border-white/10">

        <div className="text-5xl mb-4 animate-bounce">🎉</div>

        <h2 className="text-2xl font-bold text-pink-400 mb-2">
          Payment Successful!
        </h2>

        <p className="text-gray-400 mb-6">
          Your payment has been successfully processed.
        </p>

        <div className="bg-black/40 p-4 rounded-xl mb-6 text-sm">
          <p>Order ID: {transaction?.payment_reference || `TRX-${transaction?.id_transaksi || "NEW"}`}</p>
          <p>Total Payment: {format(total)}</p>
        </div>

        <button
          onClick={() => navigate("/mytickets")}
          className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg mb-2"
        >
          View My Tickets
        </button>

        <button
          onClick={() => navigate("/home")}
          className="text-sm text-gray-400"
        >
          Back to Home
        </button>

      </div>

      {/* CONFETTI STYLE */}
      <style>{`
        .confetti {
          position: fixed;
          width: 6px;
          height: 6px;
          background: pink;
          top: 0;
          animation: fall 2s linear;
        }

        @keyframes fall {
          to {
            transform: translateY(100vh);
          }
        }
      `}</style>

    </div>
  );
}
