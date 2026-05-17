export function getUserInitials(name = "") {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return "U";
  }

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function getAvatarUrl(user) {
  if (!user) {
    return null;
  }

  const version = user.updated_at ? `?v=${encodeURIComponent(user.updated_at)}` : "";

  if (user.image_url) {
    return `${user.image_url}${user.image_url.includes("?") ? "&" : version ? "?" : ""}${
      version ? version.slice(1) : ""
    }`;
  }

  if (user.photo) {
    return user.photo;
  }

  if (!user.image) {
    return null;
  }

  if (user.image.startsWith("http://") || user.image.startsWith("https://")) {
    return `${user.image}${user.image.includes("?") ? "&" : version ? "?" : ""}${
      version ? version.slice(1) : ""
    }`;
  }

  const apiBaseUrl =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";
  const appUrl = apiBaseUrl.replace(/\/api\/?$/, "");

  return `${appUrl}/storage/${user.image}${version}`;
}
