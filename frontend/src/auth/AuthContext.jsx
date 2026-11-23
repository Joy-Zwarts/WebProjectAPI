import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getMe, logout as logoutApi } from "../api/auth.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser() {
    try {
      const current = await getMe();
      setUser(current);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await logoutApi();
    setUser(null);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const current = await getMe();

        if (!cancelled) {
          setUser(current);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      cancelled = true;
    };
  }, []);

  const canEdit = useMemo(
    () =>
      user?.roles?.some((role) =>
        ["Editor", "Admin"].includes(role)
      ) ?? false,
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        canEdit,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

 // eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}