
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import { getApplications } from "../lib/api";
import { useAuth } from "./auth-provider";
import type { Application, ApplicationStatus } from "../lib/types";

function statusClass(status: ApplicationStatus) {
  const classes: Record<ApplicationStatus, string> = {
    RECEIVED: "status-blue",
    INITIAL_REVIEW: "status-blue",
    DOCUMENT_REVIEW: "status-amber",
    FINAL_REVIEW: "status-purple",
    RETURNED: "status-red",
    APPROVED: "status-green",
    REJECTED: "status-red",
  };

  return classes[status];
}

export default function Dashboard() {
  const { user, t, language } = useAuth();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const statusLabels: Record<ApplicationStatus, string> = {
    RECEIVED: t("received"),
    INITIAL_REVIEW: t("initialReviewStatus"),
    DOCUMENT_REVIEW: t("documentReviewStatus"),
    FINAL_REVIEW: t("finalReviewStatus"),
    RETURNED: t("returnedStatus"),
    APPROVED: t("approvedStatus"),
    REJECTED: t("rejectedStatus"),
  };

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const data = await getApplications();
      setApplications(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("unableDashboard")
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = useMemo(() => [
    {
      label: t("totalApplications"),
      value: applications.length,
      change: t("applicationsRecorded"),
      icon: FileText,
      color: "green",
    },
    {
      label: t("pendingReview"),
      value: applications.filter((app) =>
        ["RECEIVED", "INITIAL_REVIEW", "DOCUMENT_REVIEW", "FINAL_REVIEW"].includes(
          app.status,
        ),
      ).length,
      change: t("awaitingAction"),
      icon: Clock3,
      color: "amber",
    },
    {
      label: t("approved"),
      value: applications.filter((app) => app.status === "APPROVED").length,
      change: t("humanDecisions"),
      icon: CheckCircle2,
      color: "blue",
    },
    {
      label: t("returned"),
      value: applications.filter((app) => app.status === "RETURNED").length,
      change: t("awaitingCorrections"),
      icon: AlertCircle,
      color: "red",
    },
  ], [applications, language]);

  const recentApplications = useMemo(
    () => [...applications]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime(),
      )
      .slice(0, 5),
    [applications],
  );

  const canCreate =
    user?.roles.includes("administrator") ||
    user?.roles.includes("scrutiny_officer");

  const displayName = user?.name || user?.email || t("officer");

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">{t("dashboardEyebrow")}</div>
          <h1>नमस्कार, {displayName} <span>👋</span></h1>
          <p>
            {t("welcome")} {t("latestActivity")}
          </p>
        </div>

        <div className="application-heading-actions">
          <button
            className="secondary-button"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={15} />
            {t("refresh")}
          </button>

          {canCreate && (
            <Link href="/applications" className="primary-button">
              <Plus size={17} />
              {t("newApplication")}
            </Link>
          )}
        </div>
      </section>

      {error && (
        <div className="application-error">
          <strong>{t("unableDashboard")}</strong>
          <span>{error}</span>
          <button onClick={loadDashboard}>{t("tryAgain")}</button>
        </div>
      )}

      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="stat-card" key={stat.label}>
              <div className="stat-top">
                <span>{stat.label}</span>
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={19} />
                </div>
              </div>

              <div className="stat-value">
                {loading ? "—" : stat.value}
              </div>
              <div className="stat-change">{stat.change}</div>
            </article>
          );
        })}
      </section>

      <section className="dashboard-grid">
        <div className="panel applications-panel">
          <div className="panel-heading">
            <div>
              <h2>{t("recentApplications")}</h2>
              <p>{t("latestRecorded")}</p>
            </div>

            <Link href="/applications" className="text-link">
              {t("viewAll")} <ArrowUpRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="application-state">
              <div className="loading-spinner" />
              <p>{t("loadingApplications")}</p>
            </div>
          ) : recentApplications.length === 0 ? (
            <div className="application-state">
              <FileText size={30} />
              <strong>{t("noApplications")}</strong>
              <p>{t("applicationsAppear")}</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>{t("application")}</th>
                    <th>{t("applicant")}</th>
                    <th>{t("district")}</th>
                    <th>{t("submitted")}</th>
                    <th>{t("status")}</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {recentApplications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <strong className="application-id">
                          {app.application_number}
                        </strong>
                        <span className="table-subtitle">
                          {app.application_type.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="applicant-name">{app.applicant_name}</td>
                      <td>{app.district}</td>
                      <td>
                        {new Date(app.created_at).toLocaleDateString(
                          language === "mr" ? "mr-IN" : "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </td>
                      <td>
                        <span className={`status-badge ${statusClass(app.status)}`}>
                          {statusLabels[app.status]}
                        </span>
                      </td>
                      <td>
                        <Link
                          href={`/applications/${app.id}`}
                          className="table-action"
                          aria-label={`${t("viewAll")} ${app.application_number}`}
                        >
                          <ArrowRight size={17} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="panel-footer">
            <span>
              {t("showing")} {loading ? "..." : recentApplications.length}{" "}
              {t("of")} {loading ? "..." : applications.length}{" "}
              {t("applications").toLowerCase()}
            </span>
            <Link href="/applications" className="text-link">
              {t("browseApplications")} <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <aside className="right-column">
          <div className="panel workflow-panel">
            <div className="panel-heading">
              <div>
                <h2>{t("workflowOverview")}</h2>
                <p>{t("applicationsAtStages")}</p>
              </div>
            </div>

            {[
              {
                label: t("initialReview"),
                status: "INITIAL_REVIEW",
                color: "fill-green",
              },
              {
                label: t("documentReview"),
                status: "DOCUMENT_REVIEW",
                color: "fill-amber",
              },
              {
                label: t("finalReview"),
                status: "FINAL_REVIEW",
                color: "fill-blue",
              },
            ].map((stage) => {
              const count = applications.filter(
                (app) => app.status === stage.status,
              ).length;

              const percentage = applications.length
                ? (count / applications.length) * 100
                : 0;

              return (
                <div className="workflow-item" key={stage.status}>
                  <div className="workflow-label">
                    <span>{stage.label}</span>
                    <strong>{loading ? "—" : count}</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${stage.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}

            <Link href="/applications" className="workflow-link">
              {t("exploreApplications")} <ArrowRight size={15} />
            </Link>
          </div>

          <div className="ai-card">
            <div className="ai-card-icon">
              <Sparkles size={21} />
            </div>
            <div className="ai-card-tag">{t("aiWorkspace")}</div>
            <h3>{t("smarterReviews")}</h3>
            <p>{t("aiDescription")}</p>
            <div className="ai-note">
              <span className="ai-pulse" />
              {t("humanDecision")}
            </div>
          </div>
        </aside>
      </section>

      <footer className="dashboard-footer">
        <span>रेशन मित्र · Ration Mitra</span>
        <span>Assessment prototype · Synthetic demonstration data</span>
      </footer>
    </div>
  );
}
