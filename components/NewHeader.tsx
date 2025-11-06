"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

import { FiHome, FiUser, FiTag, FiShoppingCart, FiSettings } from "react-icons/fi";

const NewHeader = () => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const user = session?.user;
  const firstName = (user as any)?.firstName || "";
  const lastName = (user as any)?.lastName || "";

  const navigation = [
    { name: "Dashboard", href: "/home", icon: <FiHome className="w-5 h-5" /> },
    { name: "Mein Profil", href: "/profile", icon: <FiUser className="w-5 h-5" /> },
    { name: "Meine Tickets", href: "/tickets", icon: <FiTag className="w-5 h-5" /> },
    { name: "Bestellungen", href: "/orders", icon: <FiShoppingCart className="w-5 h-5" /> },
    { name: "Einstellungen", href: "/settings", icon: <FiSettings className="w-5 h-5" /> },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo and Navigation Links */}
          <div className="flex items-center space-x-8">
            <Link href="/home">
              <Image 
                src="/VfL_Logo.svg" 
                alt="VfL Bochum Logo" 
                width={50} 
                height={50} 
              />
            </Link>
            <nav className="hidden md:flex items-center space-x-8">
              {navigation.map((item) => (
                <Link 
                  key={item.name} 
                  href={item.href} 
                  className={`
                    flex items-center space-x-2 text-base font-semibold pb-1 transition-colors
                    ${isActive(item.href) 
                      ? 'text-[#002855]' 
                      : 'text-gray-600 hover:text-[#002855]'
                    }
                  `}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* User Info and Logout */}
          <div className="flex items-center space-x-4">
            {session && (
              <div className="hidden sm:flex items-center space-x-2">
                <div className="bg-[#002855] text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                  {firstName.charAt(0)}{lastName.charAt(0)}
                </div>
                <span className="text-sm font-medium text-gray-700">
                  {firstName} {lastName}
                </span>
              </div>
            )}
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="bg-[#002855] hover:bg-[#001a3a] text-white px-4 py-2 rounded-lg transition duration-200 text-sm"
            >
              Abmelden
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default NewHeader;

