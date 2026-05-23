import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../api/api";

const AuthContext = createContext();

export const AuthProvider = ({
  children,
}) => {
  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  // ======================================================
  // LOAD USER FROM LOCAL STORAGE
  // ======================================================

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const parsed = stored ? JSON.parse(stored) : null;

    setUser(parsed);

    // if token exists try refreshing profile from server
    const token = localStorage.getItem("token");
    if (token && parsed) {
      // fire-and-forget; refreshUser is defined below
      refreshUser(parsed).catch(() => {});
    }

    setLoading(false);
  }, []);

  // ======================================================
  // LOGIN
  // ======================================================

  const login = async (
    email,
    password
  ) => {
    const { data } =
      await api.post("/auth/login", {
        email,
        password,
      });

    // store token first so subsequent requests include it
    if (data.token) {
      localStorage.setItem("token", data.token);
    }

    // set basic user immediately
    setUser(data.user);
    localStorage.setItem("user", JSON.stringify(data.user));

    // refresh donor profile (non-blocking) so UI has up-to-date profile fields
    try {
      await refreshUser(data.user);
    } catch (err) {
      console.warn("refreshUser failed after login", err?.response || err);
    }

    return data;
  };

  // ======================================================
  // REFRESH USER (pull latest profile from server)
  // ======================================================

  const refreshUser = async (current = user) => {
    if (!current) return;

    // Only attempt donor profile refresh; ignore others
    if (current.role !== "donor") return;

    try {
      const { data } = await api.get("/donor/profile");

      if (data) {
        const merged = {
          ...current,
          name: data.donorName || current.name,
          phoneNumber: data.phoneNumber || current.phoneNumber,
          gender: data.gender || current.gender,
          age: data.age || current.age,
          profileSetupCompleted: true,
        };

        setUser(merged);
        localStorage.setItem("user", JSON.stringify(merged));
      }
    } catch (err) {
      // ignore errors (may be unauthenticated or not a donor)
      throw err;
    }
  };

  // ======================================================
  // SIGNUP
  // ======================================================

const signup = async (
  data,
  isFormData = false
) => {
  return api.post(
    "/auth/register",
    data,
    isFormData
      ? {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      : {}
  );
};
  // ======================================================
  // LOGOUT
  // ======================================================

  const logout = () => {
    setUser(null);

    localStorage.removeItem("user");

    localStorage.removeItem("token");
  };

  // ======================================================
  // UPDATE USER
  // ======================================================

  const updateUser = (
    updatedUser
  ) => {
    setUser(updatedUser);

    localStorage.setItem(
      "user",
      JSON.stringify(updatedUser)
    );
  };

  // ======================================================
  // CONTEXT
  // ======================================================

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        refreshUser,
        login,
        signup,
        logout,
        updateUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ======================================================
// CUSTOM HOOK
// ======================================================

export const useAuth = () =>
  useContext(AuthContext);