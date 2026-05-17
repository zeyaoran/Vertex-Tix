import { getAvatarUrl, getUserInitials } from "../utils/profile";

export default function UserAvatar({ user, size = "md", className = "" }) {
  const avatar = getAvatarUrl(user);
  const initials = getUserInitials(user?.name);

  const sizes = {
    sm: "w-11 h-11 text-sm",
    md: "w-14 h-14 text-base",
    lg: "w-24 h-24 text-3xl",
    xl: "w-32 h-32 text-4xl",
  };

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={user?.name || "profile"}
        className={`${sizes[size]} rounded-full object-cover border-2 border-purple-500 ${className}`}
      />
    );
  }

  return (
    <div
      title={user?.name || "User"}
      className={`${sizes[size]} relative overflow-hidden rounded-full bg-gradient-to-br from-pink-500 via-fuchsia-500 to-purple-600 flex items-center justify-center font-black text-white border-2 border-white/20 shadow-[0_0_35px_rgba(236,72,153,0.35)] ${className}`}
      aria-label={user?.name || "User"}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_28%)]" />
      <span className="absolute -bottom-5 -right-5 h-12 w-12 rounded-full bg-black/20 blur-xl" />
      <span className="relative tracking-wide">{initials}</span>
    </div>
  );
}
