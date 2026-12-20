
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
  Languages,
} from "lucide-react";
import { useAuth } from "../components/auth-provider";

export default function LoginForm() {
  const router = useRouter();
  const { login, language, setLanguage, t } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function toggleLanguage() {
    setLanguage(language === "en" ? "mr" : "en");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login({ email, password });
      router.replace("/");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("loginFailed")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-decoration">
        <div className="login-decoration-content">
          <div className="login-brand-mark">र</div>
          <h1>रेशन मित्र</h1>
          <p className="login-brand-english">RATION MITRA</p>

          <div className="login-divider" />

          <h2>{t("loginTagline")}</h2>
          <p>{t("loginDescription")}</p>

          <div className="login-security">
            <ShieldCheck size={18} />
            {t("secureWorkspace")}
          </div>
        </div>
      </div>

      <div className="login-form-section">
        <div className="login-form-container">
          <div className="login-language-row">
            <button
              type="button"
              className="icon-button language-toggle"
              onClick={toggleLanguage}
              aria-label={t("switchLanguage")}
            >
              <Languages size={17} />
              {language === "en" ? "मराठी" : "English"}
            </button>
          </div>

          <div className="login-mobile-brand">
            <div className="brand-mark">र</div>
            <strong>रेशन मित्र</strong>
          </div>

          <div className="login-heading">
            <span>{t("welcomeBack")}</span>
            <h2>{t("signInTitle")}</h2>
            <p>{t("signInDescription")}</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="email">{t("emailAddress")}</label>

            <div className="login-input-wrapper">
              <Mail size={18} />
              <input
                id="email"
                type="email"
                placeholder="officer@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="username"
              />
            </div>

            <label htmlFor="password">{t("password")}</label>

            <div className="login-input-wrapper">
              <LockKeyhole size={18} />
              <input
                id="password"
                type="password"
                placeholder={t("passwordPlaceholder")}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            {error && <div className="login-error">{error}</div>}

            <button
              type="submit"
              className="login-submit"
              disabled={submitting}
            >
              {submitting ? t("signingIn") : t("signIn")}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="login-disclaimer">
            <ShieldCheck size={15} />
            {t("authorisedUsersOnly")}
          </div>

          <p className="login-copyright">
            रेशन मित्र · Ration Mitra
            <br />
            {t("assessmentPrototype")}
          </p>
        </div>
      </div>
    </div>
  );
}
