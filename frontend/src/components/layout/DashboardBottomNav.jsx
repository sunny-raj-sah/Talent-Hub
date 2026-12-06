import { NavLink } from "react-router-dom";

const applicantTabs = [
  { label: "Home", path: "/applicant/dashboard", icon: "bi-house-door", end: true },
  { label: "Applied", path: "/applicant/applications", icon: "bi-file-earmark-text" },
  { label: "Saved", path: "/applicant/bookmarks", icon: "bi-bookmark" },
  { label: "AI Prep", path: "/applicant/interview-preparation", icon: "bi-stars" },
];

const recruiterTabs = [
  { label: "Home", path: "/recruiter/dashboard", icon: "bi-house-door", end: true },
  { label: "Jobs", path: "/recruiter/jobs", icon: "bi-briefcase", end: true },
  { label: "Post", path: "/recruiter/jobs/new", icon: "bi-plus-lg", primary: true },
  { label: "AI", path: "/recruiter/hiring-assistant", icon: "bi-stars" },
];

/**
 * Bottom tab bar for phones (hidden by CSS from 768px up).
 * "More" opens the full navigation drawer (profile, explore jobs, sign out).
 */
function DashboardBottomNav({ role, isMoreOpen, onMore }) {
  const tabs = role === "RECRUITER" ? recruiterTabs : applicantTabs;

  return (
    <nav className="th-bottom-nav" aria-label="Main navigation">
      {tabs.map((tab) => (
        <NavLink
          key={tab.path}
          to={tab.path}
          end={tab.end}
          className={({ isActive }) =>
            `th-bottom-tab ${isActive ? "active" : ""} ${
              tab.primary ? "th-bottom-tab-primary" : ""
            }`
          }
        >
          <i className={`bi ${tab.icon}`} aria-hidden="true" />
          <span>{tab.label}</span>
        </NavLink>
      ))}

      <button
        type="button"
        className={`th-bottom-tab ${isMoreOpen ? "active" : ""}`}
        onClick={onMore}
        aria-label="More options"
        aria-expanded={isMoreOpen}
        aria-controls="th-dashboard-sidebar"
      >
        <i className="bi bi-grid" aria-hidden="true" />
        <span>More</span>
      </button>
    </nav>
  );
}

export default DashboardBottomNav;