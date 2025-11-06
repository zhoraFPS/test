"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

// Mock-Daten für Tickets
const mockTickets = [
  {
    id: 1,
    event: "VfL Bochum vs. FC Bayern München",
    date: "2024-12-15",
    time: "15:30",
    location: "Vonovia Ruhrstadion",
    category: "Bundesliga",
    seat: "Block 12, Reihe 8, Platz 15",
    status: "active",
    qrCode: "QR-CODE-12345",
  },
  {
    id: 2,
    event: "VfL Bochum vs. Borussia Dortmund",
    date: "2025-01-20",
    time: "18:30",
    location: "Vonovia Ruhrstadion",
    category: "Bundesliga",
    seat: "Block 12, Reihe 8, Platz 15",
    status: "upcoming",
    qrCode: "QR-CODE-67890",
  },
  {
    id: 3,
    event: "VfL Bochum vs. FC Schalke 04",
    date: "2024-10-05",
    time: "20:30",
    location: "Vonovia Ruhrstadion",
    category: "Bundesliga",
    seat: "Block 12, Reihe 8, Platz 15",
    status: "used",
    qrCode: "QR-CODE-11111",
  },
];

export default function TicketsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [filter, setFilter] = useState<"all" | "active" | "upcoming" | "used">("all");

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

  if (!session) return null;

  const filteredTickets =
    filter === "all"
      ? mockTickets
      : mockTickets.filter((ticket) => ticket.status === filter);

  const getStatusBadge = (status: string) => {
    const badges = {
      active: { bg: "bg-green-100", text: "text-green-800", label: "Aktiv" },
      upcoming: { bg: "bg-gray-100", text: "text-[#002855]", label: "Bevorstehend" },
      used: { bg: "bg-gray-100", text: "text-gray-800", label: "Verwendet" },
    };
    const badge = badges[status as keyof typeof badges];
    return (
      <span className={`px-3 py-1 ${badge.bg} ${badge.text} rounded-full text-sm font-medium`}>
        {badge.label}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Meine Tickets</h2>
            <p className="text-gray-600 mt-1">
              Verwalte deine Tickets und Buchungen
            </p>
          </div>
          <button className="bg-[#002855] hover:bg-[#001a3a] text-white px-6 py-2 rounded-lg transition duration-200">
            Neues Ticket kaufen
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Gesamt</div>
            <div className="text-3xl font-bold text-gray-900">{mockTickets.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Aktiv</div>
            <div className="text-3xl font-bold text-green-600">
              {mockTickets.filter((t) => t.status === "active").length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Bevorstehend</div>
            <div className="text-3xl font-bold text-[#002855]">
              {mockTickets.filter((t) => t.status === "upcoming").length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Verwendet</div>
            <div className="text-3xl font-bold text-gray-600">
              {mockTickets.filter((t) => t.status === "used").length}
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex space-x-2">
            {["all", "active", "upcoming", "used"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-4 py-2 rounded-lg transition ${
                  filter === f
                    ? "bg-[#002855] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {f === "all"
                  ? "Alle"
                  : f === "active"
                  ? "Aktiv"
                  : f === "upcoming"
                  ? "Bevorstehend"
                  : "Verwendet"}
              </button>
            ))}
          </div>
        </div>

        {/* Tickets List */}
        <div className="grid grid-cols-1 gap-4">
          {filteredTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden"
            >
              <div className="flex flex-col md:flex-row">
                {/* Left Section - Event Info */}
                <div className="flex-1 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {ticket.event}
                      </h3>
                      <span className="inline-block px-3 py-1 bg-gray-100 text-[#002855] rounded-full text-sm font-medium">
                        {ticket.category}
                      </span>
                    </div>
                    {getStatusBadge(ticket.status)}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center text-gray-700">
                      <svg
                        className="w-5 h-5 mr-2 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <span>
                        {new Date(ticket.date).toLocaleDateString("de-DE", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center text-gray-700">
                      <svg
                        className="w-5 h-5 mr-2 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span>{ticket.time} Uhr</span>
                    </div>

                    <div className="flex items-center text-gray-700">
                      <svg
                        className="w-5 h-5 mr-2 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <span>{ticket.location}</span>
                    </div>

                    <div className="flex items-center text-gray-700">
                      <svg
                        className="w-5 h-5 mr-2 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                        />
                      </svg>
                      <span>{ticket.seat}</span>
                    </div>
                  </div>
                </div>

                {/* Right Section - Actions */}
                <div className="bg-gray-50 p-6 flex flex-col justify-center items-center md:w-48">
                  <button
                    onClick={() => setSelectedTicket(ticket)}
                    className="w-full bg-[#002855] hover:bg-[#001a3a] text-white px-4 py-2 rounded-lg transition mb-2"
                  >
                    Details anzeigen
                  </button>
                  <button className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg transition text-sm">
                    Weiterleiten
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTickets.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">🎫</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Keine Tickets gefunden
            </h3>
            <p className="text-gray-600 mb-4">
              Du hast noch keine Tickets in dieser Kategorie.
            </p>
            <button className="bg-[#002855] hover:bg-[#001a3a] text-white px-6 py-2 rounded-lg transition">
              Tickets durchsuchen
            </button>
          </div>
        )}
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="bg-white rounded-lg max-w-md w-full p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Ticket Details
              </h3>
              <p className="text-gray-600">{selectedTicket.event}</p>
            </div>

            <div className="bg-gray-100 rounded-lg p-4 mb-6">
              <div className="w-48 h-48 bg-white mx-auto rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-2">📱</div>
                  <p className="text-sm text-gray-600">QR-Code</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {selectedTicket.qrCode}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Datum:</span>
                <span className="font-medium text-gray-900">
                  {new Date(selectedTicket.date).toLocaleDateString("de-DE")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Uhrzeit:</span>
                <span className="font-medium text-gray-900">
                  {selectedTicket.time} Uhr
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Sitzplatz:</span>
                <span className="font-medium text-gray-900">
                  {selectedTicket.seat}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                {getStatusBadge(selectedTicket.status)}
              </div>
            </div>

            <button
              onClick={() => setSelectedTicket(null)}
              className="w-full bg-[#002855] hover:bg-[#001a3a] text-white py-3 rounded-lg transition"
            >
              Schließen
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}