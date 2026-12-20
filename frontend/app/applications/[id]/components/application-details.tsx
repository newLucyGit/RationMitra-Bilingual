
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Download,
  Upload,
  RefreshCw,
  Clock3,
  Sparkles,
  ShieldCheck,
  MapPin,
  User,
  CalendarDays,
  X,
} from "lucide-react";

import {
  getApplication,
  getDocuments,
  getWorkflowHistory,
  getAuditHistory,
  getAIAnalyses,
  uploadDocument,
  downloadDocument,
  analyzeApplication,
} from "../../../lib/api";

import type {
  ApplicationDocument,
  WorkflowEvent,
  AuditEvent,
  AIAnalysis,
} from "../../../lib/api";

import type { Application, ApplicationStatus, ApplicationType } from "../../../lib/types";

import { useAuth } from "../../../components/auth-provider";
import WorkflowActions from "./workflow-actions";

type Tab = "overview" | "documents" | "workflow" | "ai" | "audit";

const statusClasses: Record<ApplicationStatus, string> = {
  RECEIVED: "status-blue",
  INITIAL_REVIEW: "status-blue",
  DOCUMENT_REVIEW: "status-amber",
  FINAL_REVIEW: "status-purple",
  RETURNED: "status-red",
  APPROVED: "status-green",
  REJECTED: "status-red",
};

const statusKeys: Record<ApplicationStatus, string> = {
  RECEIVED: "received",
  INITIAL_REVIEW: "initialReviewStatus",
  DOCUMENT_REVIEW: "documentReviewStatus",
  FINAL_REVIEW: "finalReviewStatus",
  RETURNED: "returnedStatus",
  APPROVED: "approvedStatus",
  REJECTED: "rejectedStatus",
};

const applicationTypeKeys: Record<ApplicationType, string> = {
  NEW_RATION_CARD: "newRationCard",
  NAME_CORRECTION: "nameCorrection",
  ADD_MEMBER: "addMember",
  REMOVE_MEMBER: "removeMember",
  ADDRESS_CHANGE: "addressChange",
  DUPLICATE_CARD: "duplicateCard",
};

