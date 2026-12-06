 
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import "../../styles/job-details.css";
import {
  applyForJob,
  getMyApplications,
} from "../../api/applications.api";

import {
  getJobById,
  getSimilarJobs,
} from "../../api/jobs.api";

import {
  addBookmark,
  removeBookmark,
  getMyBookmarks,
} from "../../api/bookmarks.api";

import { withdrawApplicationThunk } from "../../features/applications/applicationsThunks";

import SimilarJobs from "../../components/jobs/SimilarJobs";

const formatLabel = (value = "") => {
  if (!value) return "Not specified";

  return String(value)
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatSalary = (salary) => {
  if (
    !salary ||
    salary.min == null ||
    salary.max == null
  ) {
    return "Not disclosed";
  }

  const currency = salary.currency || "INR";

  try {
    const formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });

    return `${formatter.format(salary.min)} - ${formatter.format(
      salary.max
    )}`;
  } catch {
    return `${salary.min} - ${salary.max} ${currency}`;
  }
};

const formatExperience = (experience) => {
  if (
    !experience ||
    experience.min == null ||
    experience.max == null
  ) {
    return "Not specified";
  }

  return `${experience.min} - ${experience.max} years`;
};

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getApplicationStatus = (status) => {
  const statusConfig = {
    PENDING: {
      label: "Application under review",
      className: "bg-warning-subtle text-warning-emphasis",
      icon: "bi-hourglass-split",
    },
    SHORTLISTED: {
      label: "You've been shortlisted",
      className: "bg-success-subtle text-success",
      icon: "bi-check-circle",
    },
    REJECTED: {
      label: "Application not selected",
      className: "bg-danger-subtle text-danger",
      icon: "bi-x-circle",
    },
    WITHDRAWN: {
      label: "Application withdrawn",
      className: "bg-secondary-subtle text-secondary",
      icon: "bi-arrow-counterclockwise",
    },
  };

  return (
    statusConfig[status] || {
      label: "Application submitted",
      className: "bg-secondary-subtle text-secondary",
      icon: "bi-info-circle",
    }
  );
};

function JobDetailsContent({ jobId }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  // Application state
  const [currentApplication, setCurrentApplication] = useState(null);
  const [isCheckingApplication, setIsCheckingApplication] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawError, setWithdrawError] = useState("");
  const [withdrawMessage, setWithdrawMessage] = useState("");

  // Bookmark state
  const [bookmarkedJobIds, setBookmarkedJobIds] = useState([]);
  const [isBookmarkLoading, setIsBookmarkLoading] = useState(false);

  // Application form state
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");

  // Job state
  const [job, setJob] = useState(null);
  const [recruiterProfile, setRecruiterProfile] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const isApplicant =
    isAuthenticated && user?.role === "APPLICANT";

  const isBookmarked =
    isApplicant && bookmarkedJobIds.includes(String(jobId));

  const canWithdraw =
    currentApplication &&
    ["PENDING", "SHORTLISTED"].includes(
      currentApplication.status
    );

  // Fetch job details and similar jobs.
  useEffect(() => {
    let isMounted = true;

    const fetchJobDetails = async () => {
      setIsLoading(true);
      setError("");
      setJob(null);
      setRecruiterProfile(null);
      setSimilarJobs([]);

      try {
        const response = await getJobById(jobId);

        if (!isMounted) return;

        const jobData = response.data?.job;
        const profileData = response.data?.recruiterProfile;

        if (!jobData) {
          throw new Error("Job details could not be found.");
        }

        setJob(jobData);
        setRecruiterProfile(profileData || null);
        setIsLoading(false);

        try {
          const similarResponse = await getSimilarJobs(jobId);

          if (isMounted) {
            setSimilarJobs(similarResponse.data?.jobs || []);
          }
        } catch {
          if (isMounted) {
            setSimilarJobs([]);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load job details."
          );
          setIsLoading(false);
        }
      }
    };

    if (jobId) {
      fetchJobDetails();
    }

    return () => {
      isMounted = false;
    };
  }, [jobId]);

  // Fetch applicant bookmarks.
  // useEffect(() => {
  //   if (!isApplicant) {
  //     setBookmarkedJobIds([]);
  //     return;
  //   }

  //   let isMounted = true;

  //   const fetchBookmarkStatus = async () => {
  //     try {
  //       const response = await getMyBookmarks();
  //       const bookmarks = response.data?.bookmarks || [];

  //       const bookmarkedIds = bookmarks
  //         .map((bookmark) => {
  //           const bookmarkedJob =
  //             bookmark.job?._id || bookmark.job;

  //           return bookmarkedJob
  //             ? String(bookmarkedJob)
  //             : null;
  //         })
  //         .filter(Boolean);

  //       if (isMounted) {
  //         setBookmarkedJobIds(bookmarkedIds);
  //       }
  //     } catch (err) {
  //       console.error(
  //         "Unable to fetch bookmark status:",
  //         err.response?.data?.message || err.message
  //       );
  //     }
  //   };

  //   fetchBookmarkStatus();

  //   return () => {
  //     isMounted = false;
  //   };
  // }, [jobId, isApplicant]);
