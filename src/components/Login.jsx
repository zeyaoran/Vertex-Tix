import { useEffect, useState } from "react";
import { Mail, Lock, Eye, EyeOff, Music4, User, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api, { API_BASE_URL } from "../api/index";
import {
  clearAuthSession,
  saveAuthSession,
  setAuthToken,
  setAuthUser,
} from "../utils/auth";

const getErrorMessage = (err, fallback) => {
  const data = err.response?.data;
  const firstValidationError = data?.errors
    ? Object.values(data.errors).flat()[0]
    : null;

  return firstValidationError || data?.message || fallback;
};

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(
    searchParams.get("error") === "google" ? "Google login failed." : ""
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  /*
   * AUTO LOGIN dari Google OAuth callback
   * URL: /login?token=xxx&from=google
   *
   * FIX: res.data dari /me adalah { user: {...} }
   *      jadi harus ambil res.data.user, bukan res.data
   */
  useEffect(() => {
    const token = searchParams.get("token");
    const from = searchParams.get("from");
    const allowedSource = from === "admin" || from === "google";

    if (!token || !allowedSource) return;

    let active = true;

    // 1. Simpan token dulu sebelum fetch
    setAuthToken(token);
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

    // 2. Fetch data user terbaru dari DB — BUKAN dari Google
    api
      .get("/me")
      .then((res) => {
        if (!active) return;

        // ✅ FIX: /me mengembalikan { user: {...} }, ambil .user-nya
        const freshUser = res.data?.user ?? res.data;

        setAuthUser(freshUser);
        toast.success("Logged in successfully.");
        navigate("/home", { replace: true });
      })
      .catch(() => {
        if (!active) return;
        clearAuthSession();
        delete api.defaults.headers.common.Authorization;
        setError("The session is invalid. Please log in again.");
        toast.error("Invalid session.");
        navigate("/login", { replace: true });
      });

    return () => {
      active = false;
    };
  }, [searchParams, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /*
   * FIX: saveAuthSession menerima { token, user }
   *      pastikan data.user sudah merupakan objek user (bukan nested lagi)
   */
  const saveSession = (data) => {
    // data = { message, user: {...}, token }
    saveAuthSession({
      token: data.token,
      user: data.user, // ✅ sudah flat user object
    });

    api.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

    toast.success(
      mode === "login" ? "Logged in successfully." : "Registered successfully."
    );
    navigate("/home", { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint = mode === "login" ? "/login" : "/register";

      const payload =
        mode === "login"
          ? { email: form.email.trim(), password: form.password }
          : {
              name: form.name.trim(),
              email: form.email.trim(),
              password: form.password,
            };

      const res = await api.post(endpoint, payload);

      // res.data = { message, user, token }
      saveSession(res.data);
    } catch (err) {
      const message = getErrorMessage(
        err,
        `${mode === "login" ? "Login" : "Register"} failed.`
      );
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/login/google`;
  };

  return (
    <div className="relative min-h-screen bg-black flex items-center justify-center px-4 overflow-hidden">
      <div className="absolute top-[-200px] left-[-150px] w-[500px] h-[500px] bg-pink-500/30 blur-[160px] rounded-full" />
      <div className="absolute bottom-[-200px] right-[-150px] w-[500px] h-[500px] bg-purple-600/30 blur-[160px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, y: 70 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-6xl grid lg:grid-cols-2 rounded-[40px] overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl shadow-pink-500/10"
      >
        {/* LEFT SIDE */}
        <div className="hidden lg:flex relative items-center justify-center p-14">
          <img
            src="https://images.unsplash.com/photo-1507874457470-272b3c8d8ee2"
            className="absolute inset-0 w-full h-full object-cover opacity-20"
            alt=""
          />

          <div className="relative z-10 text-white">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                <Music4 size={28} />
              </div>
              <h1 className="text-3xl font-black">VibeTix</h1>
            </div>

            <h2 className="mt-10 text-5xl font-black leading-tight">
              Feel the <br />
              <span className="text-pink-500">Music</span>
            </h2>

            <p className="mt-6 text-gray-300 max-w-sm">
              Discover concerts, book tickets instantly, and enjoy unforgettable
              experiences.
            </p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <p className="text-pink-400 uppercase tracking-widest text-sm">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </p>

          <h2 className="text-4xl font-black text-white mt-2">
            {mode === "login" ? "Login" : "Register"}
          </h2>

          {/* SWITCH */}
          <div className="mt-6 grid grid-cols-2 rounded-xl bg-white/5 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`h-10 rounded-lg text-sm font-semibold ${
                mode === "login" ? "bg-pink-500 text-white" : "text-gray-300"
              }`}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => setMode("register")}
              className={`h-10 rounded-lg text-sm font-semibold ${
                mode === "register" ? "bg-pink-500 text-white" : "text-gray-300"
              }`}
            >
              Register
            </button>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {mode === "register" && (
              <div>
                <label className="text-gray-300 text-sm mb-2 block">Name</label>
                <div className="h-14 rounded-xl border border-white/10 bg-white/5 flex items-center px-4 focus-within:border-pink-500 transition">
                  <User className="text-gray-400" />
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="bg-transparent w-full h-full px-3 outline-none text-white"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-gray-300 text-sm mb-2 block">Email</label>
              <div className="h-14 rounded-xl border border-white/10 bg-white/5 flex items-center px-4 focus-within:border-pink-500 transition">
                <Mail className="text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="bg-transparent w-full h-full px-3 outline-none text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-gray-300 text-sm mb-2 block">
                Password
              </label>
              <div className="h-14 rounded-xl border border-white/10 bg-white/5 flex items-center px-4 focus-within:border-pink-500 transition">
                <Lock className="text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="bg-transparent w-full h-full px-3 outline-none text-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="text-gray-400" />
                  ) : (
                    <Eye className="text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 text-white font-bold text-lg disabled:opacity-60"
            >
              {loading
                ? "PROCESSING..."
                : mode === "login"
                ? "LOGIN"
                : "CREATE ACCOUNT"}
            </motion.button>
          </form>

          {/* DIVIDER */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-gray-500">OR</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* GOOGLE */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="h-14 w-full rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white font-semibold flex items-center justify-center gap-3 transition"
          >
            <Globe size={18} />
            Continue with Google
          </button>
        </div>
      </motion.div>
    </div>
  );
}