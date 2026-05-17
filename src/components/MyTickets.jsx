import { useState, useRef, useEffect } from "react";
import { MapPin, CalendarDays } from "lucide-react";
import * as htmlToImage from "html-to-image";
import api from "../api";
import { formatRupiah } from "../utils/tickets";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [showTicket, setShowTicket] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  const ticketRef = useRef(null);

  useEffect(() => {
    api.get("/transactions")
      .then((res) => setTickets(res.data.data || []))
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async () => {
    if (!ticketRef.current) return;

    const dataUrl = await htmlToImage.toPng(ticketRef.current, {
      cacheBust: true,
      pixelRatio: 2,
    });

    const link = document.createElement("a");
    link.download = `${selectedTicket.ticket.event.title}.png`;
    link.href = dataUrl;
    link.click();
  };

  const eventOf = (trx) => trx.ticket?.event || {};
  const codeOf = (trx) => trx.payment_reference || `TRX-${trx.id_transaksi}`;

  return (
    <div className="bg-[#07070c] min-h-screen text-white pt-32 pb-16">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-2xl font-bold">My Tickets</h2>
        <p className="text-gray-400 text-sm mb-6">Your purchased tickets from backend transactions</p>

        <div className="space-y-6">
          {loading && <p className="text-gray-400">Loading tickets...</p>}

          {!loading && tickets.length === 0 && (
            <p className="text-gray-400">No tickets yet</p>
          )}

          {tickets.map((trx) => {
            const event = eventOf(trx);
            return (
              <div
                key={trx.id_transaksi}
                className="bg-gradient-to-r from-[#111118] to-[#0d0d14] border border-white/10 rounded-2xl p-6 hover:scale-[1.02] transition"
              >
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex gap-4">
                    <img
                      src={event.image_url}
                      alt={event.title}
                      className="w-28 h-36 object-cover rounded-lg bg-white/5"
                    />

                    <div>
                      <h3 className="font-semibold text-lg">{event.title}</h3>

                      <p className="text-pink-400 text-sm mb-2">
                        {event.artist?.name || trx.ticket?.artist?.name}
                      </p>

                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <CalendarDays size={16} />
                        {event.date ? new Date(event.date).toLocaleDateString("id-ID") : "-"}
                      </div>

                      <div className="flex items-center gap-2 text-gray-400 text-sm mt-1">
                        <MapPin size={16} />
                        {event.location}
                      </div>

                      <p className="mt-3 text-sm text-gray-300">
                        {trx.ticket?.category} - {trx.jumlah} ticket - {formatRupiah(trx.total_harga)}
                      </p>

                      <div className="flex gap-3 mt-4">
                        <button className="px-4 py-2 border border-white/20 rounded-lg text-sm">
                          Details
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTicket(trx);
                            setShowTicket(true);
                          }}
                          className="px-4 py-2 border border-pink-500 text-pink-400 rounded-lg text-sm"
                        >
                          Download Ticket
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    <span className="mb-3 text-xs bg-purple-600 px-3 py-1 rounded-full capitalize">
                      {trx.status_pembayaran}
                    </span>

                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${codeOf(trx)}`}
                      className="w-28 h-28 bg-white p-2 rounded-lg"
                      alt="ticket qr"
                    />

                    <p className="text-xs text-gray-400 mt-3">Ticket Code</p>
                    <p className="text-sm font-semibold">{codeOf(trx)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showTicket && selectedTicket && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[#111118] p-6 rounded-3xl border border-white/10 relative">
            <button
              onClick={() => setShowTicket(false)}
              className="absolute top-3 right-3 text-gray-400"
            >
              x
            </button>

            <div ref={ticketRef} className="w-[300px] rounded-2xl overflow-hidden shadow-xl">
              <div className="h-40 relative">
                <img
                  src={eventOf(selectedTicket).image_url}
                  className="w-full h-full object-cover"
                  alt={eventOf(selectedTicket).title}
                />
                <div className="absolute inset-0 bg-black/50"></div>

                <div className="absolute bottom-3 left-4">
                  <h2 className="font-bold text-white text-sm">
                    {eventOf(selectedTicket).title}
                  </h2>
                  <p className="text-pink-400 text-xs">
                    {eventOf(selectedTicket).location}
                  </p>
                </div>
              </div>

              <div className="bg-[#0b0b0f] p-4 text-center">
                <p className="text-xs text-gray-400 mb-1">
                  {eventOf(selectedTicket).date
                    ? new Date(eventOf(selectedTicket).date).toLocaleDateString("id-ID")
                    : "-"}
                </p>

                <p className="text-xs text-gray-400 mb-3">
                  {selectedTicket.ticket?.category} - {selectedTicket.jumlah} Ticket
                </p>

                <div className="bg-white p-2 rounded-lg inline-block">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${codeOf(selectedTicket)}`}
                    alt="ticket qr"
                  />
                </div>

                <p className="text-[10px] text-gray-500 mt-3">Scan at entrance</p>
              </div>
            </div>

            <button
              onClick={handleDownload}
              className="mt-5 w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:scale-105 transition"
            >
              Save as Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
