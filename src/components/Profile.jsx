import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Camera,
  Clock3,
  Edit3,
  Loader2,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  Ticket,
  WalletCards,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../api";
import { formatRupiah } from "../utils/tickets";
import { clearAuthSession, getAuthUser, setAuthUser } from "../utils/auth";
import ConfirmDialog from "./ConfirmDialog";
import LoadingScreen from "./LoadingScreen";
import UserAvatar from "./UserAvatar";

export default function Profile() {
  const [user, setUser] = useState(() => getAuthUser());

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmLogout, setConfirmLogout] = useState(false);

  const [form, setForm] = useState({ name: user?.name || "" });

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const fileInputRef = useRef(null);

  // Auto-clear feedback messages after 3 s
  useEffect(() => {
    if (!message && !error) return undefined;

    const timer = setTimeout(() => {
      setMessage("");
      setError("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [message, error]);

  /*
   * On mount: fetch fresh user data from DB
   *
   * FIX: /me returns { user: {...} }
   *      must use res.data.user, not res.data
   */
  useEffect(() => {
    api
      .get("/me")
      .then((res) => {
        // ✅ FIX: ambil .user dari response
        const freshUser = res.data?.user ?? res.data;

        setUser(freshUser);
        setForm({ name: freshUser?.name || "" });

        // Perbarui sessionStorage dengan data terbaru dari DB
        setAuthUser(freshUser);
      })
      .catch((err) => console.error("[Profile] /me error:", err));

    api
      .get("/transactions")
      .then((res) => setTransactions(res.data.data || []))
      .catch((err) => console.error("[Profile] /transactions error:", err))
      .finally(() => setLoading(false));
  }, []);

  // Preview foto yang dipilih user sebelum di-upload
  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const stats = useMemo(() => {
    const totalTickets = transactions.reduce(
      (sum, trx) => sum + Number(trx.jumlah || 0),
      0
    );
    const totalSpent = transactions.reduce(
      (sum, trx) => sum + Number(trx.total_harga || 0),
      0
    );
    return { orders: transactions.length, totalTickets, totalSpent };
  }, [transactions]);

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

  const startEdit = () => {
    setEditing(true);
    setMessage("");
    setError("");
    setForm({ name: user?.name || "" });
  };

  const cancelEdit = () => {
    setEditing(false);
    setImageFile(null);
    setPreviewUrl("");
    setForm({ name: user?.name || "" });
    setError("");
  };

  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch {
      // Lanjutkan logout lokal meski token sudah tidak valid
    }

    clearAuthSession();
    delete api.defaults.headers.common.Authorization;
    toast.success("Logged out successfully.");

    window.location.href = "/login";
  };

  /*
   * Save profile changes
   *
   * FIX: res.data.user sudah benar karena Laravel mengembalikan { message, user }
   *      Tidak perlu perubahan di sini, tapi kita pastikan konsisten
   */
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = new FormData();
      payload.append("name", form.name.trim());

      if (imageFile) {
        payload.append("image", imageFile);
      }

      // Laravel updateProfile → POST /me → return { message, user }
      const res = await api.post("/me", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // ✅ res.data.user sudah flat user object dari Laravel
      const updatedUser = res.data.user;

      setUser(updatedUser);
      setForm({ name: updatedUser?.name || "" });

      // Perbarui sessionStorage agar ProfileMenu & komponen lain sinkron
      setAuthUser(updatedUser);

      setImageFile(null);
      setPreviewUrl("");
      setEditing(false);

      setMessage("Profile updated successfully.");
      toast.success("Profile updated successfully.");
    } catch (err) {
      const msg =
        err.response?.data?.message || "Profile update failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading && !user) {
    return (
      <LoadingScreen
        title="Loading Profile"
        subtitle="Pulling your account details..."
      />
    );
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#07070c] px-6 pb-16 pt-32 text-white">
      <ConfirmDialog
        open={confirmLogout}
        title="Log out?"
        message="You will sign out of this account in the current tab. Other tabs with different accounts will stay unchanged."
        confirmText="Log Out"
        cancelText="Cancel"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />

      <div className="mx-auto max-w-7xl space-y-6">
        {/* ── PROFILE HERO ── */}
        <section className="relative overflow-hidden rounded-[38px] border border-white/10 bg-gradient-to-br from-[#111118] to-[#09090f] shadow-[0_0_90px_rgba(168,85,247,0.12)]">
          {/* Glow blobs */}
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />
          <div className="absolute -right-20 top-0 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />

          <div className="relative p-7 md:p-10">
            <form
              onSubmit={handleSave}
              className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"
            >
              {/* LEFT */}
              <div className="flex flex-col gap-6 md:flex-row md:items-end">
                {/* AVATAR */}
                <div className="relative w-fit">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="profile preview"
                      className="h-36 w-36 rounded-full border-4 border-pink-500 object-cover shadow-[0_0_45px_rgba(236,72,153,0.45)]"
                    />
                  ) : (
                    <UserAvatar user={user} size="xl" />
                  )}

                  {editing && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-2 right-2 flex h-12 w-12 items-center justify-center rounded-full bg-pink-500 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:bg-pink-400"
                    >
                      <Camera size={18} />
                    </button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) =>
                      setImageFile(e.target.files?.[0] || null)
                    }
                  />
                </div>

                {/* INFO */}
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-[0.35em] text-pink-300">
                    Member Profile
                  </p>

                  {editing ? (
                    <input
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className="mt-3 w-full max-w-xl rounded-2xl border border-white/10 bg-black/30 px-5 py-4 text-4xl font-black outline-none backdrop-blur-xl focus:border-pink-400 md:text-6xl"
                      required
                    />
                  ) : (
                    <h1 className="mt-3 break-words text-4xl font-black leading-tight md:text-6xl">
                      {user?.name || "User"}
                    </h1>
                  )}

                  <div className="mt-5 flex flex-wrap gap-3 text-sm text-gray-300">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 backdrop-blur-xl">
                      <Mail size={16} />
                      {user?.email || "-"}
                    </span>

                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 backdrop-blur-xl">
                      <CalendarDays size={16} />
                      Joined {joinedDate}
                    </span>
                  </div>

                  {(message || error) && (
                    <p
                      className={`mt-5 text-sm ${
                        error ? "text-rose-300" : "text-emerald-300"
                      }`}
                    >
                      {error || message}
                    </p>
                  )}
                </div>
              </div>

              {/* BUTTONS */}
              <div className="flex w-full flex-col gap-3 sm:w-auto">
                {editing ? (
                  <>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-pink-500 px-6 py-4 font-bold text-white transition-all duration-300 hover:bg-pink-400 hover:shadow-[0_0_35px_rgba(236,72,153,0.35)] disabled:opacity-60"
                    >
                      {saving ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Save size={18} />
                      )}
                      Save Changes
                    </button>

                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 font-bold text-white transition-all duration-300 hover:bg-white/10"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={startEdit}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 font-bold text-white transition-all duration-300 hover:bg-white/10 hover:shadow-[0_0_25px_rgba(255,255,255,0.08)]"
                  >
                    <Edit3 size={18} />
                    Edit Profile
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setConfirmLogout(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-4 font-bold text-red-300 transition-all duration-300 hover:bg-red-500/20 hover:shadow-[0_0_35px_rgba(239,68,68,0.35)]"
                >
                  <LogOut size={18} />
                  Log Out
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* ── STATS ── */}
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-[#111118] p-6 transition-all duration-300 hover:border-pink-500/20 hover:bg-[#15151d]">
            <Ticket className="text-pink-400" />
            <p className="mt-5 text-sm text-gray-400">Tickets Bought</p>
            <p className="mt-1 text-4xl font-black">{stats.totalTickets}</p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#111118] p-6 transition-all duration-300 hover:border-purple-500/20 hover:bg-[#15151d]">
            <WalletCards className="text-purple-400" />
            <p className="mt-5 text-sm text-gray-400">Total Spent</p>
            <p className="mt-1 text-4xl font-black">
              {formatRupiah(stats.totalSpent)}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#111118] p-6 transition-all duration-300 hover:border-fuchsia-500/20 hover:bg-[#15151d]">
            <ShieldCheck className="text-fuchsia-300" />
            <p className="mt-5 text-sm text-gray-400">Orders</p>
            <p className="mt-1 text-4xl font-black">{stats.orders}</p>
          </div>
        </section>

        {/* ── TRANSACTIONS ── */}
        <section className="rounded-3xl border border-white/10 bg-[#111118] p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black">Recent Transactions</h2>
              <p className="mt-1 text-sm text-gray-400">
                Synced directly from backend
              </p>
            </div>
            <Clock3 className="text-gray-500" />
          </div>

          <div className="space-y-4">
            {loading && <p className="text-gray-400">Loading...</p>}

            {!loading && transactions.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
                <p className="text-gray-400">No transaction yet.</p>
              </div>
            )}

            {transactions.slice(0, 5).map((trx) => {
              const event = trx.ticket?.event || {};

              return (
                <div
                  key={trx.id_transaksi}
                  className="flex items-center gap-4 rounded-3xl border border-white/5 bg-white/[0.03] p-4 transition-all duration-300 hover:border-pink-500/20 hover:bg-white/[0.05]"
                >
                  <img
                    src={event.image_url}
                    alt={event.title}
                    className="h-20 w-20 rounded-2xl bg-white/5 object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-bold">
                      {event.title || "Concert Ticket"}
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      {trx.ticket?.category} • {trx.jumlah} ticket
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-black text-pink-300">
                      {formatRupiah(trx.total_harga)}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-gray-500">
                      {trx.status_pembayaran}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}