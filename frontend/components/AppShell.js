"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Users, UserPlus, Receipt, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Chatbot from "./Chatbot";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/customers/new", label: "Add Customer", icon: UserPlus },
  { href: "/invoices", label: "Invoices", icon: Receipt }
];

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand-mark">CRM</div>
          <strong>CRM System</strong>
        </div>

        <nav className="nav">
          {links.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link key={item.href} href={item.href} className={isActive ? "active" : ""}>
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}

          <button type="button" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </nav>
      </aside>

      <main className="main">{children}</main>
      <Chatbot />
    </div>
  );
}
