 import { Link } from "react-router-dom";

function RecruiterDashboardQuickLink({ to, icon, title, description }) {
  return (
    <Link to={to} className="card th-quick-link">
      <span className="th-quick-link-icon" aria-hidden="true">
        <i className={`bi ${icon}`} />
      </span>

      <span className="th-quick-link-text">
        <span className="th-quick-link-title">{title}</span>
        <span className="th-quick-link-desc">{description}</span>
      </span>

      <i
        className="bi bi-chevron-right th-quick-link-arrow"
        aria-hidden="true"
      />
    </Link>
  );
}

export default RecruiterDashboardQuickLink;