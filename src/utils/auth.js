const TOKEN_KEY = "token";
const USER_KEY = "user";
const LOGIN_KEY = "isLogin";

export function migrateLegacyAuthSession() {
  if (sessionStorage.getItem(TOKEN_KEY)) {
    return;
  }

  const token = localStorage.getItem(TOKEN_KEY);
  const user = localStorage.getItem(USER_KEY);
  const isLogin = localStorage.getItem(LOGIN_KEY);

  if (!token || !isLogin) {
    return;
  }

  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(LOGIN_KEY, isLogin);

  if (user) {
    sessionStorage.setItem(USER_KEY, user);
  }
}

export function getAuthToken() {
  migrateLegacyAuthSession();
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getAuthUser() {
  migrateLegacyAuthSession();
  const user = sessionStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
}

export function setAuthToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(LOGIN_KEY, "true");

  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(LOGIN_KEY);
}

export function setAuthUser(user) {
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("userUpdated"));
}

export function saveAuthSession(data) {
  setAuthToken(data.token);
  setAuthUser(data.user);
}

export function clearAuthSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(LOGIN_KEY);

  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(LOGIN_KEY);

  window.dispatchEvent(new Event("userUpdated"));
}

export function isAuthenticated() {
  migrateLegacyAuthSession();
  return Boolean(sessionStorage.getItem(LOGIN_KEY) && sessionStorage.getItem(TOKEN_KEY));
}
