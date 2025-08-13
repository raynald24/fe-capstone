"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { verifyLoginToken } from "@/services/api";

interface UserPayload {
  id: number;
  email: string;
  role: "ADMIN" | "USER";
}

export default function AuthCallbackPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [status, setStatus] = useState(
    "Verifying your session, please wait..."
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verificationToken = searchParams.get("token"); //this is for take a token from url for call verifylog
    if (!verificationToken) {
      setError("No verification token found.");
      router.push("/login");
      return;
    }

    const processVerification = async () => {
      try {
        const response = await verifyLoginToken(verificationToken);
        if (response.status === "success" && response.data.token) {
          const finalJwt = response.data.token;

          Cookies.set("auth_token", finalJwt, { //save the token in here
            expires: 1, // 1 hari
          });

          setStatus("Success! Redirecting...");

          // Redirect ke /dashboard untuk semua role
          router.push("/dashboard");
        } else {
          throw new Error(response.message || "Failed to verify login.");
        }
      } catch (err: any) {
        const errorMessage =
          err.response?.data?.message ||
          err.message ||
          "An unknown error occurred.";
        setError(`Verification failed: ${errorMessage}`);

        setTimeout(() => {
          router.push("/login");
        }, 3000);
      }
    };

    processVerification();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
      {error ? (
        <div className="text-red-600">
          <h2 className="text-2xl font-bold mb-2">Authentication Error</h2>
          <p>{error}</p>
          <p className="mt-2 text-sm text-gray-500">
            You will be redirected to the login page shortly.
          </p>
        </div>
      ) : (
        <div className="text-gray-700">
          <h2 className="text-2xl font-semibold mb-2">{status}</h2>
          <p className="text-sm text-gray-500">
            You will be redirected to the login page shortly.
          </p>
        </div>
      )}
    </div>
  );
}
