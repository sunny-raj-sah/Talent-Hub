 import { Link } from "react-router-dom";

const getStatusClass = (status) => {
  const normalizedStatus = status?.toUpperCase();

  const statusClasses = {
    PENDING: "bg-warning-subtle text-warning-emphasis",
    REVIEWING: "bg-info-subtle text-info-emphasis",
    UNDER_REVIEW: "bg-info-subtle text-info-emphasis",
    SHORTLISTED: "bg-success-subtle text-success-emphasis",
    ACCEPTED: "bg-success-subtle text-success-emphasis",
    REJECTED: "bg-danger-subtle text-danger-emphasis",
    WITHDRAWN: "bg-secondary-subtle text-secondary-emphasis",
  };

  return (
    statusClasses[normalizedStatus] ||
    "bg-secondary-subtle text-secondary-emphasis"
  );
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function ApplicantDashboardApplicationItem({ application }) {
  const job =
    application.job ||
    application.jobId ||
    application.jobDetails ||
    application.jobSnapshot ||
    {};

  const jobTitle =
    job.title ||
    application.jobTitle ||
    "Job application";

  const companyName =
    job.companyName ||
    job.company?.name ||
    job.company ||
    application.companyName ||
    "Company";

  const status = application.status || "PENDING";

  const initial =
    String(jobTitle).trim().charAt(0).toUpperCase() || "J";

  const companyLabel =
    typeof companyName === "string" ? companyName : "Company";

  return (
    <Link
      to={`/applicant/applications/${application._id}`}
      className="th-list-item"
    >
      <span className="th-list-item-avatar" aria-hidden="true">
        {initial}
      </span>

      <span className="th-list-item-body">
        <span className="th-list-item-title">{jobTitle}</span>

        <span className="th-list-item-sub">
          {companyLabel} · Applied{" "}
          {formatDate(application.createdAt || application.appliedAt)}
        </span>
      </span>

      <span className="th-list-item-end">
        <span
          className={`badge rounded-pill px-3 py-2 ${getStatusClass(status)}`}
        >
          {status.replaceAll("_", " ")}
        </span>

        <i
          className="bi bi-chevron-right th-list-item-chevron"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

export default ApplicantDashboardApplicationItem;