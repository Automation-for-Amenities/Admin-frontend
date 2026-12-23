import { create } from "zustand";
import { useAuth } from "./auth";
// Kept out of the URL so customer names and phone numbers stay out of browser history.
export const useOrderSearch = create<{ query: Record<string, string>; setQuery: (q: Record<string, string>) => void }>((set) => ({
  query: {},
  setQuery: (query) => set({ query }),
}));
useAuth.subscribe((s) => { if (s.status === "out") useOrderSearch.setState({ query: {} }); });
