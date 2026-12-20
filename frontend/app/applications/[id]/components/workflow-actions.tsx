
"use client";

import { useState } from "react";
import { ArrowRight, RotateCcw, ShieldCheck } from "lucide-react";

import { useAuth } from "../../../components/auth-provider";

import {
  resubmitApplication,
  transitionApplication,
} from "../../../lib/api";

import type {
  Application,
  ApplicationStatus,
} from "../../../lib/types";

interface WorkflowActionsProps {
  application: Application;
  onUpdated: () => Promise<void>;
}

export default function WorkflowActions({
  application,
  onUpdated,
}: WorkflowActionsProps) {
  const { user, t } = useAuth();

  const [nextStatus, setNextStatus] = useState<ApplicationStatus | "">("");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const STATUS_LABELS: Partial<Record<ApplicationStatus, string>> = {
    INITIAL_REVIEW: t("startInitialReview"),
    DOCUMENT_REVIEW: t("moveToDocumentReview"),
    FINAL_REVIEW: t("moveToFinalReview"),
    RETURNED: t("returnForCorrection"),
    APPROVED: t("approveApplication"),
    REJECTED: t("rejectApplication"),
  };

  const roles = user?.roles ?? [];

  const isScrutiny = roles.includes("scrutiny_officer");
  const isReviewing = roles.includes("reviewing_officer");
  const isDecision = roles.includes("decision_officer");
  const isAdmin = roles.includes("administrator");

  let allowedStatuses: ApplicationStatus[] = [];

  if (application.status === "RECEIVED" && isScrutiny) {
    allowedStatuses = ["INITIAL_REVIEW"];
  } else if (application.status === "INITIAL_REVIEW" && isScrutiny) {
    allowedStatuses = ["DOCUMENT_REVIEW", "RETURNED"];
  } else if (application.status === "DOCUMENT_REVIEW" && isReviewing) {
    allowedStatuses = ["FINAL_REVIEW", "RETURNED"];
  } else if (application.status === "FINAL_REVIEW" && isDecision) {
    allowedStatuses = ["APPROVED", "REJECTED", "RETURNED"];
  }

  const canResubmit =
    application.status === "RETURNED" && (isScrutiny || isAdmin);

  const hasActions = allowedStatuses.length > 0 || canResubmit;

  const currentStatusLabels: Record<ApplicationStatus, string> = {
    RECEIVED: t("received"),
    INITIAL_REVIEW: t("initialReviewStatus"),
    DOCUMENT_REVIEW: t("documentReviewStatus"),
    FINAL_REVIEW: t("finalReviewStatus"),
    RETURNED: t("returnedStatus"),
    APPROVED: t("approvedStatus"),
    REJECTED: t("rejectedStatus"),
  };

  async function handleSubmit() {
    setError("");
    setSuccess("");

    if (remarks.trim().length < 3 || remarks.trim().length > 2000) {
      setError(t("remarksValidation"));
      return;
    }

    if (!canResubmit && !nextStatus) {
      setError(t("selectNextAction"));
      return;
    }

    try {
      setSubmitting(true);

      if (canResubmit) {
        await resubmitApplication(application.id, {
          remarks: remarks.trim(),
        });
      } else {
        await transitionApplication(application.id, {
          to_status: nextStatus as ApplicationStatus,
          remarks: remarks.trim(),
        });
      }

      await onUpdated();

      setRemarks("");
      setNextStatus("");

      setSuccess(
        canResubmit
          ? t("applicationResubmitted")
          : t("workflowUpdated"),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("workflowUpdateFailed"),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="workflow-action-panel">
      <div className="workflow-action-heading">
        <div className="workflow-action-icon">
          <ArrowRight size={19} />
        </div>

        <div>
          <h2>{t("workflowActions")}</h2>
          <p>{t("workflowActionDescription")}</p>
        </div>
      </div>

      <div className="workflow-current-status">
        <span>{t("currentApplicationStatus")}</span>
        <strong>{currentStatusLabels[application.status]}</strong>
      </div>

      {!hasActions ? (
        <div className="workflow-no-action">
          <ShieldCheck size={19} />
          <p>{t("noWorkflowAction")}</p>
        </div>
      ) : (
        <div className="workflow-action-form">
          {canResubmit ? (
            <div className="workflow-resubmit-note">
              <RotateCcw size={18} />
              <span>{t("returnedApplicationNote")}</span>
            </div>
          ) : (
            <div className="form-field">
              <label htmlFor="workflow-next-status">
                {t("nextAction")}
              </label>

              <select
                id="workflow-next-status"
                value={nextStatus}
                onChange={(event) =>
                  setNextStatus(event.target.value as ApplicationStatus | "")
                }
              >
                <option value="">
                  {t("selectWorkflowAction")}
                </option>

                {allowedStatuses.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="workflow-remarks">
              {t("officerRemarks")} *
            </label>

            <textarea
              id="workflow-remarks"
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
              minLength={3}
              maxLength={2000}
              rows={3}
              placeholder={t("remarksPlaceholder")}
            />

            <span className="field-hint">
              {t("remarksHint")}
            </span>
          </div>

          {error && (
            <div className="workflow-feedback error">
              {error}
            </div>
          )}

          {success && (
            <div className="workflow-feedback success">
              {success}
            </div>
          )}

          <div className="workflow-action-footer">
            <span>{t("decisionsRecorded")}</span>

            <button
              type="button"
              className="primary-button"
              onClick={handleSubmit}
              disabled={submitting || (!canResubmit && !nextStatus)}
            >
              {submitting
                ? t("saving")
                : canResubmit
                  ? t("resubmitApplication")
                  : t("updateWorkflow")}

              {!submitting && <ArrowRight size={16} />}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
