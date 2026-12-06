 function ApplicantDashboardStatCard({
  title,
  value,
  description,
  icon,
  iconClass = "text-primary",
}) {
  return (
    <div className="card th-stat">
      <div className="card-body">
        <div className="th-stat-top">
          <span className={`th-stat-icon ${iconClass}`} aria-hidden="true">
            <i className={`bi ${icon}`} />
          </span>

          <span className="th-stat-title">{title}</span>
        </div>

        <div className="th-stat-value">{value ?? 0}</div>

        <p className="th-stat-desc">{description}</p>
      </div>
    </div>
  );
}

export default ApplicantDashboardStatCard;