function formatDate(value: string, language: "en" | "mr") {
  return new Date(value).toLocaleString(
    language === "mr" ? "mr-IN" : "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );
}

export default function ApplicationDetails({
  applicationId,
}: {
  applicationId: string;
}) {
  const id = Number(applicationId);
  const { user, t, language } = useAuth();

  const statusLabels = Object.fromEntries(
    Object.entries(statusKeys).map(([status, key]) => [status, t(key as never)]),
  ) as Record<ApplicationStatus, string>;

  const applicationTypeLabels = Object.fromEntries(
    Object.entries(applicationTypeKeys).map(([type, key]) => [type, t(key as never)]),
  ) as Record<ApplicationType, string>;

  const [aiRunning, setAiRunning] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiSuccess, setAiSuccess] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");

  const [application, setApplication] = useState<Application | null>(null);
  const [documents, setDocuments] = useState<ApplicationDocument[]>([]);
  const [workflow, setWorkflow] = useState<WorkflowEvent[]>([]);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [analyses, setAnalyses] = useState<AIAnalysis[]>([]);

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState("IDENTITY_PROOF");
  const [description, setDescription] = useState("");

  const loadDetails = useCallback(async () => {
    if (!Number.isInteger(id) || id <= 0) {
      setError("Invalid application ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [app, docs, events, auditEvents, aiResults] =
        await Promise.all([
          getApplication(id),
          getDocuments(id),
          getWorkflowHistory(id),
          getAuditHistory(id),
          getAIAnalyses(id),
        ]);

      setApplication(app);
      setDocuments(docs);
      setWorkflow(events);
      setAudit(auditEvents);
      setAnalyses(aiResults);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load application details.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedFile) {
      setUploadError(t("pleaseSelectDocument"));
      return;
    }

    setUploading(true);
    setUploadError("");

    try {
      await uploadDocument(id, selectedFile, documentType, description);
      setShowUpload(false);
      setSelectedFile(null);
      setDescription("");
      await loadDetails();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : t("documentUploadFailed"),
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(document: ApplicationDocument) {
    try {
      const blob = await downloadDocument(document.id);
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");

      link.href = url;
      link.download = document.original_filename;
      link.click();

      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err instanceof Error ? err.message : t("downloadFailed"));
    }
  }

  async function handleRunAI() {
    if (!application) return;

    setAiError("");
    setAiSuccess("");

    const stageByStatus = {
      INITIAL_REVIEW: "INITIAL_REVIEW",
      DOCUMENT_REVIEW: "DOCUMENT_REVIEW",
      FINAL_REVIEW: "FINAL_REVIEW",
    } as const;

    const stage =
      stageByStatus[application.status as keyof typeof stageByStatus];

    if (!stage) {
      setAiError(t("aiUnavailable"));
      return;
    }

    const requiredRole = {
      INITIAL_REVIEW: "scrutiny_officer",
      DOCUMENT_REVIEW: "reviewing_officer",
      FINAL_REVIEW: "decision_officer",
    }[stage];

    const roles = user?.roles ?? [];

    if (!roles.includes(requiredRole) && !roles.includes("administrator")) {
      setAiError(
        t("aiRoleRequired").replace(
          "{role}",
          requiredRole.replaceAll("_", " "),
        ),
      );
      return;
    }

    try {
      setAiRunning(true);

      await analyzeApplication(id, {
        stage,
        additional_context: additionalContext.trim(),
      });

      const updatedAnalyses = await getAIAnalyses(id);
      setAnalyses(updatedAnalyses);
      setAdditionalContext("");
      setAiSuccess(t("aiSuccess"));
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Unable to run AI analysis.",
      );
    } finally {
      setAiRunning(false);
    }
  }

  if (loading) {
    return (
      <div className="application-state">
        <div className="loading-spinner" />
        <p>{t("loadingApplications")}</p>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="detail-error">
        <h2>{t("unableToOpen")}</h2>
        <p>{error || t("applicationNotFound")}</p>
        <Link href="/applications" className="primary-button">
          <ArrowLeft size={16} />
          {t("backToApplications")}
        </Link>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "overview", label: t("overview") },
    { id: "documents", label: t("documents"), count: documents.length },
    { id: "workflow", label: t("workflow"), count: workflow.length },
    { id: "ai", label: t("aiAnalysis"), count: analyses.length },
    { id: "audit", label: t("auditHistory"), count: audit.length },
  ];

  const documentTypeLabels: Record<string, string> = {
    IDENTITY_PROOF: t("identityProof"),
    ADDRESS_PROOF: t("addressProof"),
    AGE_PROOF: t("ageProof"),
    INCOME_PROOF: t("incomeProof"),
    OTHER: t("other"),
  };

  return (
    <div className="detail-page">
      <Link href="/applications" className="back-link">
        <ArrowLeft size={16} />
        {t("backToApplications")}
      </Link>

      <section className="detail-header">
        <div>
          <div className="eyebrow">{t("detailEyebrow")}</div>
          <h1>{application.application_number}</h1>
          <p>{t("detailDescription")}</p>
        </div>

        <div className="detail-header-actions">
          <span className={`status-badge ${statusClasses[application.status]}`}>
            {statusLabels[application.status]}
          </span>
          <button
            className="secondary-button"
            onClick={loadDetails}
            disabled={loading}
          >
            <RefreshCw size={15} />
            {t("refresh")}
          </button>
        </div>
      </section>

      <section className="detail-summary-grid">
        <div className="detail-summary-card">
          <User size={18} />
          <div>
            <span>{t("applicant")}</span>
            <strong>{application.applicant_name}</strong>
          </div>
        </div>

        <div className="detail-summary-card">
          <FileText size={18} />
          <div>
            <span>{t("applicationType")}</span>
            <strong>{applicationTypeLabels[application.application_type]}</strong>
          </div>
        </div>

        <div className="detail-summary-card">
          <MapPin size={18} />
          <div>
            <span>{t("location")}</span>
            <strong>{application.district}, {application.taluka}</strong>
          </div>
        </div>

        <div className="detail-summary-card">
          <CalendarDays size={18} />
          <div>
            <span>{t("submitted")}</span>
            <strong>{formatDate(application.created_at, language)}</strong>
          </div>
        </div>
      </section>

      <section className="panel detail-panel">
        <div className="detail-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`detail-tab ${activeTab === tab.id ? "selected" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="tab-count">{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        <div className="detail-tab-content">
          {activeTab === "overview" && (
            <div className="overview-content">
              <div className="section-heading">
                <h2>{t("applicantInformation")}</h2>
                <p>{t("recordedInformation")}</p>
              </div>

              <div className="detail-fields">
                <div>
                  <span>{t("applicationNumber")}</span>
                  <strong>{application.application_number}</strong>
                </div>
                <div>
                  <span>{t("applicantName")}</span>
                  <strong>{application.applicant_name}</strong>
                </div>
                <div>
                  <span>{t("district")}</span>
                  <strong>{application.district}</strong>
                </div>
                <div>
                  <span>{t("taluka")}</span>
                  <strong>{application.taluka}</strong>
                </div>
                <div>
                  <span>{t("village")}</span>
                  <strong>{application.village}</strong>
                </div>
                <div>
                  <span>{t("applicationType")}</span>
                  <strong>{applicationTypeLabels[application.application_type]}</strong>
                </div>
                <div>
                  <span>{t("currentStatus")}</span>
                  <strong>{statusLabels[application.status]}</strong>
                </div>
                <div>
                  <span>{t("createdBy")}</span>
                  <strong>{application.created_by}</strong>
                </div>
              </div>

              <div className="overview-shortcuts">
                <button onClick={() => setActiveTab("documents")}>
                  <FileText size={17} />
                  {t("viewDocuments")}
                </button>
                <button onClick={() => setActiveTab("workflow")}>
                  <Clock3 size={17} />
                  {t("viewWorkflowHistory")}
                </button>
                <button onClick={() => setActiveTab("ai")}>
                  <Sparkles size={17} />
                  {t("viewAIAnalyses")}
                </button>
                <button onClick={() => setActiveTab("audit")}>
                  <ShieldCheck size={17} />
                  {t("viewAuditHistory")}
                </button>
              </div>
            </div>
          )}

          {activeTab === "documents" && (
            <div>
              <div className="section-heading section-heading-actions">
                <div>
                  <h2>{t("applicationDocuments")}</h2>
                  <p>{t("uploadedDocuments")}</p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => setShowUpload(true)}
                >
                  <Upload size={16} />
                  {t("uploadDocument")}
                </button>
              </div>

              {documents.length === 0 ? (
                <div className="empty-detail">
                  <FileText size={30} />
                  <strong>{t("noDocuments")}</strong>
                  <p>{t("uploadDocumentHint")}</p>
                </div>
              ) : (
                <div className="detail-record-list">
                  {documents.map((doc) => (
                    <div className="document-record" key={doc.id}>
                      <div className="record-icon">
                        <FileText size={19} />
                      </div>
                      <div className="record-main">
                        <strong>{doc.original_filename}</strong>
                        <span>
                          {documentTypeLabels[doc.document_type] ||
                            doc.document_type.replaceAll("_", " ")}{" "}
                          · {(doc.file_size / 1024).toFixed(1)} KB ·{" "}
                          {formatDate(doc.created_at, language)}
                        </span>
                        {doc.description && <p>{doc.description}</p>}
                      </div>
                      <button
                        className="icon-button"
                        title={t("downloadDocument")}
                        aria-label={t("downloadDocument")}
                        onClick={() => handleDownload(doc)}
                      >
                        <Download size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "workflow" && (
            <div>
              <WorkflowActions
                application={application}
                onUpdated={loadDetails}
              />

              <div className="section-heading">
                <h2>{t("workflowHistory")}</h2>
                <p>{t("workflowHistoryDescription")}</p>
              </div>

              {workflow.length === 0 ? (
                <div className="empty-detail">
                  <Clock3 size={30} />
                  <strong>{t("noWorkflowEvents")}</strong>
                </div>
              ) : (
                <div className="timeline">
                  {workflow.map((event) => (
                    <div className="timeline-item" key={event.id}>
                      <div className="timeline-marker" />
                      <div>
                        <strong>
                          {event.event_type.replaceAll("_", " ")}
                        </strong>
                        <p>
                          {event.from_status || t("applicationCreated")} →{" "}
                          {event.to_status}
                        </p>
                        {event.remarks && <p>{event.remarks}</p>}
                        <span>
                          User {event.performed_by} ·{" "}
                          {formatDate(event.created_at, language)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "ai" && (
            <div>
              <div className="ai-workspace-header">
                <div className="section-heading">
                  <h2>{t("aiReviewAssistance")}</h2>
                  <p>{t("aiReviewDescription")}</p>
                </div>

                <button
                  type="button"
                  className="primary-button"
                  onClick={handleRunAI}
                  disabled={
                    aiRunning ||
                    ![
                      "INITIAL_REVIEW",
                      "DOCUMENT_REVIEW",
                      "FINAL_REVIEW",
                    ].includes(application.status)
                  }
                >
                  <Sparkles size={16} />
                  {aiRunning ? t("analysing") : t("runAIAnalysis")}
                </button>
              </div>

              <div className="ai-context-panel">
                <label htmlFor="ai-additional-context">
                  {t("additionalOfficerContext")}
                </label>
                <textarea
                  id="ai-additional-context"
                  rows={2}
                  value={additionalContext}
                  onChange={(event) => setAdditionalContext(event.target.value)}
                  placeholder={t("aiContextPlaceholder")}
                  disabled={aiRunning}
                />
                <span className="field-hint">{t("aiContextHint")}</span>
              </div>

              {aiError && (
                <div className="workflow-feedback error">{aiError}</div>
              )}
              {aiSuccess && (
                <div className="workflow-feedback success">{aiSuccess}</div>
              )}

              <div className="section-heading">
                <h2>{t("aiReviewHistory")}</h2>
                <p>{t("savedAIResults")}</p>
              </div>

              {analyses.length === 0 ? (
                <div className="empty-detail">
                  <Sparkles size={30} />
                  <strong>{t("noAIAnalyses")}</strong>
                </div>
              ) : (
                <div className="ai-analysis-list">
                  {analyses.map((analysis) => {
                    const result = analysis.structured_result;

                    return (
                      <article className="analysis-record" key={analysis.id}>
                        <div className="analysis-record-header">
                          <div>
                            <span className="eyebrow">
                              {analysis.stage.replaceAll("_", " ")}
                            </span>
                            <h3>Analysis #{analysis.id}</h3>
                          </div>
                          <span className="status-badge status-green">
                            {analysis.status}
                          </span>
                        </div>

                        <p>
                          {analysis.summary || result?.summary || t("noSummary")}
                        </p>

                        {result?.missing_information?.length ? (
                          <div className="analysis-subsection">
                            <strong>{t("potentialMissingInformation")}</strong>
                            <ul>
                              {result.missing_information.map((item, index) => (
                                <li key={index}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {analysis.findings.map((finding) => (
                          <div className="finding-record" key={finding.id}>
                            <span
                              className={`status-badge ${
                                finding.severity === "HIGH"
                                  ? "status-red"
                                  : finding.severity === "MEDIUM"
                                    ? "status-amber"
                                    : "status-blue"
                              }`}
                            >
                              {finding.severity}
                            </span>
                            <strong>{finding.title}</strong>
                            <p>{finding.description}</p>
                            <span>{finding.category}</span>
                          </div>
                        ))}

                        {result?.recommended_actions?.length ? (
                          <div className="analysis-subsection">
                            <strong>{t("suggestedActions")}</strong>
                            <ul>
                              {result.recommended_actions.map((item, index) => (
                                <li key={index}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        <div className="analysis-meta">
                          {analysis.provider} · {analysis.model_name} ·{" "}
                          {formatDate(analysis.created_at, language)}
                        </div>

                        <div className="human-review-note">
                          <ShieldCheck size={16} />
                          {t("humanDecisionRequired")}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "audit" && (
            <div>
              <div className="section-heading">
                <h2>{t("auditHistory")}</h2>
                <p>{t("auditDescription")}</p>
              </div>

              {audit.length === 0 ? (
                <div className="empty-detail">
                  <ShieldCheck size={30} />
                  <strong>{t("noAuditEvents")}</strong>
                </div>
              ) : (
                <div className="timeline">
                  {audit.map((event) => (
                    <div className="timeline-item" key={event.id}>
                      <div className="timeline-marker audit-marker" />
                      <div>
                        <strong>{event.action.replaceAll("_", " ")}</strong>
                        <p>{event.description}</p>
                        <span>
                          User {event.user_id} ·{" "}
                          {formatDate(event.created_at, language)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {showUpload && (
        <div className="modal-backdrop">
          <div className="create-modal">
            <div className="modal-heading">
              <div>
                <span className="eyebrow">{t("documentManagement")}</span>
                <h2>{t("uploadDocument")}</h2>
                <p>{t("attachDocument")}</p>
              </div>
              <button
                className="modal-close"
                onClick={() => setShowUpload(false)}
                aria-label={t("close")}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleUpload}>
              <div className="form-field">
                <label>{t("documentType")}</label>
                <select
                  value={documentType}
                  onChange={(event) => setDocumentType(event.target.value)}
                >
                  <option value="IDENTITY_PROOF">{t("identityProof")}</option>
                  <option value="ADDRESS_PROOF">{t("addressProof")}</option>
                  <option value="AGE_PROOF">{t("ageProof")}</option>
                  <option value="INCOME_PROOF">{t("incomeProof")}</option>
                  <option value="OTHER">{t("other")}</option>
                </select>
              </div>

              <div className="form-field">
                <label>{t("selectFile")}</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                  onChange={(event) =>
                    setSelectedFile(event.target.files?.[0] || null)
                  }
                />
                <span className="field-hint">{t("maxFileSize")}</span>
              </div>

              <div className="form-field">
                <label>{t("descriptionOptional")}</label>
                <input
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={t("documentDescriptionPlaceholder")}
                />
              </div>

              {uploadError && (
                <div className="login-error">{uploadError}</div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowUpload(false)}
                  disabled={uploading}
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={uploading}
                >
                  {uploading ? t("uploading") : t("upload")}
                  {!uploading && <Upload size={16} />}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
