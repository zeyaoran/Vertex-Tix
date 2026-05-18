import { useState, useEffect, useRef } from "react";
import { LogOut, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/index";
import { clearAuthSession, getAuthUser } from "../utils/auth";
import ConfirmDialog from "./ConfirmDialog";
import UserAvatar from "./UserAvatar";

export default function ProfileMenu() {
  const navigate = useNavigate();

  const [showProfile, setShowProfile] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [user, setUser] = useState(() => getAuthUser());

  const profileRef = useRef();

  // CLOSE DROPDOWN
  useEffect(() => {
    function syncUser() {
      setUser(getAuthUser());
    }

    function handleClickOutside(e) {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target)
      ) {
        setShowProfile(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("storage", syncUser);
    window.addEventListener("userUpdated", syncUser);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("userUpdated", syncUser);
    };
  }, []);

  // LOGOUT
  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch {
      // Local logout should still continue if the token is already invalid.
    }

    clearAuthSession();
    delete api.defaults.headers.common.Authorization;
    toast.success("Logged out successfully.");

    navigate("/login", { replace: true });
  };

  return (
    <div className="relative" ref={profileRef}>
      <ConfirmDialog
        open={confirmLogout}
        title="Log out?"
        message="You will sign out of this account in the current tab. Other tabs remain safe."
        confirmText="Log Out"
        cancelText="Cancel"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />

      {/* BUTTON */}
      <button
        onClick={() => setShowProfile(!showProfile)}
        className="hover:scale-110 transition"
      >

        <UserAvatar user={user} size="sm" />

      </button>

      {/* DROPDOWN */}
      {showProfile && user && (
        <div className="absolute right-0 top-16 w-72 rounded-3xl border border-white/10 bg-[#0b0b0f]/95 backdrop-blur-2xl p-5 shadow-[0_0_40px_rgba(168,85,247,0.25)]">

          <div className="flex items-center gap-4">

            <UserAvatar user={user} size="md" />

            <div>
              <h2 className="text-white font-bold text-lg">
                {user.name}
              </h2>

              <p className="text-gray-400 text-sm">
                {user.email}
              </p>
            </div>
          </div>

          <div className="my-5 h-[1px] bg-white/10" />

          <button
            onClick={() => {
              setShowProfile(false);
              navigate("/profile");
            }}
            className="mb-3 w-full h-12 rounded-2xl bg-white/10 text-white font-semibold flex items-center justify-center gap-2 hover:bg-white/15 transition"
          >
            <UserRound size={18} />
            View Profile
          </button>

          <button
            onClick={() => {
              setShowProfile(false);
              setConfirmLogout(true);
            }}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
