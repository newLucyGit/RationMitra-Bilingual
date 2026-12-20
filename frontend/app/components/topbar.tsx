"use client";

import { Bell, LogOut, Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";

export default function Topbar() {
  const {
    user,
    logout,
    language,
    setLanguage,
    t,
  } = useAuth();

  const router = useRouter();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  function toggleLanguage() {
    setLanguage(language === "en" ? "mr" : "en");
  }

  const displayName = user?.name || user?.email || t("officer");

  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>महाराष्ट्र शासन</span>
        <span className="breadcrumb-divider">/</span>
        <strong>{t("workspace")}</strong>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-button language-toggle"
          onClick={toggleLanguage}
          aria-label={
            language === "en"
              ? "Switch language to Marathi"
              : "भाषा इंग्रजीमध्ये बदला"
          }
          title={
            language === "en"
              ? "Switch to Marathi"
              : "Switch to English"
          }
        >
          <Languages size={17} />
          <span>{language === "en" ? "मराठी" : "English"}</span>
        </button>

        <button
          type="button"
          className="icon-button"
          aria-label={t("notifications")}
          title={t("notifications")}
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="profile">
          <div className="avatar">{initials}</div>

          <div className="profile-info">
            <strong>{displayName}</strong>
            <span>
              {user?.roles?.join(", ") || t("officer")}
            </span>
          </div>

          <button
            type="button"
            className="icon-button logout-button"
            onClick={handleLogout}
            title={t("signOut")}
            aria-label={t("signOut")}
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
