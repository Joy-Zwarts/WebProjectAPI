import { apiRequest } from "./client.js";

export const login = (credentials) =>
  apiRequest("/auth/login?useCookies=true", {
    method: "POST",
    body: credentials,
  });

export const getMe = () => apiRequest("/auth/me");

export const logout = () =>
  apiRequest("/auth/logout", {
    method: "POST",
  });

export const register = (credentials) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: credentials,
  });  