"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  HelpCircle,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "./auth-provider";

export default function Sidebar() {
  const pathname = usePathname();
  const { t } = useAuth();

  const navigation = [
    {
      title: t("mainDepartment"),
      items: [
        {
          label: t("dashboard"),
          href: "/",
          icon: LayoutDashboard,
        },
        {
          label: t("applications"),
          href: "/applications",
          icon: FileText,
        },
      ],
    },
  ];

  return (
    <aside className="sidebar">
      <Link href="/" className="brand">
        <div className="brand-mark">र</div>

        <div>
          <div className="brand-name">रेशन मित्र</div>
          <div className="brand-subtitle">RATION MITRA</div>
        </div>
      </Link>

      <div className="workspace-label">
        {t("workspaceLabel")}
      </div>

      <nav className="side-navigation">
        {navigation.map((group) => (
          <div className="nav-group" key={group.title}>
            <div className="nav-group-title">
              {group.title}
            </div>

            {group.items.map((item) => {
              const Icon = item.icon;

              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  href={item.href}
                  key={item.href}
                  className={`nav-link ${active ? "active" : ""}`}
                >
                  <Icon size={18} strokeWidth={1.8} />

                  <span>{item.label}</span>

                  {active && (
                    <ChevronRight
                      size={15}
                      className="nav-arrow"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <Link href="/applications" className="nav-link">
          <HelpCircle size={18} />
          <span>{t("helpSupport")}</span>
        </Link>

        <div className="sidebar-footer">
          <div className="secure-icon">
            <ShieldCheck size={19} />
          </div>

          <div>
            <div className="secure-title">
              {t("secureWorkspace")}
            </div>

            <div className="secure-subtitle">
              {t("officerAccess")}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}