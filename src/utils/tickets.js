export const ticketCategories = ["VIP", "CAT1", "CAT2"];

export function normalizeTickets(event) {
  const tickets = Array.isArray(event?.tickets) ? event.tickets : [];

  return ticketCategories.map((category, index) => {
    const existing = tickets.find((ticket) => ticket.category === category);
    const basePrice = Number(event?.price || 0);

    if (existing) {
      return {
        ...existing,
        price: Number(existing.price || 0),
        stock: Number(existing.stock || 0),
      };
    }

    return {
      id: null,
      category,
      price: Math.max(basePrice - index * 500000, 0),
      stock: 0,
    };
  });
}

export function eventImage(event) {
  return event?.image_url || event?.image || event?.ticket?.event?.image_url || "";
}

export function formatRupiah(value) {
  return "Rp " + Number(value || 0).toLocaleString("id-ID");
}