useEffect(() => {
  if (!isApplicant) return;

  let isMounted = true;

  const fetchBookmarkStatus = async () => {
    try {
      const response = await getMyBookmarks();
      const bookmarks = response.data?.bookmarks || [];

      const bookmarkedIds = bookmarks
        .map((bookmark) => {
          const bookmarkedJob =
            bookmark.job?._id || bookmark.job;

          return bookmarkedJob
            ? String(bookmarkedJob)
            : null;
        })
        .filter(Boolean);

      if (isMounted) {
        setBookmarkedJobIds(bookmarkedIds);
      }
    } catch (error) {
      console.error(
        "Unable to fetch bookmark status:",
        error.response?.data?.message || error.message
      );
    }
  };

  fetchBookmarkStatus();

  return () => {
    isMounted = false;
  };
}, [jobId, isApplicant]);

  // Fetch application status for the current job.
  // useEffect(() => {
  //   if (!isApplicant) {
  //     setCurrentApplication(null);
  //     setIsCheckingApplication(false);
  //     return;
  //   }

  //   let isMounted = true;

  //   const fetchApplicationStatus = async () => {
  //     try {
  //       setIsCheckingApplication(true);
  //       setCurrentApplication(null);

  //       const firstResponse = await getMyApplications();

  //       const firstData = firstResponse.data;
  //       const applications = [
  //         ...(firstData?.applications || []),
  //       ];

  //       const totalPages =
  //         firstData?.pagination?.totalPages || 1;

  //       // Fetch remaining pages to include older applications.
  //       for (let page = 2; page <= totalPages; page += 1) {
  //         const response = await getMyApplications({ page });

  //         applications.push(
  //           ...(response.data?.applications || [])
  //         );
  //       }

  //       const application = applications.find((item) => {
  //         const appliedJobId =
  //           item.job?._id || item.job;

  //         return String(appliedJobId) === String(jobId);
  //       });

  //       if (isMounted) {
  //         setCurrentApplication(application || null);
  //       }
  //     } catch (err) {
  //       console.error(
  //         "Unable to check application status:",
  //         err.response?.data?.message || err.message
  //       );
  //     } finally {
  //       if (isMounted) {
  //         setIsCheckingApplication(false);
  //       }
  //     }
  //   };

  //   fetchApplicationStatus();

  //   return () => {
  //     isMounted = false;
  //   };
  // }, [jobId, isApplicant]);
