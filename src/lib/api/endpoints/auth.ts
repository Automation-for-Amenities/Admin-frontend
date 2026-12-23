import { api, post, getRefreshToken } from "../client";
import type { Tokens, User } from "../types";
export const login = (identifier: string, password: string) =>
  post<Tokens & { user: User }>("/auth/login", { identifier, password }); // A-02
export const changePassword = (current_password: string, new_password: string) =>
  post<Tokens>("/auth/change-password", { current_password, new_password });
export const me = () => api<User>("/auth/me"); // A-05
export const logout = () => post("/auth/logout", { refresh_token: getRefreshToken() }); // A-04
