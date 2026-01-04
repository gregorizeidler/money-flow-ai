'use client';

import Link from "next/link";
import { useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  LayoutDashboard, 
  MessageSquare, 
  Settings, 
  Wallet, 
  TrendingUp, 
  Trophy,
  PieChart,
  LogOut
} from "lucide-react";

interface User {
  name: string | null;
  role: 'USER' | 'ADMIN';
}

export default function Navbar() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const token = searchParams.get('token');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (token) localStorage.setItem('dashboardToken', token);
    const activeToken = token || localStorage.getItem('dashboardToken');

    if (activeToken) {
      fetch(`http://localhost:4000/api/stats?token=${activeToken}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => data?.user && setUser(data.user))
        .catch(() => localStorage.removeItem('dashboardToken'));
    }
  }, [token]);

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Target, label: "Metas", href: "/goals" },
    { icon: Star, label: "Assinatura", href: "/pricing" },
    { icon: MessageSquare, label: "Chat", href: "/chat" },
    { icon: Wallet, label: "Conexão", href: "/connection" },
  ];

  return (
    <aside className="w-full md:w-64 bg-[#111113] border-r border-white/5 flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
            <TrendingUp className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            MoneyFlow
          </span>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={`${item.href}${token ? `?token=${token}` : ''}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive 
                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" 
                : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "text-blue-400" : "group-hover:text-white"}`} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-400 to-red-500 flex items-center justify-center text-white font-bold">
              {user?.name?.[0] || "U"}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user?.name || "Usuário"}</p>
              <p className="text-xs text-gray-500 truncate">Nível 12 • Bronze</p>
            </div>
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full w-[65%] rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
          </div>
        </div>
        
        <button 
          onClick={() => {
            localStorage.removeItem('dashboardToken');
            window.location.href = '/';
          }}
          className="w-full flex items-center gap-3 px-4 py-3 mt-4 text-gray-500 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm">Sair</span>
        </button>
      </div>
    </aside>
  );
}