// Fetch application status for the current job.
useEffect(() => {
  if (!isApplicant) return;

  let isMounted = true;

  const fetchApplicationStatus = async () => {
    try {
      setIsCheckingApplication(true);

      const firstResponse = await getMyApplications();

      const firstData = firstResponse.data;
      const applications = [
        ...(firstData?.applications || []),
      ];

      const totalPages =
        firstData?.pagination?.totalPages || 1;

      // Fetch remaining pages so older applications are not missed.
      for (let page = 2; page <= totalPages; page += 1) {
        const response = await getMyApplications({ page });

        applications.push(
          ...(response.data?.applications || [])
        );
      }

      const application = applications.find((item) => {
        const appliedJobId = item.job?._id || item.job;

        return String(appliedJobId) === String(jobId);
      });

      if (isMounted) {
        setCurrentApplication(application || null);
      }
    } catch (error) {
      console.error(
        "Unable to check application status:",
        error.response?.data?.message || error.message
      );
    } finally {
      if (isMounted) {
        setIsCheckingApplication(false);
      }
    }
  };

  fetchApplicationStatus();

  return () => {
    isMounted = false;
  };
}, [jobId, isApplicant]);

  // Toggle bookmark.
  const handleBookmark = async () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: location.pathname },
      });
      return;
    }

    if (!isApplicant || isBookmarkLoading) return;

    try {
      setIsBookmarkLoading(true);

      if (isBookmarked) {
        await removeBookmark(jobId);

        setBookmarkedJobIds((previous) =>
          previous.filter((id) => id !== String(jobId))
        );
      } else {
        await addBookmark(jobId);

        setBookmarkedJobIds((previous) =>
          previous.includes(String(jobId))
            ? previous
            : [...previous, String(jobId)]
        );
      }
    } catch (err) {
      console.error(
        "Bookmark action failed:",
        err.response?.data?.message || err.message
      );
    } finally {
      setIsBookmarkLoading(false);
    }
  };

  // Submit job application.
  const handleApply = async (event) => {
    event.preventDefault();

    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: location.pathname },
      });
      return;
    }

    if (!isApplicant || isApplying) return;

    try {
      setIsApplying(true);
      setApplicationError("");
      setApplicationMessage("");
      setWithdrawError("");
      setWithdrawMessage("");

      const response = await applyForJob(jobId, {
        coverLetter: coverLetter.trim(),
      });

      const application = response.data?.application;

      setCurrentApplication(
        application || {
          status: "PENDING",
          appliedAt: new Date().toISOString(),
        }
      );

      setApplicationMessage(
        response.data?.message ||
          response.message ||
          "Application submitted successfully."
      );

      setShowApplicationForm(false);
      setCoverLetter("");
    } catch (err) {
      setApplicationError(
        err.response?.data?.message ||
          "Unable to submit your application. Please try again."
      );
    } finally {
      setIsApplying(false);
    }
  };

  // Withdraw an existing application.
  const handleWithdraw = async () => {
    if (
      !currentApplication?._id ||
      !canWithdraw ||
      isWithdrawing
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application? This action may not be reversible."
    );

    if (!confirmed) return;

    try {
      setIsWithdrawing(true);
      setWithdrawError("");
      setWithdrawMessage("");

      await dispatch(
        withdrawApplicationThunk(currentApplication._id)
      ).unwrap();

      setCurrentApplication((previous) => ({
        ...previous,
        status: "WITHDRAWN",
      }));

      setShowApplicationForm(false);

      setWithdrawMessage(
        "Your application has been withdrawn successfully."
      );
    } catch (err) {
      setWithdrawError(
        typeof err === "string"
          ? err
          : err?.message ||
              "Unable to withdraw your application. Please try again."
      );
    } finally {
      setIsWithdrawing(false);
    }
  };

  // Loading state.
  if (isLoading) {
    return (
      <main className="job-details-page container py-4 py-md-5">
        <div className="placeholder-glow">
          <div className="placeholder col-3 mb-4" />

          <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4">
            <div className="placeholder col-6 mb-3" />
            <div className="placeholder col-4 mb-4" />
            <div className="placeholder col-12 mb-3" />
            <div className="placeholder col-10 mb-3" />
            <div className="placeholder col-8 mb-3" />
            <div className="placeholder col-12 mb-5" />
            <div className="placeholder col-3" />
          </div>
        </div>
      </main>
    );
  }

  // Error state.
  if (error || !job) {
    return (
      <main className="job-details-page container py-4 py-md-5">
        <div className="job-details-empty-state text-center bg-white rounded-4 shadow-sm p-3 p-sm-4 p-md-5">
          <i
            className="bi bi-exclamation-circle display-4 text-danger"
            aria-hidden="true"
          />

          <h3 className="fw-bold mt-3">
            Job not available
          </h3>

          <p className="text-secondary mb-4">
            {error ||
              "This job may have been removed or archived."}
          </p>

          <Link
            to="/jobs"
            className="btn btn-primary rounded-pill px-4"
          >
            Explore other jobs
          </Link>
        </div>
      </main>
    );
  }

  const recruiterName =
    job.recruiter?.name || "Hiring Company";

  const companyName =
    recruiterProfile?.companyName || recruiterName;

  const companyInitial =
    companyName.charAt(0).toUpperCase();

  const applicationStatus = currentApplication
    ? getApplicationStatus(currentApplication.status)
    : null;

  return (
    <main className="job-details-page bg-light min-vh-100 py-3 py-sm-4 py-lg-5">
      <div className="container">
        {/* Back navigation */}
        <div className="job-details-navigation mb-3 mb-md-4">
          <Link
            to="/jobs"
            className="d-inline-flex align-items-center text-decoration-none text-secondary small"
          >
            <i className="bi bi-arrow-left me-2" aria-hidden="true" />
            Back to jobs
          </Link>
        </div>

        <div className="row g-3 g-lg-4">
          {/* Main job content */}
          <div className="col-12 col-lg-8">
            <div className="d-flex flex-column gap-3 gap-md-4">
              {/* Job overview card */}
              <section className="card job-details-main-card border-0 shadow-sm rounded-4">
                <div className="card-body p-3 p-sm-4 p-lg-5">
                  {/* Job heading */}
                  <div className="job-details-heading d-flex flex-column flex-sm-row justify-content-between gap-3">
                    <div className="d-flex align-items-start gap-3 min-w-0">
                      {recruiterProfile?.companyLogoUrl ? (
                        <img
                          src={recruiterProfile.companyLogoUrl}
                          alt={`${companyName} logo`}
                          className="job-details-company-logo rounded-3 border flex-shrink-0"
                        />
                      ) : (
                        <div className="job-details-company-initial rounded-3 bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center fw-bold flex-shrink-0">
                          {companyInitial}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h1 className="job-details-title fw-bold mb-2">
                          {job.title}
                        </h1>

                        <p className="text-secondary mb-2">
                          {companyName}
                        </p>

                        <div className="job-details-meta d-flex flex-wrap gap-2 gap-md-3 text-secondary small">
                          <span>
                            <i
                              className="bi bi-geo-alt me-1"
                              aria-hidden="true"
                            />
                            {job.location || "Location not specified"}
                          </span>

                          <span>
                            <i
                              className="bi bi-clock me-1"
                              aria-hidden="true"
                            />
                            {formatLabel(job.employmentType)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {job.isFeatured && (
                      <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill align-self-start flex-shrink-0">
                        <i
                          className="bi bi-star-fill me-1"
                          aria-hidden="true"
                        />
                        Featured
                      </span>
                    )}
                  </div>

                  <hr className="my-4" />

                  {/* Job overview information */}
                  <div className="job-details-overview row g-3 g-md-4">
                    <div className="col-12 col-sm-6">
                      <div className="job-details-overview-item d-flex gap-3">
                        <i
                          className="bi bi-cash-stack fs-4 text-primary flex-shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-secondary small mb-1">
                            Salary range
                          </p>
                          <h6 className="fw-semibold mb-0 text-break">
                            {formatSalary(job.salary)}
                          </h6>
                        </div>
                      </div>
                    </div>

                    <div className="col-12 col-sm-6">
                      <div className="job-details-overview-item d-flex gap-3">
                        <i
                          className="bi bi-briefcase fs-4 text-primary flex-shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-secondary small mb-1">
                            Experience
                          </p>
                          <h6 className="fw-semibold mb-0">
                            {formatExperience(job.experience)}
                          </h6>
                        </div>
                      </div>
                    </div>

                    <div className="col-12 col-sm-6">
                      <div className="job-details-overview-item d-flex gap-3">
                        <i
                          className="bi bi-laptop fs-4 text-primary flex-shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-secondary small mb-1">
                            Work mode
                          </p>
                          <h6 className="fw-semibold mb-0">
                            {formatLabel(job.workMode)}
                          </h6>
                        </div>
                      </div>
                    </div>

                    <div className="col-12 col-sm-6">
                      <div className="job-details-overview-item d-flex gap-3">
                        <i
                          className="bi bi-calendar-event fs-4 text-primary flex-shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-secondary small mb-1">
                            Application deadline
                          </p>
                          <h6 className="fw-semibold mb-0">
                            {formatDate(job.applicationDeadline)}
                          </h6>
                        </div>
                      </div>
                    </div>
                  </div>

                  <hr className="my-4" />

                  {/* Applicant actions */}
                  <div className="job-details-actions d-flex flex-column flex-sm-row flex-wrap gap-2">
                    {isApplicant ? (
                      <>
                        {isCheckingApplication ? (
                          <button
                            type="button"
                            className="btn btn-outline-secondary rounded-pill flex-grow-1"
                            disabled
                          >
                            <span className="spinner-border spinner-border-sm me-2" />
                            Checking application...
                          </button>
                        ) : currentApplication ? (
                          <div className="job-details-application-status flex-grow-1">
                            <div
                              className={`rounded-3 p-3 ${applicationStatus.className}`}
                            >
                              <div className="fw-semibold">
                                <i
                                  className={`bi ${applicationStatus.icon} me-2`}
                                  aria-hidden="true"
                                />
                                {applicationStatus.label}
                              </div>

                              <small>
                                Applied on{" "}
                                {formatDate(
                                  currentApplication.appliedAt ||
                                    currentApplication.createdAt
                                )}
                              </small>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary rounded-pill px-4 flex-grow-1"
                            onClick={() => {
                              setShowApplicationForm((previous) => !previous);
                              setApplicationError("");
                              setApplicationMessage("");
                              setWithdrawError("");
                              setWithdrawMessage("");
                            }}
                          >
                            <i
                              className="bi bi-send me-2"
                              aria-hidden="true"
                            />
                            Apply for this job
                          </button>
                        )}

                        <button
                          type="button"
                          className="btn btn-outline-primary rounded-pill px-4"
                          onClick={handleBookmark}
                          disabled={isBookmarkLoading}
                        >
                          {isBookmarkLoading ? (
                            <span className="spinner-border spinner-border-sm" />
                          ) : (
                            <i
                              className={`bi ${
                                isBookmarked
                                  ? "bi-bookmark-fill"
                                  : "bi-bookmark"
                              }`}
                              aria-hidden="true"
                            />
                          )}

                          <span className="ms-2">
                            {isBookmarked ? "Saved" : "Save job"}
                          </span>
                        </button>

                        {canWithdraw && (
                          <button
                            type="button"
                            className="btn btn-outline-danger rounded-pill px-4"
                            onClick={handleWithdraw}
                            disabled={isWithdrawing}
                          >
                            {isWithdrawing ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" />
                                Withdrawing...
                              </>
                            ) : (
                              <>
                                <i
                                  className="bi bi-x-circle me-2"
                                  aria-hidden="true"
                                />
                                Withdraw application
                              </>
                            )}
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary rounded-pill px-4 flex-grow-1"
                        onClick={() => {
                          if (!isAuthenticated) {
                            navigate("/login", {
                              state: { from: location.pathname },
                            });
                          }
                        }}
                        disabled={isAuthenticated}
                      >
                        {isAuthenticated
                          ? "Applicant account required"
                          : "Login to apply"}
                      </button>
                    )}
                  </div>

                  {/* Application form */}
                  {showApplicationForm && isApplicant && (
                    <form
                      onSubmit={handleApply}
                      className="job-details-application-form border rounded-4 p-3 p-md-4 mt-4"
                    >
                      <div className="mb-3">
                        <h5 className="fw-bold mb-1">
                          Apply for this position
                        </h5>

                        <p className="text-secondary small mb-0">
                          Add a cover letter to introduce yourself to the recruiter.
                        </p>
                      </div>

                      <label
                        htmlFor="job-cover-letter"
                        className="form-label fw-semibold"
                      >
                        Cover letter{" "}
                        <span className="text-secondary fw-normal">
                          (Optional)
                        </span>
                      </label>

                      <textarea
                        id="job-cover-letter"
                        className="form-control"
                        rows={5}
                        maxLength={3000}
                        placeholder="Introduce yourself and explain why you're a good fit..."
                        value={coverLetter}
                        onChange={(event) =>
                          setCoverLetter(event.target.value)
                        }
                        disabled={isApplying}
                      />

                      <div className="text-end text-secondary small mt-1">
                        {coverLetter.length}/3000
                      </div>

                      {applicationError && (
                        <div
                          className="alert alert-danger rounded-3 mt-3 mb-0"
                          role="alert"
                        >
                          {applicationError}
                        </div>
                      )}

                      <div className="d-flex flex-column flex-sm-row gap-2 mt-3">
                        <button
                          type="submit"
                          className="btn btn-primary rounded-pill px-4"
                          disabled={isApplying}
                        >
                          {isApplying ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" />
                              Submitting...
                            </>
                          ) : (
                            <>
                              <i
                                className="bi bi-send me-2"
                                aria-hidden="true"
                              />
                              Submit application
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          className="btn btn-light rounded-pill px-4"
                          onClick={() => {
                            setShowApplicationForm(false);
                            setApplicationError("");
                          }}
                          disabled={isApplying}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Application feedback */}
                  {applicationMessage && (
                    <div
                      className="alert alert-success rounded-3 mt-3 mb-0"
                      role="status"
                    >
                      <i
                        className="bi bi-check-circle me-2"
                        aria-hidden="true"
                      />
                      {applicationMessage}
                    </div>
                  )}

                  {withdrawMessage && (
                    <div
                      className="alert alert-success rounded-3 mt-3 mb-0"
                      role="status"
                    >
                      <i
                        className="bi bi-check-circle me-2"
                        aria-hidden="true"
                      />
                      {withdrawMessage}
                    </div>
                  )}

                  {withdrawError && (
                    <div
                      className="alert alert-danger rounded-3 mt-3 mb-0"
                      role="alert"
                    >
                      <i
                        className="bi bi-exclamation-triangle me-2"
                        aria-hidden="true"
                      />
                      {withdrawError}
                    </div>
                  )}
                </div>
              </section>

              {/* Required skills */}
              <section className="card border-0 shadow-sm rounded-4">
                <div className="card-body p-3 p-sm-4">
                  <h5 className="fw-bold mb-3">
                    Required skills
                  </h5>

                  {job.skills?.length > 0 ? (
                    <div className="d-flex flex-wrap gap-2">
                      {job.skills.map((skill, index) => (
                        <span
                          key={`${skill}-${index}`}
                          className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-2 fw-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-secondary small mb-0">
                      No specific skills have been listed.
                    </p>
                  )}
                </div>
              </section>

              {/* Job description */}
              <section className="card border-0 shadow-sm rounded-4">
                <div className="card-body p-3 p-sm-4">
                  <h5 className="fw-bold mb-3">
                    Job description
                  </h5>

                  <div className="job-details-description text-secondary">
                    {job.description || "No job description provided."}
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Company sidebar */}
          <aside className="col-12 col-lg-4">
            <div className="job-details-sidebar d-flex flex-column gap-3 gap-md-4">
              {/* Company information */}
              <section className="card border-0 shadow-sm rounded-4">
                <div className="card-body p-3 p-sm-4">
                  <h5 className="fw-bold mb-3">
                    About the company
                  </h5>

                  <div className="d-flex align-items-center gap-3 mb-3">
                    {recruiterProfile?.companyLogoUrl ? (
                      <img
                        src={recruiterProfile.companyLogoUrl}
                        alt={`${companyName} logo`}
                        className="job-details-sidebar-logo rounded-3 border flex-shrink-0"
                      />
                    ) : (
                      <div className="job-details-sidebar-initial rounded-3 bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center fw-bold flex-shrink-0">
                        {companyInitial}
                      </div>
                    )}

                    <div className="min-w-0">
                      <h6 className="fw-bold mb-1 text-break">
                        {companyName}
                      </h6>

                      <p className="text-secondary small mb-0">
                        {recruiterName}
                      </p>
                    </div>
                  </div>

                  <p className="text-secondary small mb-3">
                    {recruiterProfile?.aboutCompany ||
                      "Company information has not been provided yet."}
                  </p>

                  {recruiterProfile?.website && (
                    <a
                      href={recruiterProfile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="d-inline-flex align-items-center text-decoration-none small"
                    >
                      <i
                        className="bi bi-globe me-2"
                        aria-hidden="true"
                      />
                      Visit company website
                      <i
                        className="bi bi-box-arrow-up-right ms-2"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                </div>
              </section>

              {/* Job information */}
              <section className="card border-0 shadow-sm rounded-4">
                <div className="card-body p-3 p-sm-4">
                  <h6 className="fw-bold mb-3">
                    Job information
                  </h6>

                  <div className="job-details-info-row d-flex justify-content-between align-items-start gap-3 mb-3">
                    <span className="text-secondary small">
                      Posted on
                    </span>

                    <span className="small fw-medium text-end">
                      {formatDate(job.createdAt)}
                    </span>
                  </div>

                  <div className="job-details-info-row d-flex justify-content-between align-items-start gap-3">
                    <span className="text-secondary small">
                      Deadline
                    </span>

                    <span className="small fw-medium text-end">
                      {formatDate(job.applicationDeadline)}
                    </span>
                  </div>
                </div>
              </section>
            </div>
          </aside>
        </div>

        {/* Similar jobs */}
        {similarJobs.length > 0 && (
          <section className="job-details-similar-jobs mt-4 mt-lg-5">
            <SimilarJobs jobs={similarJobs} />
          </section>
        )}
      </div>
    </main>
  );
}

function JobDetailsPage() {
  const { jobId } = useParams();

  return (
    <JobDetailsContent
      key={jobId}
      jobId={jobId}
    />
  );
}

export default JobDetailsPage;
