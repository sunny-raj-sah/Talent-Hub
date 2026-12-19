 
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { getApplicationResumeDownloadUrl } from "../../api/resume.api";

import {
  fetchRecruiterApplicationDetailsThunk,
  updateRecruiterApplicationStatusThunk,
  fetchRecruiterApplicationStatusHistoryThunk,
  requestRecruiterApplicantInsightsThunk,
  refreshRecruiterApplicantInsightsThunk,
  fetchRecruiterApplicantInsightsThunk,
} from "../../features/recruiter/recruiterThunks";

import {
  clearApplicantInsights,
  clearApplicantInsightsErrors,
  clearApplicationStatusHistory,
  clearApplicationStatusHistoryError,
} from "../../features/recruiter/recruiterSlice";

const APPLICATION_STATUSES = [
  "PENDING",
  "SHORTLISTED",
  "REJECTED",
  "WITHDRAWN",
];

const STATUS_STYLES = {
  PENDING: "bg-warning-subtle text-warning-emphasis",
  SHORTLISTED: "bg-success-subtle text-success-emphasis",
  REJECTED: "bg-danger-subtle text-danger-emphasis",
  WITHDRAWN: "bg-secondary-subtle text-secondary-emphasis",
};

const formatDate = (date) => {
  if (!date) return "Not provided";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not provided";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatLabel = (value) =>
  value?.replaceAll("_", " ") || "Not specified";

const formatFieldName = (value) =>
  value
    ?.replaceAll(".", " ")
    ?.replace(/([A-Z])/g, " $1")
    ?.replace(/\b\w/g, (char) => char.toUpperCase()) ||
  "Applicant information";

function Section({ title, icon, children, className = "" }) {
  return (
    <section className={`card border-0 shadow-sm mb-4 ${className}`}>
      <div className="card-body p-3 p-md-4">
        <h5 className="fw-bold mb-3">
          {icon && <i className={`${icon} text-primary me-2`} />}
          {title}
        </h5>
        {children}
      </div>
    </section>
  );
}

function EmptyMessage({ children }) {
  return <p className="text-muted small mb-0">{children}</p>;
}

function RecruiterApplicationDetailsPage() {
  const { jobId, applicationId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    applicationDetails,
    applicationStatusHistory = [],
    applicantInsights,
    isRequestingApplicantInsights,
    requestApplicantInsightsError,
    isRefreshingApplicantInsights,
    refreshApplicantInsightsError,
    isFetchingApplicantInsights,
    applicantInsightsError,
  } = useSelector((state) => state.recruiter);

  const [detailsLoading, setDetailsLoading] = useState(true);
  const [detailsError, setDetailsError] = useState("");

  const [selectedStatus, setSelectedStatus] = useState("PENDING");
  const [statusMessage, setStatusMessage] = useState("");
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");

  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const [resumeAction, setResumeAction] = useState("");
  const [resumeError, setResumeError] = useState("");

  const application = applicationDetails?.application;
  const profile = applicationDetails?.applicantProfile;
  const applicant = application?.applicant || {};
  const job = application?.job || {};

  const insights = applicantInsights?.insights;
  const insightStatus = applicantInsights?.status;

  const hasSavedInsights =
    Boolean(insights) && insightStatus !== "NOT_GENERATED";

  const isInsightsProcessing = ["PENDING", "PROCESSING"].includes(
    insightStatus
  );

  const isInsightsBusy =
    isRequestingApplicantInsights || isRefreshingApplicantInsights;

  const changes = applicantInsights?.changes || {
    added: [],
    modified: [],
    removed: [],
  };

  // Fetch application details.
  const loadDetails = useCallback(async () => {
    if (!jobId || !applicationId) return;

    setDetailsLoading(true);
    setDetailsError("");

    try {
      await dispatch(
        fetchRecruiterApplicationDetailsThunk({
          jobId,
          applicationId,
        })
      ).unwrap();
    } catch (error) {
      setDetailsError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to load application details."
      );
    } finally {
      setDetailsLoading(false);
    }
  }, [dispatch, jobId, applicationId]);

  // Fetch application status history.
  const loadHistory = useCallback(async () => {
    if (!applicationId) return;

    setHistoryLoading(true);
    setHistoryError("");

    try {
      await dispatch(
        fetchRecruiterApplicationStatusHistoryThunk(applicationId)
      ).unwrap();
    } catch (error) {
      setHistoryError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to load application history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, [dispatch, applicationId]);

  // Load application details and status history for this route.
  // Defer the calls so their initial local state updates do not occur
  // synchronously inside the effect.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadDetails();
      loadHistory();
    }, 0);

    return () => {
      clearTimeout(timeoutId);

      dispatch(clearApplicationStatusHistory());
      dispatch(clearApplicationStatusHistoryError());
      dispatch(clearApplicantInsights());
      dispatch(clearApplicantInsightsErrors());
    };
  }, [dispatch, loadDetails, loadHistory]);

  // Keep the status selector synchronized with the latest application.
  useEffect(() => {
    if (!application?.status) return;

    const timeoutId = setTimeout(() => {
      setSelectedStatus(application.status);
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [application?.status]);

  // Load saved AI insights when the application changes.
  useEffect(() => {
    if (!applicationId) return;

    dispatch(clearApplicantInsights());
    dispatch(clearApplicantInsightsErrors());
    dispatch(fetchRecruiterApplicantInsightsThunk(applicationId));
  }, [dispatch, applicationId]);

  // Poll while AI generation or refresh is running.
  useEffect(() => {
    if (!applicationId) return;

    const isProcessing = ["PENDING", "PROCESSING"].includes(
      applicantInsights?.status
    );

    if (!isProcessing || isFetchingApplicantInsights) return;

    const timeoutId = setTimeout(() => {
      dispatch(fetchRecruiterApplicantInsightsThunk(applicationId));
    }, 3000);

    return () => clearTimeout(timeoutId);
  }, [
    dispatch,
    applicationId,
    applicantInsights?.status,
    applicantInsights?.requestId,
    isFetchingApplicantInsights,
  ]);

  // Update application status.
  const handleStatusUpdate = async (event) => {
    event.preventDefault();

    if (!applicationId || statusSubmitting) return;

    if (selectedStatus === application?.status) {
      setStatusError("Please select a different application status.");
      setStatusSuccess("");
      return;
    }

    setStatusSubmitting(true);
    setStatusError("");
    setStatusSuccess("");

    try {
      await dispatch(
        updateRecruiterApplicationStatusThunk({
          applicationId,
          status: selectedStatus,
          message: statusMessage.trim(),
        })
      ).unwrap();

      setStatusMessage("");
      setStatusSuccess("Application status updated successfully.");

      // Refresh both details and timeline after the update.
      await Promise.all([loadDetails(), loadHistory()]);
    } catch (error) {
      setStatusError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to update application status."
      );
    } finally {
      setStatusSubmitting(false);
    }
  };

  // Generate AI applicant insights.
  const handleGenerateInsights = async () => {
    if (!applicationId || isRequestingApplicantInsights) return;

    dispatch(clearApplicantInsightsErrors());

    const result = await dispatch(
      requestRecruiterApplicantInsightsThunk(applicationId)
    );

    if (requestRecruiterApplicantInsightsThunk.fulfilled.match(result)) {
      dispatch(fetchRecruiterApplicantInsightsThunk(applicationId));
    }
  };

  // Refresh existing AI applicant insights.
  const handleRefreshInsights = async () => {
    if (!applicationId || isRefreshingApplicantInsights) return;

    dispatch(clearApplicantInsightsErrors());

    const result = await dispatch(
      refreshRecruiterApplicantInsightsThunk(applicationId)
    );

    if (refreshRecruiterApplicantInsightsThunk.fulfilled.match(result)) {
      dispatch(fetchRecruiterApplicantInsightsThunk(applicationId));
    }
  };

  // View or download applicant resume.
  const handleResumeAction = async (action) => {
    if (!application?._id || resumeAction) return;

    setResumeError("");
    setResumeAction(action);

    let viewWindow = null;

    if (action === "view") {
      viewWindow = window.open("about:blank", "_blank");

      if (!viewWindow) {
        setResumeError(
          "Please allow pop-ups to view the applicant's resume."
        );
        setResumeAction("");
        return;
      }

      viewWindow.opener = null;
    }

    try {
      const response = await getApplicationResumeDownloadUrl(
        application._id
      );

      const resumeData = response?.data;

      const resumeUrl =
        action === "view"
          ? resumeData?.viewUrl
          : resumeData?.downloadUrl;

      if (!resumeUrl) {
        throw new Error("Unable to generate the resume link.");
      }

      if (action === "view") {
        viewWindow.location.href = resumeUrl;
      } else {
        const downloadLink = document.createElement("a");

        downloadLink.href = resumeUrl;
        downloadLink.download =
          application.resumeOriginalName || "resume.pdf";

        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();
      }
    } catch (error) {
      if (viewWindow && !viewWindow.closed) {
        viewWindow.close();
      }

      setResumeError(
        error.response?.data?.message ||
          error.message ||
          "Unable to access the applicant's resume. Please try again."
      );
    } finally {
      setResumeAction("");
    }
  };

  // Reusable renderer for AI insight arrays.
  const renderInsightItems = (items, renderItem) => {
    if (!items?.length) {
      return <EmptyMessage>No information available.</EmptyMessage>;
    }

    return (
      <div className="d-flex flex-column gap-3">
        {items.map(renderItem)}
      </div>
    );
  };

  // Display changes between previous and current AI analysis.
  const renderChanges = () => {
    const groups = [
      { title: "Added", items: changes.added, style: "success" },
      { title: "Modified", items: changes.modified, style: "warning" },
      { title: "Removed", items: changes.removed, style: "danger" },
    ];

    if (!groups.some((group) => group.items?.length)) return null;

    return (
      <div className="border-top pt-3">
        <h6 className="fw-bold mb-3">
          <i className="bi bi-arrow-repeat text-primary me-2" />
          Changes Since Previous Analysis
        </h6>

        {groups.map((group) =>
          group.items?.length ? (
            <div className="mb-3" key={group.title}>
              <p className={`small fw-semibold text-${group.style} mb-2`}>
                {group.title} ({group.items.length})
              </p>

              {group.items.map((item, index) => (
                <div
                  key={`${item.field}-${index}`}
                  className="bg-light rounded-3 p-3 mb-2"
                >
                  <p className="fw-semibold small mb-1">
                    {item.description || formatFieldName(item.field)}
                  </p>

                  {item.previousValue !== undefined && (
                    <p className="text-muted small mb-1">
                      <strong>Previous:</strong>{" "}
                      {typeof item.previousValue === "string"
                        ? item.previousValue
                        : JSON.stringify(item.previousValue)}
                    </p>
                  )}

                  {item.currentValue !== undefined && (
                    <p className="text-muted small mb-0">
                      <strong>Current:</strong>{" "}
                      {typeof item.currentValue === "string"
                        ? item.currentValue
                        : JSON.stringify(item.currentValue)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : null
        )}
      </div>
    );
  };

  // AI applicant insights section.
  const renderAIInsights = () => (
    <Section title="AI Applicant Insights" icon="bi bi-stars">
      <p className="text-muted small mb-3">
        Evidence-based analysis of the applicant's skills, experience, and
        alignment with this job's requirements.
      </p>

      {insightStatus && insightStatus !== "NOT_GENERATED" && (
        <span
          className={`badge rounded-pill mb-3 ${
            insightStatus === "COMPLETED"
              ? "bg-success-subtle text-success-emphasis"
              : insightStatus === "FAILED"
                ? "bg-danger-subtle text-danger-emphasis"
                : "bg-warning-subtle text-warning-emphasis"
          }`}
        >
          {insightStatus}
        </span>
      )}

      {isFetchingApplicantInsights && !applicantInsights ? (
        <div className="text-center py-4">
          <div className="spinner-border spinner-border-sm text-primary" />
          <p className="text-muted small mt-2 mb-0">
            Checking saved AI insights...
          </p>
        </div>
      ) : (
        <>
          {!hasSavedInsights && !isInsightsProcessing && (
            <div className="bg-light rounded-3 p-3">
              <p className="text-muted small mb-3">
                Generate an evidence-based analysis of this applicant.
              </p>

              {applicantInsights?.lastError && (
                <div className="alert alert-danger small">
                  {applicantInsights.lastError}
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleGenerateInsights}
                disabled={isInsightsBusy}
              >
                {isRequestingApplicantInsights ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Requesting...
                  </>
                ) : (
                  <>
                    <i className="bi bi-stars me-2" />
                    Generate AI Insights
                  </>
                )}
              </button>
            </div>
          )}

          {isInsightsProcessing && (
            <div className="alert alert-info d-flex align-items-start gap-3">
              <div
                className="spinner-border spinner-border-sm mt-1"
                role="status"
              />
              <div>
                <p className="fw-semibold mb-1">
                  {insights
                    ? "Refreshing applicant insights..."
                    : insightStatus === "PENDING"
                      ? "AI analysis is queued..."
                      : "AI analysis is processing..."}
                </p>
                <p className="small mb-0">
                  This runs in the background. Results will appear here
                  automatically when processing finishes.
                </p>
              </div>
            </div>
          )}

          {applicantInsightsError && (
            <div className="alert alert-danger small">
              {applicantInsightsError}
              <button
                type="button"
                className="btn btn-link btn-sm p-0 ms-2"
                onClick={() =>
                  dispatch(fetchRecruiterApplicantInsightsThunk(applicationId))
                }
              >
                Try again
              </button>
            </div>
          )}

          {requestApplicantInsightsError && (
            <div className="alert alert-danger small">
              {requestApplicantInsightsError}
            </div>
          )}

          {refreshApplicantInsightsError && (
            <div className="alert alert-danger small">
              {refreshApplicantInsightsError}
            </div>
          )}

          {insightStatus === "FAILED" && (
            <div className="alert alert-danger small">
              <p className="fw-semibold mb-1">
                AI insights processing failed.
              </p>
              <p className="mb-0">
                {applicantInsights?.lastError ||
                  "Unable to generate AI insights. Please try again."}
              </p>
            </div>
          )}

          {hasSavedInsights && (
            <div className="d-flex flex-column gap-4 mt-3">
              <div>
                <h6 className="fw-semibold mb-2">Candidate Summary</h6>
                <p className="text-muted mb-0">
                  {insights.candidateSummary || "Not available."}
                </p>
              </div>

              <div>
                <h6 className="fw-semibold mb-3">Relevant Skills</h6>
                {renderInsightItems(insights.relevantSkills, (item, index) => (
                  <div
                    key={`${item.skill}-${index}`}
                    className="bg-light rounded-3 p-3"
                  >
                    <h6 className="fw-semibold mb-2">{item.skill}</h6>
                    <p className="small mb-2">
                      <strong>Evidence:</strong> {item.evidence}
                    </p>
                    <p className="text-muted small mb-0">
                      <strong>Relevance:</strong> {item.relevance}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h6 className="fw-semibold mb-2">Experience Analysis</h6>
                <p className="text-muted mb-0">
                  {insights.experienceAnalysis || "Not available."}
                </p>
              </div>

              <div>
                <h6 className="fw-semibold mb-3">Matching Requirements</h6>
                {renderInsightItems(
                  insights.matchingRequirements,
                  (item, index) => (
                    <div
                      key={`${item.requirement}-${index}`}
                      className="border-start border-3 border-success ps-3"
                    >
                      <p className="fw-semibold mb-1">{item.requirement}</p>
                      <p className="text-muted small mb-0">{item.evidence}</p>
                    </div>
                  )
                )}
              </div>

              <div>
                <h6 className="fw-semibold mb-3">
                  Missing or Insufficient Evidence
                </h6>
                {renderInsightItems(
                  insights.missingRequirements,
                  (item, index) => (
                    <div
                      key={`${item.requirement}-${index}`}
                      className="border-start border-3 border-warning ps-3"
                    >
                      <p className="fw-semibold mb-1">{item.requirement}</p>
                      <p className="text-muted small mb-0">{item.reason}</p>
                    </div>
                  )
                )}
              </div>

              <div>
                <h6 className="fw-semibold mb-3">Evidence-backed Strengths</h6>
                {renderInsightItems(insights.strengths, (item, index) => (
                  <div
                    key={`${item.title}-${index}`}
                    className="bg-light rounded-3 p-3"
                  >
                    <p className="fw-semibold mb-1">{item.title}</p>
                    <p className="text-muted small mb-2">
                      {item.explanation}
                    </p>
                    <p className="small mb-0">
                      <strong>Evidence:</strong> {item.evidence}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h6 className="fw-semibold mb-3">Points to Verify</h6>
                {renderInsightItems(
                  insights.verificationPoints,
                  (item, index) => (
                    <div
                      key={`${item.point}-${index}`}
                      className="border-start border-3 border-primary ps-3"
                    >
                      <p className="fw-semibold mb-1">{item.point}</p>
                      <p className="text-muted small mb-0">{item.reason}</p>
                    </div>
                  )
                )}
              </div>

              {renderChanges()}

              <div className="border-top pt-3">
                <small className="text-muted d-block">
                  Last successful analysis:{" "}
                  {formatDate(
                    applicantInsights.lastSuccessfulGeneratedAt ||
                      applicantInsights.generatedAt
                  )}
                </small>

                {applicantInsights.requestedAt && (
                  <small className="text-muted d-block">
                    Latest request: {formatDate(applicantInsights.requestedAt)}
                  </small>
                )}
              </div>
            </div>
          )}

          {!isInsightsProcessing && (
            <div className="border-top pt-3 mt-3">
              {hasSavedInsights ? (
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={handleRefreshInsights}
                  disabled={isInsightsBusy}
                >
                  {isRefreshingApplicantInsights ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Requesting refresh...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-arrow-clockwise me-2" />
                      Refresh AI Insights
                    </>
                  )}
                </button>
              ) : insightStatus === "FAILED" ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleGenerateInsights}
                  disabled={isInsightsBusy}
                >
                  <i className="bi bi-arrow-repeat me-2" />
                  Try Generation Again
                </button>
              ) : null}
            </div>
          )}

          <div className="alert alert-light border small mt-3 mb-0">
            <i className="bi bi-info-circle text-primary me-2" />
            AI insights are decision-support information based on available
            applicant evidence. They do not make hiring decisions. Verify
            important information independently.
          </div>
        </>
      )}
    </Section>
  );

  // Initial loading state.
  if (detailsLoading && !application) {
    return (
      <div className="container-fluid py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="text-muted mt-3">Loading applicant details...</p>
      </div>
    );
  }

  // Details loading error.
  if (detailsError && !application) {
    return (
      <div className="container-fluid py-4">
        <button
          type="button"
          className="btn btn-link text-decoration-none px-0 mb-3"
          onClick={() =>
            navigate(`/recruiter/jobs/${jobId}/applications`)
          }
        >
          <i className="bi bi-arrow-left me-2" />
          Back to applications
        </button>

        <div className="alert alert-danger">
          <p className="mb-3">{detailsError}</p>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={loadDetails}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="container-fluid py-4">
        <button
          type="button"
          className="btn btn-link text-decoration-none px-0 mb-3"
          onClick={() =>
            navigate(`/recruiter/jobs/${jobId}/applications`)
          }
        >
          <i className="bi bi-arrow-left me-2" />
          Back to applications
        </button>

        <div className="alert alert-warning">
          Application details are unavailable.
        </div>
      </div>
    );
  }

  const hasProfileContent =
    profile?.bio ||
    profile?.skills?.length ||
    profile?.experience?.length ||
    profile?.education?.length;

  return (
    <div className="container-fluid py-3 py-md-4">
      {/* Page header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <button
            type="button"
            className="btn btn-link text-decoration-none px-0 mb-2"
            onClick={() =>
              navigate(`/recruiter/jobs/${jobId}/applications`)
            }
          >
            <i className="bi bi-arrow-left me-2" />
            Back to applications
          </button>

          <h3 className="fw-bold mb-1">Applicant Details</h3>
          <p className="text-muted mb-0">
            Review the application, update its status, and inspect AI insights.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => {
            loadDetails();
            loadHistory();
          }}
          disabled={detailsLoading || historyLoading}
        >
          <i className="bi bi-arrow-clockwise me-2" />
          Refresh Details
        </button>
      </div>

      {detailsError && (
        <div className="alert alert-warning">{detailsError}</div>
      )}

      {/* Applicant profile header */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-3 p-md-4">
          <div className="d-flex flex-column flex-sm-row align-items-center align-items-sm-start gap-3">
            {profile?.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={applicant.name || "Applicant"}
                className="rounded-circle border"
                style={{
                  width: 88,
                  height: 88,
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold fs-2"
                style={{
                  width: 88,
                  height: 88,
                  flexShrink: 0,
                }}
              >
                {applicant.name?.charAt(0)?.toUpperCase() || "A"}
              </div>
            )}

            <div className="text-center text-sm-start flex-grow-1">
              <h4 className="fw-bold mb-1">
                {applicant.name || "Applicant"}
              </h4>

              <p className="text-muted mb-2">
                <i className="bi bi-envelope me-2" />
                {applicant.email || "Email unavailable"}
              </p>

              <span
                className={`badge rounded-pill px-3 py-2 ${
                  STATUS_STYLES[application.status] ||
                  "bg-secondary-subtle text-secondary"
                }`}
              >
                {formatLabel(application.status)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Main applicant information */}
        <div className="col-12 col-xl-8">
          <Section title="Application Information" icon="bi bi-briefcase">
            <div className="bg-light rounded-3 p-3">
              <h6 className="fw-semibold mb-2">
                {job.title || "Job title unavailable"}
              </h6>

              <p className="text-muted small mb-2">
                <i className="bi bi-geo-alt me-1" />
                {job.location || "Location unavailable"}
                {" · "}
                {formatLabel(job.employmentType)}
                {" · "}
                {formatLabel(job.workMode)}
              </p>

              <small className="text-muted">
                <i className="bi bi-calendar3 me-2" />
                Applied on {formatDate(application.appliedAt)}
              </small>
            </div>

            <div className="mt-3">
              <h6 className="fw-semibold">Cover Letter</h6>

              {application.coverLetter ? (
                <p
                  className="text-muted mb-0"
                  style={{ whiteSpace: "pre-wrap" }}
                >
                  {application.coverLetter}
                </p>
              ) : (
                <EmptyMessage>No cover letter provided.</EmptyMessage>
              )}
            </div>
          </Section>

          <Section title="About Applicant" icon="bi bi-person">
            <p className="text-muted mb-0">
              {profile?.bio || "The applicant has not added a bio."}
            </p>
          </Section>

          <Section title="Skills" icon="bi bi-tools">
            {profile?.skills?.length ? (
              <div className="d-flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => (
                  <span
                    key={`${skill}-${index}`}
                    className="badge bg-primary-subtle text-primary px-3 py-2"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <EmptyMessage>No skills added yet.</EmptyMessage>
            )}
          </Section>

          <Section title="Work Experience" icon="bi bi-building">
            {profile?.experience?.length ? (
              <div className="d-flex flex-column gap-3">
                {profile.experience.map((item, index) => (
                  <div
                    key={item._id || index}
                    className="border-start border-3 ps-3"
                  >
                    <h6 className="mb-1">
                      {item.jobTitle || "Position not specified"}
                    </h6>

                    <p className="text-muted small mb-1">
                      {item.company || "Company not specified"}
                      {item.location ? ` · ${item.location}` : ""}
                    </p>

                    <small className="text-muted">
                      {item.startDate
                        ? formatDate(item.startDate)
                        : "Start date unavailable"}
                      {" – "}
                      {item.currentlyWorking
                        ? "Present"
                        : formatDate(item.endDate)}
                    </small>

                    {item.description && (
                      <p
                        className="text-muted small mt-2 mb-0"
                        style={{ whiteSpace: "pre-wrap" }}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyMessage>No work experience added yet.</EmptyMessage>
            )}
          </Section>

          <Section title="Education" icon="bi bi-mortarboard">
            {profile?.education?.length ? (
              <div className="d-flex flex-column gap-3">
                {profile.education.map((item, index) => (
                  <div
                    key={item._id || index}
                    className="border-start border-3 ps-3"
                  >
                    <h6 className="mb-1">
                      {item.institution || "Institution not specified"}
                    </h6>

                    <p className="text-muted small mb-1">
                      {[item.degree, item.fieldOfStudy]
                        .filter(Boolean)
                        .join(" · ") || "Degree not specified"}
                    </p>

                    <small className="text-muted">
                      {item.startYear || "—"}
                      {" – "}
                      {item.endYear || "Present"}
                    </small>

                    {item.description && (
                      <p className="text-muted small mt-2 mb-0">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyMessage>No education details added yet.</EmptyMessage>
            )}
          </Section>

          {!hasProfileContent && (
            <div className="alert alert-light border small mb-4">
              The applicant has not completed their profile yet.
            </div>
          )}

          {/* Resume */}
          <Section title="Submitted Resume" icon="bi bi-file-earmark-pdf">
            {application.resumeOriginalName ? (
              <div className="bg-light rounded-3 p-3">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                  <div className="d-flex align-items-center gap-3">
                    <i className="bi bi-file-earmark-pdf fs-2 text-danger" />

                    <div className="min-w-0">
                      <p className="fw-semibold text-break mb-1">
                        {application.resumeOriginalName}
                      </p>

                      <small className="text-muted">
                        {application.resumeSize
                          ? `${(
                              application.resumeSize /
                              1024 /
                              1024
                            ).toFixed(2)} MB`
                          : "File size unavailable"}
                      </small>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => handleResumeAction("view")}
                      disabled={Boolean(resumeAction)}
                    >
                      {resumeAction === "view" ? (
                        <span className="spinner-border spinner-border-sm me-1" />
                      ) : (
                        <i className="bi bi-eye me-1" />
                      )}
                      View Resume
                    </button>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleResumeAction("download")}
                      disabled={Boolean(resumeAction)}
                    >
                      {resumeAction === "download" ? (
                        <span className="spinner-border spinner-border-sm me-1" />
                      ) : (
                        <i className="bi bi-download me-1" />
                      )}
                      Download
                    </button>
                  </div>
                </div>

                {resumeError && (
                  <div className="alert alert-danger small mt-3 mb-0">
                    {resumeError}
                  </div>
                )}
              </div>
            ) : (
              <EmptyMessage>
                No resume was attached to this application.
              </EmptyMessage>
            )}
          </Section>

          {renderAIInsights()}
        </div>

        {/* Recruiter actions and application timeline */}
        <div className="col-12 col-xl-4">
          {/* Update application status */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-3 p-md-4">
              <h5 className="fw-bold mb-1">
                <i className="bi bi-sliders text-primary me-2" />
                Update Application Status
              </h5>

              <p className="text-muted small mb-3">
                Change the applicant's current application status.
              </p>

              <form onSubmit={handleStatusUpdate}>
                <label htmlFor="applicationStatus" className="form-label">
                  New status
                </label>

                <select
                  id="applicationStatus"
                  className="form-select mb-3"
                  value={selectedStatus}
                  onChange={(event) => {
                    setSelectedStatus(event.target.value);
                    setStatusError("");
                    setStatusSuccess("");
                  }}
                  disabled={statusSubmitting}
                >
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {formatLabel(status)}
                    </option>
                  ))}
                </select>

                <label htmlFor="statusMessage" className="form-label">
                  Message to applicant{" "}
                  <span className="text-muted">(optional)</span>
                </label>

                <textarea
                  id="statusMessage"
                  className="form-control mb-3"
                  rows={4}
                  maxLength={1000}
                  placeholder="Add a message explaining this status update..."
                  value={statusMessage}
                  onChange={(event) => setStatusMessage(event.target.value)}
                  disabled={statusSubmitting}
                />

                <div className="d-flex justify-content-between mb-3">
                  <small className="text-muted">
                    This message will be included in the status notification.
                  </small>

                  <small className="text-muted">
                    {statusMessage.length}/1000
                  </small>
                </div>

                {statusError && (
                  <div className="alert alert-danger small">
                    {statusError}
                  </div>
                )}

                {statusSuccess && (
                  <div className="alert alert-success small">
                    {statusSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={
                    statusSubmitting ||
                    selectedStatus === application.status
                  }
                >
                  {statusSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check2-circle me-2" />
                      Update Status
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Application status history */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                <h5 className="fw-bold mb-0">
                  <i className="bi bi-clock-history text-primary me-2" />
                  Status History
                </h5>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={loadHistory}
                  disabled={historyLoading}
                  aria-label="Refresh status history"
                >
                  <i className="bi bi-arrow-clockwise" />
                </button>
              </div>

              {historyLoading ? (
                <div className="text-center py-3">
                  <div className="spinner-border spinner-border-sm text-primary" />
                  <p className="text-muted small mt-2 mb-0">
                    Loading history...
                  </p>
                </div>
              ) : historyError ? (
                <div className="alert alert-danger small">
                  {historyError}

                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 ms-2"
                    onClick={loadHistory}
                  >
                    Try again
                  </button>
                </div>
              ) : applicationStatusHistory.length ? (
                <div className="d-flex flex-column gap-3">
                  {applicationStatusHistory.map((entry, index) => (
                    <div
                      key={entry._id || `${entry.changedAt}-${index}`}
                      className="border-start border-2 ps-3"
                    >
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        {entry.previousStatus ? (
                          <>
                            <span
                              className={`badge ${
                                STATUS_STYLES[entry.previousStatus] ||
                                "bg-secondary-subtle text-secondary"
                              }`}
                            >
                              {formatLabel(entry.previousStatus)}
                            </span>

                            <i className="bi bi-arrow-right text-muted" />
                          </>
                        ) : (
                          <span className="text-muted small">
                            Initial status
                          </span>
                        )}

                        <span
                          className={`badge ${
                            STATUS_STYLES[entry.newStatus] ||
                            "bg-secondary-subtle text-secondary"
                          }`}
                        >
                          {formatLabel(entry.newStatus)}
                        </span>
                      </div>

                      <p className="small fw-semibold mb-1">
                        {entry.actor?.name || "System"}
                      </p>

                      <p className="text-muted small mb-1">
                        {formatLabel(entry.actorRole)}
                        {" · "}
                        {formatDateTime(entry.changedAt)}
                      </p>

                      {entry.message && (
                        <div className="bg-light rounded-2 p-2 mt-2">
                          <p
                            className="small mb-0"
                            style={{ whiteSpace: "pre-wrap" }}
                          >
                            {entry.message}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyMessage>
                  No status history is available yet.
                </EmptyMessage>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecruiterApplicationDetailsPage;
