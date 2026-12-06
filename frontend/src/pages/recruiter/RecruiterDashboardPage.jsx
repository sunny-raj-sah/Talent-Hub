//  import { useEffect } from "react";
// import { Link } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";

// import { fetchRecruiterDashboardThunk } from "../../features/recruiter/recruiterThunks";

// import RecruiterDashboardStatCard from "../../components/recruiter/RecruiterDashboardStatCard";
// import RecruiterDashboardApplicationItem from "../../components/recruiter/RecruiterDashboardApplicationItem";
// import RecruiterDashboardQuickLink from "../../components/recruiter/RecruiterDashboardQuickLink";

// const quickLinks = [
//   {
//     to: "/recruiter/jobs",
//     icon: "bi-briefcase",
//     title: "My Jobs",
//     description: "Manage your published and archived jobs.",
//   },
//   {
//     to: "/recruiter/jobs/new",
//     icon: "bi-plus-circle",
//     title: "Post a Job",
//     description: "Create a new job listing to attract candidates.",
//   },
//   {
//     to: "/recruiter/profile",
//     icon: "bi-building",
//     title: "Company Profile",
//     description: "Manage your company information.",
//   },
//   {
//     to: "/recruiter/hiring-assistant",
//     icon: "bi-robot",
//     title: "AI Hiring Assistant",
//     description: "Get AI assistance with your hiring workflow.",
//   },
// ];

// function RecruiterDashboardPage() {
//   const dispatch = useDispatch();

//   const { user } = useSelector((state) => state.auth);

//   const { dashboard, isDashboardLoading, dashboardError } = useSelector(
//     (state) => state.recruiter
//   );

//   useEffect(() => {
//     dispatch(fetchRecruiterDashboardThunk());
//   }, [dispatch]);

//   const firstName = user?.name?.trim().split(" ")[0] || "there";

//   const overview = dashboard?.overview || {};
//   const recentApplications = dashboard?.recentApplications || [];

//   const statistics = [
//     {
//       title: "Total Jobs",
//       value: overview.totalJobs,
//       description: "Jobs you've created",
//       icon: "bi-briefcase",
//       iconClass: "text-primary",
//     },
//     {
//       title: "Active Jobs",
//       value: overview.activeJobs,
//       description: "Currently accepting applications",
//       icon: "bi-check-circle",
//       iconClass: "text-success",
//     },
//     {
//       title: "Archived Jobs",
//       value: overview.archivedJobs,
//       description: "Jobs no longer active",
//       icon: "bi-archive",
//       iconClass: "text-secondary",
//     },
//     {
//       title: "Applications",
//       value: overview.totalApplications,
//       description: "Applications received",
//       icon: "bi-file-earmark-text",
//       iconClass: "text-primary",
//     },
//     {
//       title: "Pending",
//       value: overview.pendingApplications,
//       description: "Awaiting your review",
//       icon: "bi-hourglass-split",
//       iconClass: "text-warning",
//     },
//     {
//       title: "Shortlisted",
//       value: overview.shortlistedApplications,
//       description: "Candidates shortlisted",
//       icon: "bi-person-check",
//       iconClass: "text-success",
//     },
//     {
//       title: "Rejected",
//       value: overview.rejectedApplications,
//       description: "Applications rejected",
//       icon: "bi-x-circle",
//       iconClass: "text-danger",
//     },
//     {
//       title: "Withdrawn",
//       value: overview.withdrawnApplications,
//       description: "Applications withdrawn",
//       icon: "bi-arrow-counterclockwise",
//       iconClass: "text-secondary",
//     },
//   ];

//   if (isDashboardLoading && !dashboard) {
//     return (
//       <main className="th-page th-page-state">
//         <div className="spinner-border text-primary" role="status">
//           <span className="visually-hidden">Loading...</span>
//         </div>

//         <p className="text-secondary mt-3 mb-0">
//           Loading your recruiter dashboard...
//         </p>
//       </main>
//     );
//   }

//   if (dashboardError && !dashboard) {
//     return (
//       <main className="th-page">
//         <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
//           <span>{dashboardError}</span>

//           <button
//             type="button"
//             className="btn btn-outline-danger btn-sm"
//             onClick={() => dispatch(fetchRecruiterDashboardThunk())}
//           >
//             Try Again
//           </button>
//         </div>
//       </main>
//     );
//   }

//   return (
//     <main className="th-page">
//       {/* Welcome */}
//       <header className="th-view-header">
//         <div>
//           <span className="th-view-eyebrow">Recruiter dashboard</span>

//           <h2 className="th-view-title">Welcome back, {firstName}!</h2>

//           <p className="th-view-subtitle">
//             Manage your hiring activities and find the right candidates for
//             your team.
//           </p>
//         </div>

//         <Link
//           to="/recruiter/jobs/new"
//           className="btn btn-primary th-view-action"
//         >
//           <i className="bi bi-plus-lg me-2" />
//           Post a Job
//         </Link>
//       </header>

//       {/* Background refresh error */}
//       {dashboardError && (
//         <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
//           <span>{dashboardError}</span>

//           <button
//             type="button"
//             className="btn btn-outline-danger btn-sm"
//             onClick={() => dispatch(fetchRecruiterDashboardThunk())}
//           >
//             Try Again
//           </button>
//         </div>
//       )}

//       {/* Statistics */}
//       <section className="mb-3 mb-lg-4">
//         <div className="d-flex justify-content-between align-items-center mb-2">
//           <h3 className="th-section-title mb-0">Hiring Overview</h3>

//           {isDashboardLoading && (
//             <span className="text-secondary small">Updating...</span>
//           )}
//         </div>

//         <div className="row g-2 g-md-3">
//           {statistics.map((statistic) => (
//             <div className="col-6 col-md-3" key={statistic.title}>
//               <RecruiterDashboardStatCard {...statistic} />
//             </div>
//           ))}
//         </div>
//       </section>

//       <div className="row g-3 g-lg-4">
//         {/* Recent applications */}
//         {/* <div className="col-12 col-xl-8"> */}
//         <div className="col-12 col-lg-8">
//           <section className="card h-100">
//             <div className="card-body p-3 p-md-4">
//               <div className="d-flex justify-content-between align-items-center gap-3 mb-2">
//                 <div className="min-w-0">
//                   <h3 className="th-section-title mb-1">Recent Applications</h3>

//                   <p className="text-secondary small mb-0">
//                     Latest applications received for your jobs.
//                   </p>
//                 </div>

//                 <Link
//                   to="/recruiter/jobs"
//                   className="btn btn-sm btn-outline-primary flex-shrink-0"
//                 >
//                   Manage Jobs
//                 </Link>
//               </div>

//               {recentApplications.length > 0 ? (
//                 <div>
//                   {recentApplications.map((application) => (
//                     <RecruiterDashboardApplicationItem
//                       key={application._id}
//                       application={application}
//                     />
//                   ))}
//                 </div>
//               ) : (
//                 <div className="text-center py-5">
//                   <i className="bi bi-inbox fs-1 text-secondary" />

//                   <h4 className="h6 fw-bold mt-3">No applications yet</h4>

//                   <p className="text-secondary small mb-3">
//                     Applications will appear here when candidates apply to your
//                     jobs.
//                   </p>

//                   <Link
//                     to="/recruiter/jobs/new"
//                     className="btn btn-primary btn-sm"
//                   >
//                     Post Your First Job
//                   </Link>
//                 </div>
//               )}
//             </div>
//           </section>
//         </div>

//         {/* Quick access */}
//         {/* <div className="col-12 col-xl-4"> */}
//           <div className="col-12 col-lg-4">
//           <h3 className="th-section-title">Quick Access</h3>

//           <div className="row g-2 g-md-3">
//             {quickLinks.map((link) => (
//               // <div className="col-12 col-md-6 col-xl-12" key={link.to}>
//               <div className="col-12 col-lg-12" key={link.to}>
//                 <RecruiterDashboardQuickLink {...link} />
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </main>
//   );
// }

// export default RecruiterDashboardPage;
// ---------------------------------------------------------

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { fetchRecruiterDashboardThunk } from "../../features/recruiter/recruiterThunks";

import RecruiterDashboardStatCard from "../../components/recruiter/RecruiterDashboardStatCard";
import RecruiterDashboardApplicationItem from "../../components/recruiter/RecruiterDashboardApplicationItem";
import RecruiterDashboardQuickLink from "../../components/recruiter/RecruiterDashboardQuickLink";

const quickLinks = [
  {
    to: "/recruiter/jobs",
    icon: "bi-briefcase",
    title: "My Jobs",
    description: "Manage your published and archived jobs.",
  },
  {
    to: "/recruiter/jobs/new",
    icon: "bi-plus-circle",
    title: "Post a Job",
    description: "Create a new job listing to attract candidates.",
  },
  {
    to: "/recruiter/profile",
    icon: "bi-building",
    title: "Company Profile",
    description: "Manage your company information.",
  },
  {
    to: "/recruiter/hiring-assistant",
    icon: "bi-robot",
    title: "AI Hiring Assistant",
    description: "Get AI assistance with your hiring workflow.",
  },
];

