"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

const isDevelopment = process.env.NODE_ENV === "development";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isDevLogin, setIsDevLogin] = useState(false);
  const [devFormData, setDevFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  const handleOAuthLogin = async () => {
    setIsLoading(true);
    try {
      await signIn("vfl-id", { callbackUrl: "/home" });
    } catch (error) {
      console.error("Login error:", error);
      setIsLoading(false);
    }
  };

  const handleDevLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await signIn("dev-login", {
        firstName: devFormData.firstName,
        lastName: devFormData.lastName,
        email: devFormData.email,
        callbackUrl: "/home",
        redirect: true,
      });
    } catch (error) {
      console.error("Dev login error:", error);
      setIsLoading(false);
    }
  };

  const quickDevLogin = async (firstName: string, lastName: string) => {
    setIsLoading(true);
    try {
      await signIn("dev-login", {
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@dev.vfl-bochum.de`,
        callbackUrl: "/home",
        redirect: true,
      });
    } catch (error) {
      console.error("Quick dev login error:", error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#002855] p-4">
      <div className="bg-white p-8 rounded-lg shadow-2xl max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            VfL Self-Service Portal
          </h1>
          <p className="text-gray-600">
            {isDevLogin ? "Development Login" : "Melde dich mit deiner VfL.ID an"}
          </p>
          {isDevelopment && (
            <span className="inline-block mt-2 px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
              Development Mode
            </span>
          )}
        </div>

        <div className="space-y-4">
          {!isDevLogin ? (
            <>
              {/* OAuth Login */}
              <button
                onClick={handleOAuthLogin}
                disabled={isLoading}
                className="w-full bg-[#002855] hover:bg-[#001a3a] text-white font-semibold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Anmeldung läuft...
                  </span>
                ) : (
                  "Mit VfL.ID anmelden"
                )}
              </button>

              {/* Development Login Toggle */}
              {isDevelopment && (
                <>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">oder</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsDevLogin(true)}
                    className="w-full bg-gray-400 hover:bg-gray-500 text-white font-semibold py-3 px-4 rounded-lg transition duration-200"
                  >
                    Development Login (ohne OAuth)
                  </button>
                </>
              )}

              <div className="mt-6 text-center text-sm text-gray-500">
                <p>
                  Noch kein Account?{" "}
                  <a
                    href="https://vfl1848.unidy.de"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#002855] hover:text-[#001a3a] font-medium"
                  >
                    Jetzt registrieren
                  </a>
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Dev Login Form */}
              <form onSubmit={handleDevLogin} className="space-y-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                    Vorname
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    value={devFormData.firstName}
                    onChange={(e) => setDevFormData({ ...devFormData, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002855] text-gray-900"
                    placeholder="Max"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                    Nachname
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    value={devFormData.lastName}
                    onChange={(e) => setDevFormData({ ...devFormData, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002855] text-gray-900"
                    placeholder="Mustermann"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={devFormData.email}
                    onChange={(e) => setDevFormData({ ...devFormData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002855] text-gray-900"
                    placeholder="max@example.com"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#002855] hover:bg-[#001a3a] text-white font-semibold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Anmeldung läuft..." : "Als Test-User anmelden"}
                </button>
              </form>

              {/* Quick Login Buttons */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-2 text-center">Schnell-Login:</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => quickDevLogin("Max", "Mustermann")}
                    disabled={isLoading}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm py-2 px-3 rounded transition disabled:opacity-50"
                  >
                    Max Mustermann
                  </button>
                  <button
                    onClick={() => quickDevLogin("Anna", "Schmidt")}
                    disabled={isLoading}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm py-2 px-3 rounded transition disabled:opacity-50"
                  >
                    Anna Schmidt
                  </button>
                </div>
              </div>

              <button
                onClick={() => setIsDevLogin(false)}
                className="w-full mt-4 text-sm text-gray-600 hover:text-gray-800"
              >
                ← Zurück zu OAuth Login
              </button>
            </>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="text-xs text-gray-500 text-center">
            <p>Powered by VfL.ID</p>
            <p className="mt-1">
              {isDevLogin ? "Development Mode - Kein OAuth erforderlich" : "Sichere OAuth 2.0 Authentifizierung"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
