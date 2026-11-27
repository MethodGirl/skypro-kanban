import { useCallback, useMemo, useState } from "react";
import AuthContext from "./AuthContext";

function readStoredUser() {
  const raw = sessionStorage.getItem("userInfo");
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuthContextProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const setIsAuth = useCallback((value) => {
    if (value) {
      setUser(readStoredUser());
      return;
    }

    sessionStorage.removeItem("userInfo");
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    isAuth: Boolean(user),
    setIsAuth,
    user,
    token: user?.token ?? "",
  }), [user, setIsAuth])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