function RecruiterDashboardPage() {
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const { dashboard, isDashboardLoading, dashboardError } = useSelector(
    (state) => state.recruiter
  );

  useEffect(() => {
    dispatch(fetchRecruiterDashboardThunk());
  }, [dispatch]);

  const firstName = user?.name?.trim().split(" ")[0] || "there";

  const overview = dashboard?.overview || {};
  const recentApplications = dashboard?.recentApplications || [];

  const statistics = [
    {
      title: "Total Jobs",
      value: overview.totalJobs,
      description: "Jobs you've created",
      icon: "bi-briefcase",
      iconClass: "text-primary",
    },
    {
      title: "Active Jobs",
      value: overview.activeJobs,
      description: "Currently accepting applications",
      icon: "bi-check-circle",
      iconClass: "text-success",
    },
    {
      title: "Archived Jobs",
      value: overview.archivedJobs,
      description: "Jobs no longer active",
      icon: "bi-archive",
      iconClass: "text-secondary",
    },
    {
      title: "Applications",
      value: overview.totalApplications,
      description: "Applications received",
      icon: "bi-file-earmark-text",
      iconClass: "text-primary",
    },
    {
      title: "Pending",
      value: overview.pendingApplications,
      description: "Awaiting your review",
      icon: "bi-hourglass-split",
      iconClass: "text-warning",
    },
    {
      title: "Shortlisted",
      value: overview.shortlistedApplications,
      description: "Candidates shortlisted",
      icon: "bi-person-check",
      iconClass: "text-success",
    },
    {
      title: "Rejected",
      value: overview.rejectedApplications,
      description: "Applications rejected",
      icon: "bi-x-circle",
      iconClass: "text-danger",
    },
    {
      title: "Withdrawn",
      value: overview.withdrawnApplications,
      description: "Applications withdrawn",
      icon: "bi-arrow-counterclockwise",
      iconClass: "text-secondary",
    },
  ];

  if (isDashboardLoading && !dashboard) {
    return (
      <main className="th-page th-page-state">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>

        <p className="text-secondary mt-3 mb-0">
          Loading your recruiter dashboard...
        </p>
      </main>
    );
  }

  if (dashboardError && !dashboard) {
    return (
      <main className="th-page">
        <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
          <span>{dashboardError}</span>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => dispatch(fetchRecruiterDashboardThunk())}
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="th-page">
      {/* Welcome */}
      <header className="th-view-header">
        <div>
          <span className="th-view-eyebrow">Recruiter dashboard</span>

          <h2 className="th-view-title">Welcome back, {firstName}!</h2>

          <p className="th-view-subtitle">
            Manage your hiring activities and find the right candidates for
            your team.
          </p>
        </div>

        <Link
          to="/recruiter/jobs/new"
          className="btn btn-primary th-view-action"
        >
          <i className="bi bi-plus-lg me-2" />
          Post a Job
        </Link>
      </header>

      {/* Background refresh error */}
      {dashboardError && (
        <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
          <span>{dashboardError}</span>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => dispatch(fetchRecruiterDashboardThunk())}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="mb-3 mb-lg-4">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h3 className="th-section-title mb-0">Hiring Overview</h3>

          {isDashboardLoading && (
            <span className="text-secondary small">Updating...</span>
          )}
        </div>

        <div className="row g-2 g-md-3">
          {statistics.map((statistic) => (
            <div className="col-6 col-md-3" key={statistic.title}>
              <RecruiterDashboardStatCard {...statistic} />
            </div>
          ))}
        </div>
      </section>

      {/* Recent Applications - Full Width */}
      <section className="mb-4">
        <div className="card">
          <div className="card-body p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center gap-3 mb-2">
              <div className="min-w-0">
                <h3 className="th-section-title mb-1">
                  Recent Applications
                </h3>

                <p className="text-secondary small mb-0">
                  Latest applications received for your jobs.
                </p>
              </div>

              <Link
                to="/recruiter/jobs"
                className="btn btn-sm btn-outline-primary flex-shrink-0"
              >
                Manage Jobs
              </Link>
            </div>

            {recentApplications.length > 0 ? (
              <div>
                {recentApplications.map((application) => (
                  <RecruiterDashboardApplicationItem
                    key={application._id}
                    application={application}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-5">
                <i className="bi bi-inbox fs-1 text-secondary" />

                <h4 className="h6 fw-bold mt-3">No applications yet</h4>

                <p className="text-secondary small mb-3">
                  Applications will appear here when candidates apply to your
                  jobs.
                </p>

                <Link
                  to="/recruiter/jobs/new"
                  className="btn btn-primary btn-sm"
                >
                  Post Your First Job
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Access - Below Recent Applications */}
      <section className="mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h3 className="th-section-title mb-1">Quick Access</h3>
            <p className="text-secondary small mb-0">
              Shortcuts to manage your hiring workflow.
            </p>
          </div>
        </div>

        <div className="row g-3">
          {quickLinks.map((link) => (
            <div className="col-12 col-md-6 col-xl-3" key={link.to}>
              <RecruiterDashboardQuickLink {...link} />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default RecruiterDashboardPage;
