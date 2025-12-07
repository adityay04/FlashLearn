// components/Breadcrumb.tsx
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export default function Breadcrumb() {
  const pathname = usePathname();
  
  if (pathname === "/dashboard") return null;

  const paths = pathname.split("/").filter(Boolean);
  
  // Friendly names for paths
  const getFriendlyName = (path: string) => {
    const names: Record<string, string> = {
      "dashboard": "Dashboard",
      "study": "Study",
      "library": "Library",
      "ai-generate": "AI Generate",
      "analytics": "Analytics",
      "login": "Login",
      "signup": "Sign Up"
    };
    return names[path] || path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, " ");
  };

  return (
    <nav className="flex items-center gap-2 text-sm text-gray-600 mb-6">
      <Link 
        href="/dashboard" 
        className="flex items-center gap-1 hover:text-black transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>Dashboard</span>
      </Link>
      
      {paths.map((path, index) => {
        const href = "/" + paths.slice(0, index + 1).join("/");
        const name = getFriendlyName(path);
        
        return (
          <div key={href} className="flex items-center gap-2">
            <ChevronRight className="w-4 h-4 text-gray-400" />
            {index === paths.length - 1 ? (
              <span className="text-black font-medium">{name}</span>
            ) : (
              <Link 
                href={href} 
                className="hover:text-black transition-colors"
              >
                {name}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}