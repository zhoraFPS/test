"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Link from "next/link";
import { FiUser, FiTag, FiSettings, FiTrendingUp, FiCalendar, FiAward, FiArrowRight } from "react-icons/fi";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!session) {
    return null;
  }

  const user = session.user;
  const firstName = (user as any).firstName || "";
  const lastName = (user as any).lastName || "";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Card */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex items-center space-x-4 mb-6">
            <div className="bg-[#002855] text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold">
              {firstName.charAt(0)}{lastName.charAt(0)}
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                Willkommen zurück!
              </h2>
              <p className="text-xl text-gray-600 mt-1">
                {firstName} {lastName}
              </p>
            </div>
          </div>

          <div className="border-t pt-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Deine Kontoinformationen
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Vorname</p>
                <p className="text-lg font-medium text-gray-900">
                  {firstName || "Nicht verfügbar"}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Nachname</p>
                <p className="text-lg font-medium text-gray-900">
                  {lastName || "Nicht verfügbar"}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">E-Mail</p>
                <p className="text-lg font-medium text-gray-900">
                  {user.email || "Nicht verfügbar"}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Benutzer-ID</p>
                <p className="text-lg font-medium text-gray-900 truncate">
                  {(user as any).id || "Nicht verfügbar"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-[#002855] rounded-lg shadow-md p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Aktive Tickets</p>
                <p className="text-3xl font-bold mt-1">3</p>
              </div>
              <FiTag className="w-8 h-8 opacity-50" />
            </div>
          </div>

          <div className="bg-[#002855] rounded-lg shadow-md p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Bevorstehende Events</p>
                <p className="text-3xl font-bold mt-1">2</p>
              </div>
              <FiCalendar className="w-8 h-8 opacity-50" />
            </div>
          </div>

          <div className="bg-[#002855] rounded-lg shadow-md p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Mitglied seit</p>
                <p className="text-2xl font-bold mt-1">Nov 2024</p>
              </div>
              <FiAward className="w-8 h-8 opacity-50" />
            </div>
          </div>

          <div className="bg-[#002855] rounded-lg shadow-md p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Treuepunkte</p>
                <p className="text-3xl font-bold mt-1">250</p>
              </div>
              <FiTrendingUp className="w-8 h-8 opacity-50" />
            </div>
          </div>
        </div>

        {/* Service Cards */}
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Schnellzugriff</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link href="/profile">
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="text-[#002855] mb-4">
                  <FiUser className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Mein Profil
                </h3>
                <p className="text-gray-600 mb-4">
                  Verwalte deine persönlichen Daten und Einstellungen
                </p>
                <div className="text-[#002855] font-medium flex items-center">
                  Zum Profil
                  <FiArrowRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>

            <Link href="/tickets">
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="text-[#002855] mb-4">
                  <FiTag className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Meine Tickets
                </h3>
                <p className="text-gray-600 mb-4">
                  Übersicht über deine Tickets und Buchungen
                </p>
                <div className="text-[#002855] font-medium flex items-center">
                  Zu meinen Tickets
                  <FiArrowRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>

            <Link href="/settings">
              <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="text-[#002855] mb-4">
                  <FiSettings className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Einstellungen
                </h3>
                <p className="text-gray-600 mb-4">
                  Konto- und Sicherheitseinstellungen
                </p>
                <div className="text-[#002855] font-medium flex items-center">
                  Zu den Einstellungen
                  <FiArrowRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>
          </div>
        </div>


      </div>
    </DashboardLayout>
  );
}
