"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";
import NewHeader from "./NewHeader";
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaTiktok } from "react-icons/fa";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#002855]"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <NewHeader />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-[#002855] text-white pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12">
            {/* Column 1: Der VfL */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold uppercase tracking-wider">Der VfL</h3>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition">News</a></li>
                <li><a href="#" className="hover:text-white transition">Teams</a></li>
                <li><a href="#" className="hover:text-white transition">Stadion</a></li>
                <li><a href="#" className="hover:text-white transition">Mitgliedschaft</a></li>
                <li><a href="#" className="hover:text-white transition">Clubgeschichte</a></li>
              </ul>
            </div>

            {/* Column 2: Tickets */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold uppercase tracking-wider">Tickets</h3>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition">Dauerkarten</a></li>
                <li><a href="#" className="hover:text-white transition">Tageskarten</a></li>
                <li><a href="#" className="hover:text-white transition">Auswärtskarten</a></li>
                <li><a href="#" className="hover:text-white transition">Ticket-Zweitmarkt</a></li>
              </ul>
            </div>

            {/* Column 3: Fanshop */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold uppercase tracking-wider">Fanshop</h3>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition">Trikots</a></li>
                <li><a href="#" className="hover:text-white transition">Kleidung</a></li>
                <li><a href="#" className="hover:text-white transition">Ausrüstung</a></li>
                <li><a href="#" className="hover:text-white transition">Souvenirs</a></li>
              </ul>
            </div>

            {/* Column 4: Social Media */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold uppercase tracking-wider">Social Media</h3>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-300 hover:text-white transition"><FaFacebookF size={24} /></a>
                <a href="#" className="text-gray-300 hover:text-white transition"><FaTwitter size={24} /></a>
                <a href="#" className="text-gray-300 hover:text-white transition"><FaInstagram size={24} /></a>
                <a href="#" className="text-gray-300 hover:text-white transition"><FaYoutube size={24} /></a>
                <a href="#" className="text-gray-300 hover:text-white transition"><FaTiktok size={24} /></a>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-blue-800 py-6 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>© 2024 VfL Bochum 1848 | Powered by VfL.ID</p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <a href="#" className="hover:text-white transition">Kontakt</a>
              <a href="#" className="hover:text-white transition">Datenschutz</a>
              <a href="#" className="hover:text-white transition">Impressum</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}