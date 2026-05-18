import { useState, useRef, useEffect } from "react";
import { MapPin, CalendarDays, X, Download } from "lucide-react";
import * as htmlToImage from "html-to-image";
import api from "../api/index";
import { formatRupiah } from "../utils/tickets";
import QRCode from "react-qr-code";
import noImage from "../assets/no-image.png";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [showTicket, setShowTicket] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const ticketRef = useRef(null);

  const BASE_URL = "";

  useEffect(() => {
    api
      .get("/transactions")
      .then((res) => setTickets(res.data.data || []))
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  const imgUrl = (path) => {
  if (!path) return noImage;
  if (path.startsWith("http")) {
    const url = new URL(path);
    return url.pathname; // /storage/events/xxx.jpg → proxy vite
  }
  return `/storage/${path}`;
};

  const handleDownload = async () => {
    if (!ticketRef.current) return;
    setDownloading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 100));

      const dataUrl = await htmlToImage.toJpeg(ticketRef.current, {
        cacheBust: true,
        pixelRatio: 4,
        backgroundColor: "#0b0b0f",
        quality: 1,
        fetchRequestInit: {
          mode: "cors",
          cache: "no-cache",
        },
        imageTimeout: 15000,
        includeQueryParams: true,
      });

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${eventOf(selectedTicket).title || "ticket"}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("DOWNLOAD ERROR:", error);
      const msg = error instanceof Error ? error.message : String(error) || "Unknown error";
      alert("Gagal download tiket: " + msg);
    } finally {
      setDownloading(false);
    }
  };

  const eventOf = (trx) => trx?.ticket?.event || {};
  const codeOf = (trx) => trx?.payment_reference || `TRX-${trx?.id_transaksi}`;

  return (
    <div className="bg-[#07070c] min-h-screen text-white pt-32 pb-16">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-3xl font-bold mb-1">My Tickets</h2>
        <p className="text-gray-400 text-sm mb-8">Your purchased tickets from backend transactions</p>

        <div className="space-y-6">
          {loading && <p className="text-gray-400">Loading tickets...</p>}
          {!loading && tickets.length === 0 && <p className="text-gray-400">No tickets yet</p>}

          {tickets.map((trx) => {
            const event = eventOf(trx);

            return (
              <div key={trx.id_transaksi} className="bg-gradient-to-r from-[#111118] to-[#0d0d14] border border-white/10 rounded-3xl p-6 hover:scale-[1.01] transition duration-300">
                <div className="flex flex-col md:flex-row justify-between gap-8">
                  {/* LEFT */}
                  <div className="flex gap-5">
                    <img
                      src={imgUrl(event.image_url)}
                      alt={event.title}
                      onError={(e) => { e.target.src = noImage; }}
                      className="w-28 h-36 object-cover rounded-xl bg-white/5"
                    />

                    <div>
                      <h3 className="font-bold text-2xl mb-1">{event.title}</h3>
                      <p className="text-pink-400 text-sm mb-4">{event.artist?.name || trx.ticket?.artist?.name}</p>

                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <CalendarDays size={16} />
                        {event.date ? new Date(event.date).toLocaleDateString("id-ID") : "-"}
                      </div>

                      <div className="flex items-center gap-2 text-gray-400 text-sm mt-2">
                        <MapPin size={16} />
                        {event.location}
                      </div>

                      <p className="mt-4 text-sm text-gray-300">
                        {trx.ticket?.category} • {trx.jumlah} Ticket • {formatRupiah(trx.total_harga)}
                      </p>

                      <div className="flex gap-3 mt-5">
                        <button className="px-4 py-2 border border-white/20 rounded-xl text-sm hover:bg-white/5 transition">
                          Details
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTicket(trx);
                            setShowTicket(true);
                          }}
                          className="px-4 py-2 border border-pink-500 text-pink-400 rounded-xl text-sm hover:bg-pink-500/10 transition"
                        >
                          Download Ticket
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT */}
                  <div className="flex flex-col items-center justify-center">
                    <span className="mb-3 text-xs bg-purple-600 px-4 py-1 rounded-full capitalize">
                      {trx.status_pembayaran}
                    </span>

                    <div className="bg-white p-2 rounded-xl">
                      <QRCode value={codeOf(trx)} size={120} />
                    </div>

                    <p className="text-xs text-gray-400 mt-3">Ticket Code</p>
                    <p className="text-sm font-semibold mt-1">{codeOf(trx)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL */}
      {showTicket && selectedTicket && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-[#111118] p-6 rounded-3xl border border-white/10 relative">
            <button
              onClick={() => setShowTicket(false)}
              className="absolute top-3 right-4 text-gray-400 hover:text-white transition"
            >
              <X size={20} />
            </button>

            {/* Ticket capture area */}
            <div ref={ticketRef} className="w-[320px] rounded-3xl overflow-hidden shadow-2xl">
              {/* HEADER IMAGE */}
              <div className="h-44 relative">
                <img
                  src={imgUrl(eventOf(selectedTicket).image_url)}
                  alt={eventOf(selectedTicket).title}
                  crossOrigin="anonymous"
                  onError={(e) => { e.target.src = noImage; }}
                  className="w-full h-full object-cover"
                />

                <div className="absolute inset-0 bg-black/50" />

                <div className="absolute bottom-4 left-4">
                  <h2 className="font-bold text-white text-lg">{eventOf(selectedTicket).title}</h2>
                  <p className="text-pink-400 text-sm">{eventOf(selectedTicket).location}</p>
                </div>

                <p className="absolute bottom-4 right-4 text-white/70 text-xs font-semibold uppercase tracking-widest">
                  {eventOf(selectedTicket).artist?.name || ""}
                </p>
              </div>

              {/* BODY */}
              <div className="bg-[#0b0b0f] p-5 text-center">
                <p className="text-sm text-gray-400 mb-1">
                  {eventOf(selectedTicket).date
                    ? new Date(eventOf(selectedTicket).date).toLocaleDateString("id-ID")
                    : "-"}
                </p>

                <p className="text-sm text-gray-400 mb-4">
                  {selectedTicket.ticket?.category} • {selectedTicket.jumlah} Ticket
                </p>

                <div className="bg-white p-3 rounded-2xl inline-block">
                  <QRCode value={codeOf(selectedTicket)} size={140} />
                </div>

                <p className="text-xs text-gray-500 mt-4">Scan at entrance</p>
                <p className="text-xs text-gray-400 mt-1">{codeOf(selectedTicket)}</p>
              </div>
            </div>

            {/* Download Button */}
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="mt-5 w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl hover:scale-[1.02] transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
            >
              {downloading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Menyimpan...
                </>
              ) : (
                <>
                  <Download size={16} />
                  Save as Image
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}