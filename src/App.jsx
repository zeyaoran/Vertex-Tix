import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Trending from "./components/Trending";
import Artist from "./components/Artist";
import Event from "./components/Event";
import Allvents from "./components/Allvents";
import Artists from "./components/Artists";
import Checkout from "./components/Checkout";
import Payment from "./components/Payment";
import Success from "./components/Success";
import MyTickets from "./components/MyTickets";
import Login from "./components/Login";
import Footer from "./components/Footer";
import Profile from "./components/Profile";
import LoadingScreen from "./components/LoadingScreen";
import api from "./api/index";
import {
  clearAuthSession,
  getAuthToken,
  isAuthenticated,
  setAuthToken,
  setAuthUser,
} from "./utils/auth";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { useEffect } from "react";


// 🔥 AUTO LOGIN TOKEN
function AdminTokenLogin() {

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {

    const params = new URLSearchParams(
      location.search
    );

    const token = params.get("token");

    const source = params.get("from");

    const allowedSource =
      source === "admin" ||
      source === "google";

    if (!token || !allowedSource) {
      navigate("/login", {
        replace: true
      });

      return;
    }

    setAuthToken(token);

    api.defaults.headers.common[
      "Authorization"
    ] = `Bearer ${token}`;

    api.get("/me")
      .then((res) => {

        setAuthUser(res.data?.user ?? res.data);

      })
      .catch(() => {

        clearAuthSession();

      })
      .finally(() => {

        navigate(getAuthToken() ? "/home" : "/login", {
          replace: true
        });

      });

  }, [location.search, navigate]);

  return (
    <LoadingScreen
      title="Signing you in"
      subtitle="Syncing your profile and tickets..."
    />
  );
}


// 🔥 PROTECTED ROUTE
function ProtectedRoute({ children }) {

  return isAuthenticated()
    ? children
    : <Navigate to="/login" />;
}


// 🔥 ROUTES
function AppRoutes() {

  return (
    <Routes>

      {/* LOGIN */}
      <Route
        path="/login"
        element={<Login />}
      />

      {/* ROOT */}
      <Route
        path="/"
        element={<Login />}
      />

      {/* GOOGLE SUCCESS */}
      <Route
        path="/google-success"
        element={<AdminTokenLogin />}
      />

      {/* ADMIN TOKEN LOGIN */}
      <Route
        path="/admin-login"
        element={<AdminTokenLogin />}
      />

      {/* HOME */}
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <>
              <Hero />
              <Trending />
              <Artist />
              <Event />
            </>
          </ProtectedRoute>
        }
      />

      {/* EVENTS */}
      <Route
        path="/events"
        element={
          <ProtectedRoute>
            <Allvents />
          </ProtectedRoute>
        }
      />

      {/* ARTISTS */}
      <Route
        path="/artists"
        element={
          <ProtectedRoute>
            <Artists />
          </ProtectedRoute>
        }
      />

      <Route
        path="/artists/:id"
        element={
          <ProtectedRoute>
            <Artists />
          </ProtectedRoute>
        }
      />

      {/* CHECKOUT */}
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />

      {/* PAYMENT */}
      <Route
        path="/payment"
        element={
          <ProtectedRoute>
            <Payment />
          </ProtectedRoute>
        }
      />

      {/* SUCCESS */}
      <Route
        path="/success"
        element={
          <ProtectedRoute>
            <Success />
          </ProtectedRoute>
        }
      />

      {/* MY TICKETS */}
      <Route
        path="/mytickets"
        element={
          <ProtectedRoute>
            <MyTickets />
          </ProtectedRoute>
        }
      />

      {/* PROFILE */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}


// 🔥 LAYOUT
function Layout() {

  const location = useLocation();

  // HIDE NAVBAR FOOTER
  const hideLayout =
    location.pathname === "/" ||
    location.pathname === "/login" ||
    location.pathname === "/google-success" ||
    location.pathname === "/admin-login";

  return (
    <div className="min-h-screen bg-black text-white">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 2600,
          style: {
            background: "rgba(13,13,20,0.96)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#fff",
            borderRadius: "18px",
            boxShadow: "0 18px 55px rgba(236,72,153,0.18)",
          },
          success: {
            iconTheme: {
              primary: "#ec4899",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#fb7185",
              secondary: "#fff",
            },
          },
        }}
      />

      {!hideLayout && <Navbar />}

      <AppRoutes />

      {!hideLayout && <Footer />}

    </div>
  );
}


// 🔥 APP
export default function App() {

  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
