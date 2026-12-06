 import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { fetchMyApplicationsThunk } from "../../features/applications/applicationsThunks";

import ApplicantDashboardStatCard from "../../components/applicant/ApplicantDashboardStatCard";
import ApplicantDashboardApplicationItem from "../../components/applicant/ApplicantDashboardApplicationItem";

const quickLinks = [
  {
    to: "/applicant/bookmarks",
    icon: "bi-bookmark-heart",
    title: "Saved Jobs",
    description: "Revisit jobs you've bookmarked.",
  },
  {
    to: "/applicant/profile",
    icon: "bi-person-circle",
    title: "My Profile",
    description: "Keep your professional profile updated.",
  },
  {
    to: "/applicant/interview-preparation",
    icon: "bi-robot",
    title: "AI Interview Prep",
    description: "Prepare for your next interview with AI.",
  },
];

function ApplicantDashboardPage() {
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const { applications, isLoading, error } = useSelector(
    (state) => state.applications
  );

  useEffect(() => {
    dispatch(fetchMyApplicationsThunk());
  }, [dispatch]);

  const statistics = useMemo(() => {
    const countByStatus = (statuses) =>
      applications.filter((application) =>
        statuses.includes(application.status?.toUpperCase())
      ).length;

    return {
      total: applications.length,
      pending: countByStatus(["PENDING", "REVIEWING", "UNDER_REVIEW"]),
      shortlisted: countByStatus(["SHORTLISTED"]),
      rejected: countByStatus(["REJECTED"]),
    };
  }, [applications]);

  const recentApplications = useMemo(
    () =>
      [...applications]
        .sort(
          (a, b) =>
            new Date(b.createdAt || b.appliedAt || 0) -
            new Date(a.createdAt || a.appliedAt || 0)
        )
        .slice(0, 5),
    [applications]
  );

  const firstName = user?.name?.trim().split(" ")[0] || "there";

  return (
    <main className="th-page">
      {/* Welcome */}
      <header className="th-view-header">
        <div>
          <span className="th-view-eyebrow">Applicant dashboard</span>

          <h2 className="th-view-title">Welcome back, {firstName}!</h2>

          <p className="th-view-subtitle">
            Track your applications and keep moving towards your next
            opportunity.
          </p>
        </div>

        <Link to="/jobs" className="btn btn-primary th-view-action">
          <i className="bi bi-search me-2" />
          Explore Jobs
        </Link>
      </header>

      {isLoading && applications.length === 0 ? (
        <div className="th-page-state">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>

          <p className="text-secondary mt-3 mb-0">Loading your dashboard...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
          <span>{error}</span>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => dispatch(fetchMyApplicationsThunk())}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <div className="row g-2 g-md-3 mb-3 mb-lg-4">
            <div className="col-6 col-md-3">
              <ApplicantDashboardStatCard
                title="Total Applications"
                value={statistics.total}
                description="Jobs you've applied for"
                icon="bi-file-earmark-text"
                iconClass="text-primary"
              />
            </div>

            <div className="col-6 col-md-3">
              <ApplicantDashboardStatCard
                title="Pending"
                value={statistics.pending}
                description="Applications awaiting a decision"
                icon="bi-hourglass-split"
                iconClass="text-warning"
              />
            </div>

            <div className="col-6 col-md-3">
              <ApplicantDashboardStatCard
                title="Shortlisted"
                value={statistics.shortlisted}
                description="Applications progressing"
                icon="bi-check-circle"
                iconClass="text-success"
              />
            </div>

            <div className="col-6 col-md-3">
              <ApplicantDashboardStatCard
                title="Rejected"
                value={statistics.rejected}
                description="Applications not selected"
                icon="bi-x-circle"
                iconClass="text-danger"
              />
            </div>
          </div>

          <div className="row g-3 g-lg-4">
            {/* Recent applications */}
            <div className="col-12 col-xl-8">
              <section className="card h-100">
                <div className="card-body p-3 p-md-4">
                  <div className="d-flex justify-content-between align-items-center gap-3 mb-2">
                    <div className="min-w-0">
                      <h3 className="th-section-title mb-1">
                        Recent Applications
                      </h3>

                      <p className="text-secondary small mb-0">
                        Keep track of your latest applications.
                      </p>
                    </div>

                    <Link
                      to="/applicant/applications"
                      className="btn btn-sm btn-outline-primary flex-shrink-0"
                    >
                      View All
                    </Link>
                  </div>

                  {recentApplications.length > 0 ? (
                    <div>
                      {recentApplications.map((application) => (
                        <ApplicantDashboardApplicationItem
                          key={application._id}
                          application={application}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-5">
                      <i className="bi bi-file-earmark-plus fs-1 text-secondary" />

                      <h4 className="h6 fw-bold mt-3">No applications yet</h4>

                      <p className="text-secondary small mb-3">
                        Explore available jobs and submit your first
                        application.
                      </p>

                      <Link to="/jobs" className="btn btn-primary btn-sm">
                        Browse Jobs
                      </Link>
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Quick access */}
            <div className="col-12 col-xl-4">
              <h3 className="th-section-title">Quick Access</h3>

              <div className="row g-2 g-md-3">
                {quickLinks.map((link) => (
                  <div className="col-12 col-md-6 col-xl-12" key={link.to}>
                    <Link to={link.to} className="card th-quick-link">
                      <span className="th-quick-link-icon" aria-hidden="true">
                        <i className={`bi ${link.icon}`} />
                      </span>

                      <span className="th-quick-link-text">
                        <span className="th-quick-link-title">
                          {link.title}
                        </span>

                        <span className="th-quick-link-desc">
                          {link.description}
                        </span>
                      </span>

                      <i
                        className="bi bi-chevron-right th-quick-link-arrow"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}

export default ApplicantDashboardPage;