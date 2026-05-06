import { createContext, useEffect, useState } from "react";
import api from "../services/api";

export const AppContext = createContext();

export default function AppProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);

  async function getUser() {
    try {
      const res = await api.get("/user");
      setUser(res.data);
    } catch (error) {
      console.error("Error fetching user:", error);
      // If unauthorized, clear token
      if (error.response?.status === 401) {
        setToken(null);
      }
    }
  }

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      getUser();
    } else {
      localStorage.removeItem("token");
      setUser(null);
    }
  }, [token]);

  return (
    <AppContext.Provider value={{ token, setToken, user, setUser }}>
      {children}
    </AppContext.Provider>
  );
}
