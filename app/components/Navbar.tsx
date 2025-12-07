// components/Navbar.tsx
"use client";

import { useState, useEffect } from "react";
import { removeToken } from "../lib/auth";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { 
  Book, 
  Plus, 
  Settings, 
  LogOut, 
  Home,
  Brain,
  Library,
  Sparkles,
  BarChart3,
  Menu,
  X,
  ChevronDown
} from "lucide-react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    removeToken();
    router.push("/login");
  };

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: <Home className="w-4 h-4" /> },
    { name: "Study", href: "/study", icon: <Brain className="w-4 h-4" /> },
    { name: "Library", href: "/library", icon: <Library className="w-4 h-4" /> },
    { name: "AI Generate", href: "/ai-generate", icon: <Sparkles className="w-4 h-4" /> },
    { name: "Analytics", href: "/analytics", icon: <BarChart3 className="w-4 h-4" /> },
  ];

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuOpen) {
        const userMenu = document.getElementById("user-menu");
        if (userMenu && !userMenu.contains(event.target as Node)) {
          setUserMenuOpen(false);
        }
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuOpen]);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? "bg-white/95 backdrop-blur-md border-b border-gray-100 py-3 shadow-sm" 
          : "bg-white border-b border-gray-100 py-4"
      }`}>
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-center">
            {/* Logo/Home Button - ALWAYS VISIBLE */}
            <Link 
              href="/dashboard" 
              className="flex items-center gap-3 group"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center group-hover:bg-gray-900 transition">
                <Book className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 hidden md:block">FlashLearn</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                    pathname === item.href
                      ? "bg-black text-white"
                      : "text-gray-600 hover:text-black hover:bg-gray-100"
                  }`}
                >
                  {item.icon}
                  <span className="font-medium">{item.name}</span>
                </Link>
              ))}
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3">
              {/* Quick Create Button */}
              <button 
                onClick={() => router.push("/ai-generate")}
                className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-black text-white rounded-lg hover:bg-gray-900 transition-all duration-200"
              >
                <Plus className="w-4 h-4" />
                <span>Create with AI</span>
              </button>
              
              {/* User Menu */}
              <div className="relative" id="user-menu">
                <button 
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition"
                >
                  <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-700">
                    <span className="font-medium">A</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>
                
                {/* User Dropdown */}
                {userMenuOpen && (
                  <div className="absolute right-0 top-12 w-48 bg-white border border-gray-200 rounded-lg shadow-lg animate-in slide-in-from-top-5">
                    <div className="p-3">
                      <div className="flex items-center gap-3 mb-3 pb-3 border-b border-gray-100">
                        <div className="w-9 h-9 rounded-full bg-black flex items-center justify-center text-white">
                          <span className="font-medium">A</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Adi</p>
                          <p className="text-xs text-gray-500">adi@gmail.com</p>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <Link 
                          href="/dashboard"
                          className="w-full text-left px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-md transition text-sm flex items-center gap-2"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Home className="w-4 h-4" />
                          Dashboard
                        </Link>
                        <Link 
                          href="/ai-generate"
                          className="w-full text-left px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-md transition text-sm flex items-center gap-2"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Sparkles className="w-4 h-4" />
                          AI Generate
                        </Link>
                        <Link 
                          href="/library"
                          className="w-full text-left px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-md transition text-sm flex items-center gap-2"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Library className="w-4 h-4" />
                          Library
                        </Link>
                        <button className="w-full text-left px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-md transition text-sm flex items-center gap-2">
                          <Settings className="w-4 h-4" />
                          Settings
                        </button>
                        <button 
                          onClick={handleLogout}
                          className="w-full text-left px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-md transition text-sm flex items-center gap-2"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-black rounded-lg hover:bg-gray-100 transition"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Menu Panel */}
          <div className="absolute top-0 right-0 h-full w-72 bg-white shadow-2xl animate-in slide-in-from-right-5">
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-lg bg-black flex items-center justify-center">
                    <Book className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">FlashLearn</p>
                    <p className="text-xs text-gray-500">Learning Platform</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center text-white">
                    <span className="font-medium">A</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Adi</p>
                    <p className="text-xs text-gray-500">adi@gmail.com</p>
                  </div>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 p-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                      pathname === item.href
                        ? "bg-black text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {item.icon}
                    <span className="font-medium">{item.name}</span>
                  </Link>
                ))}
              </div>

              {/* Actions */}
              <div className="p-4 border-t border-gray-100 space-y-2">
                <button 
                  onClick={() => {
                    router.push("/ai-generate");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create with AI</span>
                </button>
                
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}