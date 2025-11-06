"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");
  const [settings, setSettings] = useState({
    // Allgemeine Einstellungen
    language: "de",
    timezone: "Europe/Berlin",
    emailNotifications: true,
    pushNotifications: false,
    smsNotifications: false,

    // Datenschutz
    profileVisibility: "public",
    showEmail: false,
    showPhone: false,
    dataSharing: false,

    // Benachrichtigungen
    ticketReminders: true,
    eventUpdates: true,
    newsletter: true,
    promotions: false,

    // Darstellung
    theme: "light",
    compactMode: false,
    showAnimations: true,
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const handleSave = async () => {
    setIsSaving(true);
    // Simuliere API-Call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
    // TODO: Hier würde die API-Integration zur VfL.ID API kommen
  };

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

  const tabs = [
    { id: "general", name: "Allgemein", icon: "⚙️" },
    { id: "notifications", name: "Benachrichtigungen", icon: "🔔" },
    { id: "privacy", name: "Datenschutz", icon: "🔒" },
    { id: "appearance", name: "Darstellung", icon: "🎨" },
    { id: "security", name: "Sicherheit", icon: "🛡️" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Einstellungen</h2>
            <p className="text-gray-600 mt-1">
              Verwalte deine Konto- und App-Einstellungen
            </p>
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[#002855] hover:bg-[#001a3a] text-white px-6 py-2 rounded-lg transition duration-200 disabled:opacity-50"
          >
            {isSaving ? "Speichert..." : "Änderungen speichern"}
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-1 p-2 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    px-4 py-3 text-sm font-medium whitespace-nowrap rounded-lg transition-colors
                    ${
                      activeTab === tab.id
                        ? "bg-gray-100 text-[#002855]"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                    }
                  `}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Allgemeine Einstellungen */}
            {activeTab === "general" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Allgemeine Einstellungen
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sprache
                      </label>
                      <select
                        value={settings.language}
                        onChange={(e) =>
                          setSettings({ ...settings, language: e.target.value })
                        }
                        className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002855] text-gray-900"
                      >
                        <option value="de">Deutsch</option>
                        <option value="en">English</option>
                        <option value="tr">Türkçe</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Zeitzone
                      </label>
                      <select
                        value={settings.timezone}
                        onChange={(e) =>
                          setSettings({ ...settings, timezone: e.target.value })
                        }
                        className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002855] text-gray-900"
                      >
                        <option value="Europe/Berlin">Berlin (GMT+1)</option>
                        <option value="Europe/London">London (GMT+0)</option>
                        <option value="America/New_York">New York (GMT-5)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">
                    Kommunikationskanäle
                  </h4>

                  <div className="space-y-3">
                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">E-Mail-Benachrichtigungen</div>
                        <div className="text-sm text-gray-600">Erhalte wichtige Updates per E-Mail</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.emailNotifications}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            emailNotifications: e.target.checked,
                          })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">Push-Benachrichtigungen</div>
                        <div className="text-sm text-gray-600">Erhalte Benachrichtigungen auf deinem Gerät</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.pushNotifications}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            pushNotifications: e.target.checked,
                          })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">SMS-Benachrichtigungen</div>
                        <div className="text-sm text-gray-600">Erhalte wichtige Updates per SMS</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.smsNotifications}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            smsNotifications: e.target.checked,
                          })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Benachrichtigungen */}
            {activeTab === "notifications" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Benachrichtigungseinstellungen
                  </h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Wähle aus, welche Benachrichtigungen du erhalten möchtest
                  </p>

                  <div className="space-y-3">
                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">Ticket-Erinnerungen</div>
                        <div className="text-sm text-gray-600">
                          Erinnerungen vor bevorstehenden Events
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.ticketReminders}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            ticketReminders: e.target.checked,
                          })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">Event-Updates</div>
                        <div className="text-sm text-gray-600">
                          Informationen über Spieländerungen und Updates
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.eventUpdates}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            eventUpdates: e.target.checked,
                          })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">Newsletter</div>
                        <div className="text-sm text-gray-600">
                          Monatlicher Newsletter mit News und Highlights
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.newsletter}
                        onChange={(e) =>
                          setSettings({ ...settings, newsletter: e.target.checked })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">Werbung und Angebote</div>
                        <div className="text-sm text-gray-600">
                          Exklusive Angebote und Rabatte
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.promotions}
                        onChange={(e) =>
                          setSettings({ ...settings, promotions: e.target.checked })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Datenschutz */}
            {activeTab === "privacy" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Datenschutz & Sichtbarkeit
                  </h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Kontrolliere, wer deine Informationen sehen kann
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Profil-Sichtbarkeit
                      </label>
                      <select
                        value={settings.profileVisibility}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            profileVisibility: e.target.value,
                          })
                        }
                        className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002855] text-gray-900"
                      >
                        <option value="public">Öffentlich</option>
                        <option value="members">Nur Mitglieder</option>
                        <option value="private">Privat</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">
                    Sichtbare Informationen
                  </h4>

                  <div className="space-y-3">
                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">E-Mail-Adresse anzeigen</div>
                        <div className="text-sm text-gray-600">
                          Andere können deine E-Mail-Adresse sehen
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.showEmail}
                        onChange={(e) =>
                          setSettings({ ...settings, showEmail: e.target.checked })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">Telefonnummer anzeigen</div>
                        <div className="text-sm text-gray-600">
                          Andere können deine Telefonnummer sehen
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.showPhone}
                        onChange={(e) =>
                          setSettings({ ...settings, showPhone: e.target.checked })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">Daten teilen</div>
                        <div className="text-sm text-gray-600">
                          Anonyme Nutzungsdaten zur Verbesserung teilen
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.dataSharing}
                        onChange={(e) =>
                          setSettings({ ...settings, dataSharing: e.target.checked })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">
                    Datenverwaltung
                  </h4>
                  <div className="space-y-2">
                    <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition text-gray-900">
                      Meine Daten herunterladen
                    </button>
                    <button className="w-full text-left px-4 py-3 bg-red-50 hover:bg-red-100 rounded-lg transition text-red-700">
                      Account löschen
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Darstellung */}
            {activeTab === "appearance" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Darstellungseinstellungen
                  </h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Passe das Aussehen der App an deine Vorlieben an
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Design-Modus
                      </label>
                      <div className="grid grid-cols-3 gap-3 max-w-md">
                        <button
                          onClick={() => setSettings({ ...settings, theme: "light" })}
                          className={`p-4 border-2 rounded-lg transition ${
                            settings.theme === "light"
                              ? "border-[#002855] bg-gray-100"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                        >
                          <div className="text-2xl mb-2">☀️</div>
                          <div className="text-sm font-medium text-gray-900">Hell</div>
                        </button>
                        <button
                          onClick={() => setSettings({ ...settings, theme: "dark" })}
                          className={`p-4 border-2 rounded-lg transition ${
                            settings.theme === "dark"
                              ? "border-[#002855] bg-gray-100"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                        >
                          <div className="text-2xl mb-2">🌙</div>
                          <div className="text-sm font-medium text-gray-900">Dunkel</div>
                        </button>
                        <button
                          onClick={() => setSettings({ ...settings, theme: "auto" })}
                          className={`p-4 border-2 rounded-lg transition ${
                            settings.theme === "auto"
                              ? "border-[#002855] bg-gray-100"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                        >
                          <div className="text-2xl mb-2">⚡</div>
                          <div className="text-sm font-medium text-gray-900">Auto</div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">
                    Anzeigeoptionen
                  </h4>

                  <div className="space-y-3">
                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">Kompakt-Modus</div>
                        <div className="text-sm text-gray-600">
                          Zeige mehr Inhalte auf einmal an
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.compactMode}
                        onChange={(e) =>
                          setSettings({ ...settings, compactMode: e.target.checked })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                      <div>
                        <div className="font-medium text-gray-900">Animationen anzeigen</div>
                        <div className="text-sm text-gray-600">
                          Sanfte Übergangseffekte und Animationen
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.showAnimations}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            showAnimations: e.target.checked,
                          })
                        }
                        className="w-5 h-5 text-[#002855] rounded focus:ring-2 focus:ring-[#002855]"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Sicherheit */}
            {activeTab === "security" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Sicherheitseinstellungen
                  </h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Schütze deinen Account mit zusätzlichen Sicherheitsmaßnahmen
                  </p>

                  <div className="space-y-4">
                    <div className="p-6 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-start">
                        <div className="text-2xl mr-4">✅</div>
                        <div>
                          <h4 className="font-semibold text-green-900 mb-1">
                            Dein Account ist sicher
                          </h4>
                          <p className="text-sm text-green-700">
                            Alle empfohlenen Sicherheitsmaßnahmen sind aktiviert
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium text-gray-900">Passwort ändern</div>
                            <div className="text-sm text-gray-600">
                              Zuletzt geändert vor 3 Monaten
                            </div>
                          </div>
                          <svg
                            className="w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </div>
                      </button>

                      <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium text-gray-900">
                              Zwei-Faktor-Authentifizierung
                            </div>
                            <div className="text-sm text-green-600">✓ Aktiviert</div>
                          </div>
                          <svg
                            className="w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </div>
                      </button>

                      <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium text-gray-900">Angemeldete Geräte</div>
                            <div className="text-sm text-gray-600">3 aktive Geräte</div>
                          </div>
                          <svg
                            className="w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </div>
                      </button>

                      <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium text-gray-900">Login-Verlauf</div>
                            <div className="text-sm text-gray-600">
                              Letzter Login vor 2 Stunden
                            </div>
                          </div>
                          <svg
                            className="w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">
                    Weitere Optionen
                  </h4>
                  <div className="space-y-2">
                    <button className="w-full text-left px-4 py-3 bg-red-50 hover:bg-red-100 rounded-lg transition text-red-700">
                      Alle Geräte abmelden
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}