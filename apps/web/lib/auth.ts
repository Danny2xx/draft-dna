export const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("draftdna_token") : null;

export const getUser = () => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("draftdna_user");
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
};

export const setAuth = (token: string, user: any) => {
  localStorage.setItem("draftdna_token", token);
  localStorage.setItem("draftdna_user", JSON.stringify(user));
};

export const clearAuth = () => {
  localStorage.removeItem("draftdna_token");
  localStorage.removeItem("draftdna_user");
};

export const isAuthenticated = () => !!getToken();
