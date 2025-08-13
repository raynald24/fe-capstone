"use client";

import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { jwtDecode, JwtPayload } from "jwt-decode";
import { useRouter } from "next/navigation";

interface UserPayload extends JwtPayload {
  id: number;
  email: string;
  role: "ADMIN" | "USER";
}

// You can pass an options object to make the hook more flexible
interface UseAuthOptions {
  /** If true, the hook will redirect to /login if the user is not authenticated.
   * Set to false for public pages that might optionally show user data.
   */
  redirectTo?: string;
}

export const useAuth = (options: UseAuthOptions = {}) => {
  const [user, setUser] = useState<UserPayload | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true); // <-- Add loading state
  const router = useRouter();

  useEffect(() => {
    const tokenFromCookie = Cookies.get("auth_token");

    if (tokenFromCookie) {
      try {
        const decoded = jwtDecode<UserPayload>(tokenFromCookie);
        // Optional: Check if token is expired
        if (decoded.exp && decoded.exp * 1000 < Date.now()) {
          throw new Error("Token expired");
        }
        setUser(decoded);
        setToken(tokenFromCookie);
      } catch (error) {
        console.error("Authentication error:", error);
        // If token is invalid or expired, clear it
        Cookies.remove("auth_token");
        if (options.redirectTo) {
          router.push(options.redirectTo);
        }
      }
    } else {
      // No token found
      if (options.redirectTo) {
        router.push(options.redirectTo);
      }
    }
    
    setIsLoading(false); // <-- End loading once check is complete
  }, [router, options.redirectTo]);

  const logout = () => {
    Cookies.remove("auth_token");
    setUser(null);
    setToken(null);
    router.push("/login"); // Ensure redirection on logout
  };

  return { user, token, logout, isLoading };
};