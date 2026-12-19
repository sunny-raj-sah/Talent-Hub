// import { useState } from "react";
// import { getApplicationResumeDownloadUrl } from "../../../api/resume.api";


// const formatDate = (date) => {
//   if (!date) return "Not provided";

//   return new Date(date).toLocaleDateString("en-IN", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   });
// };

// const formatEmploymentType = (value) =>
//   value?.replaceAll("_", " ") || "Not specified";

// function RecruiterApplicationDetailsModal({
//   details,
//   isLoading,
//   error,
//   onClose,
//   onRetry,
// }) {
//   const [resumeAction, setResumeAction] = useState("");
// const [resumeError, setResumeError] = useState("");

//   const application = details?.application;
//   const profile = details?.applicantProfile;
//   const applicant = application?.applicant || {};
//   const job = application?.job || {};

//   const handleResumeAction = async (action) => {
//   if (!application?._id || resumeAction) return;

//   setResumeError("");
//   setResumeAction(action);

//   // Open a blank tab immediately to avoid browser popup blocking.
//   let viewWindow = null;

//   if (action === "view") {
//     viewWindow = window.open("about:blank", "_blank");

//     if (!viewWindow) {
//       setResumeError(
//         "Please allow pop-ups to view the applicant's resume."
//       );
//       setResumeAction("");
//       return;
//     }

//     viewWindow.opener = null;
//   }

//   try {
//     const response = await getApplicationResumeDownloadUrl(
//       application._id
//     );

//     const resumeData = response?.data;

//     const resumeUrl =
//       action === "view"
//         ? resumeData?.viewUrl
//         : resumeData?.downloadUrl;

//     if (!resumeUrl) {
//       throw new Error("Unable to generate the resume link.");
//     }

//     if (action === "view") {
//       viewWindow.location.href = resumeUrl;
//     } else {
//       const downloadLink = document.createElement("a");

//       downloadLink.href = resumeUrl;
//       downloadLink.download =
//         application.resumeOriginalName || "resume.pdf";

//       document.body.appendChild(downloadLink);
//       downloadLink.click();
//       downloadLink.remove();
//     }
//   } catch (error) {
//     if (viewWindow && !viewWindow.closed) {
//       viewWindow.close();
//     }

//     setResumeError(
//       error.response?.data?.message ||
//         error.message ||
//         "Unable to access the applicant's resume. Please try again."
//     );
//   } finally {
//     setResumeAction("");
//   }
// };

//   const statusStyles = {
//     PENDING: "bg-warning-subtle text-warning-emphasis",
//     SHORTLISTED: "bg-success-subtle text-success-emphasis",
//     REJECTED: "bg-danger-subtle text-danger-emphasis",
//     WITHDRAWN: "bg-secondary-subtle text-secondary-emphasis",
//   };

//   const hasProfileContent =
//     profile?.bio ||
//     profile?.skills?.length ||
//     profile?.experience?.length ||
//     profile?.education?.length;

//   return (
//     <div
//       className="modal d-block"
//       tabIndex="-1"
//       role="dialog"
//       aria-modal="true"
//       aria-labelledby="applicationDetailsTitle"
//       style={{ backgroundColor: "rgba(0,0,0,0.55)", zIndex: 1055 }}
//     >
//       <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
//         <div className="modal-content border-0 shadow">
//           <div className="modal-header">
//             <div>
//               <h5
//                 className="modal-title fw-bold"
//                 id="applicationDetailsTitle"
//               >
//                 Applicant Details
//               </h5>
//               <small className="text-muted">
//                 Review the applicant's profile and application
//               </small>
//             </div>

//             <button
//               type="button"
//               className="btn-close"
//               aria-label="Close"
//               onClick={onClose}
//             />
//           </div>

//           <div className="modal-body p-3 p-md-4">
//             {isLoading ? (
//               <div className="text-center py-5">
//                 <div className="spinner-border text-primary" role="status">
//                   <span className="visually-hidden">
//                     Loading applicant details...
//                   </span>
//                 </div>
//                 <p className="text-muted mt-3 mb-0">
//                   Loading applicant details...
//                 </p>
//               </div>
//             ) : error ? (
//               <div className="alert alert-danger mb-0">
//                 <p className="mb-3">{error}</p>
//                 <button
//                   type="button"
//                   className="btn btn-outline-danger btn-sm"
//                   onClick={onRetry}
//                 >
//                   <i className="bi bi-arrow-clockwise me-1" />
//                   Try Again
//                 </button>
//               </div>
//             ) : application ? (
//               <>
//                 {/* Applicant profile header */}
//                 <div className="d-flex flex-column flex-sm-row align-items-center align-items-sm-start gap-3 mb-4">
//                   {profile?.photoUrl ? (
//                     <img
//                       src={profile.photoUrl}
//                       alt={applicant.name || "Applicant"}
//                       className="rounded-circle border"
//                       style={{
//                         width: 88,
//                         height: 88,
//                         objectFit: "cover",
//                       }}
//                     />
//                   ) : (
//                     <div
//                       className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold fs-2"
//                       style={{ width: 88, height: 88, flexShrink: 0 }}
//                     >
//                       {applicant.name?.charAt(0)?.toUpperCase() || "A"}
//                     </div>
//                   )}

//                   <div className="text-center text-sm-start">
//                     <h4 className="fw-bold mb-1">
//                       {applicant.name || "Applicant"}
//                     </h4>
//                     <p className="text-muted mb-2">
//                       <i className="bi bi-envelope me-2" />
//                       {applicant.email || "Email unavailable"}
//                     </p>

//                     <span
//                       className={`badge rounded-pill px-3 py-2 ${
//                         statusStyles[application.status] ||
//                         "bg-secondary-subtle text-secondary"
//                       }`}
//                     >
//                       {application.status?.replaceAll("_", " ") || "Unknown"}
//                     </span>
//                   </div>
//                 </div>

//                 {/* Application information */}
//                 <section className="mb-4">
//                   <h6 className="fw-bold mb-3">
//                     <i className="bi bi-briefcase me-2 text-primary" />
//                     Application Information
//                   </h6>

//                   <div className="bg-light rounded-3 p-3">
//                     <h6 className="mb-2">
//                       {job.title || "Job title unavailable"}
//                     </h6>

//                     <p className="text-muted small mb-2">
//                       <i className="bi bi-geo-alt me-1" />
//                       {job.location || "Location unavailable"}
//                       {" · "}
//                       {formatEmploymentType(job.employmentType)}
//                       {" · "}
//                       {formatEmploymentType(job.workMode)}
//                     </p>

//                     <small className="text-muted">
//                       <i className="bi bi-calendar3 me-2" />
//                       Applied on {formatDate(application.appliedAt)}
//                     </small>
//                   </div>

//                   <div className="mt-3">
//                     <h6 className="fw-semibold">Cover Letter</h6>
//                     {application.coverLetter ? (
//                       <p
//                         className="text-muted mb-0"
//                         style={{ whiteSpace: "pre-wrap" }}
//                       >
//                         {application.coverLetter}
//                       </p>
//                     ) : (
//                       <p className="text-muted small mb-0">
//                         No cover letter provided.
//                       </p>
//                     )}
//                   </div>
//                 </section>

//                 {/* Applicant bio */}
//                 <section className="mb-4">
//                   <h6 className="fw-bold mb-3">
//                     <i className="bi bi-person me-2 text-primary" />
//                     About Applicant
//                   </h6>

//                   <p className="text-muted mb-0">
//                     {profile?.bio || "The applicant has not added a bio."}
//                   </p>
//                 </section>

//                 {/* Skills */}
//                 <section className="mb-4">
//                   <h6 className="fw-bold mb-3">
//                     <i className="bi bi-tools me-2 text-primary" />
//                     Skills
//                   </h6>

//                   {profile?.skills?.length ? (
//                     <div className="d-flex flex-wrap gap-2">
//                       {profile.skills.map((skill, index) => (
//                         <span
//                           key={`${skill}-${index}`}
//                           className="badge bg-primary-subtle text-primary px-3 py-2"
//                         >
//                           {skill}
//                         </span>
//                       ))}
//                     </div>
//                   ) : (
//                     <p className="text-muted small mb-0">
//                       No skills added yet.
//                     </p>
//                   )}
//                 </section>

//                 {/* Experience */}
//                 <section className="mb-4">
//                   <h6 className="fw-bold mb-3">
//                     <i className="bi bi-building me-2 text-primary" />
//                     Work Experience
//                   </h6>

//                   {profile?.experience?.length ? (
//                     <div className="d-flex flex-column gap-3">
//                       {profile.experience.map((item, index) => (
//                         <div
//                           key={item._id || index}
//                           className="border-start border-3 ps-3"
//                         >
//                           <h6 className="mb-1">
//                             {item.jobTitle || "Position not specified"}
//                           </h6>

//                           <p className="text-muted small mb-1">
//                             {item.company || "Company not specified"}
//                             {item.location ? ` · ${item.location}` : ""}
//                           </p>

//                           <small className="text-muted">
//                             {item.startDate
//                               ? formatDate(item.startDate)
//                               : "Start date unavailable"}
//                             {" – "}
//                             {item.currentlyWorking
//                               ? "Present"
//                               : formatDate(item.endDate)}
//                           </small>

//                           {item.description && (
//                             <p
//                               className="text-muted small mt-2 mb-0"
//                               style={{ whiteSpace: "pre-wrap" }}
//                             >
//                               {item.description}
//                             </p>
//                           )}
//                         </div>
//                       ))}
//                     </div>
//                   ) : (
//                     <p className="text-muted small mb-0">
//                       No work experience added yet.
//                     </p>
//                   )}
//                 </section>

//                 {/* Education */}
//                 <section className="mb-4">
//                   <h6 className="fw-bold mb-3">
//                     <i className="bi bi-mortarboard me-2 text-primary" />
//                     Education
//                   </h6>

//                   {profile?.education?.length ? (
//                     <div className="d-flex flex-column gap-3">
//                       {profile.education.map((item, index) => (
//                         <div
//                           key={item._id || index}
//                           className="border-start border-3 ps-3"
//                         >
//                           <h6 className="mb-1">
//                             {item.institution || "Institution not specified"}
//                           </h6>

//                           <p className="text-muted small mb-1">
//                             {[item.degree, item.fieldOfStudy]
//                               .filter(Boolean)
//                               .join(" · ") || "Degree not specified"}
//                           </p>

//                           <small className="text-muted">
//                             {item.startYear || "—"}
//                             {" – "}
//                             {item.endYear || "Present"}
//                           </small>

//                           {item.description && (
//                             <p className="text-muted small mt-2 mb-0">
//                               {item.description}
//                             </p>
//                           )}
//                         </div>
//                       ))}
//                     </div>
//                   ) : (
//                     <p className="text-muted small mb-0">
//                       No education details added yet.
//                     </p>
//                   )}
//                 </section>

//                 {!hasProfileContent && (
//                   <div className="alert alert-light border small mb-0">
//                     The applicant has not completed their profile yet.
//                   </div>
//                 )}

//                 {/* Resume metadata */}
//                 {/* <section>
//                   <h6 className="fw-bold mb-3">
//                     <i className="bi bi-file-earmark-pdf me-2 text-primary" />
//                     Submitted Resume
//                   </h6>

//                   {application.resumeOriginalName ? (
//                     <div className="d-flex align-items-center gap-3 bg-light rounded-3 p-3">
//                       <i className="bi bi-file-earmark-pdf fs-2 text-danger" />
//                       <div className="min-w-0">
//                         <p className="fw-semibold text-break mb-1">
//                           {application.resumeOriginalName}
//                         </p>
//                         <small className="text-muted">
//                           {application.resumeSize
//                             ? `${(application.resumeSize / 1024 / 1024).toFixed(2)} MB`
//                             : "File size unavailable"}
//                         </small>
//                       </div>
//                     </div>
//                   ) : (
//                     <p className="text-muted small mb-0">
//                       No resume was attached to this application.
//                     </p>
//                   )}
//                 </section> */}
//                 {/* Submitted Resume */}
// <section>
//   <h6 className="fw-bold mb-3">
//     <i className="bi bi-file-earmark-pdf me-2 text-primary" />
//     Submitted Resume
//   </h6>

//   {application.resumeOriginalName ? (
//     <div className="bg-light rounded-3 p-3">
//       <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
//         <div className="d-flex align-items-center gap-3 min-w-0">
//           <i className="bi bi-file-earmark-pdf fs-2 text-danger" />

//           <div className="min-w-0">
//             <p className="fw-semibold text-break mb-1">
//               {application.resumeOriginalName}
//             </p>

//             <small className="text-muted">
//               {application.resumeSize
//                 ? `${(application.resumeSize / 1024 / 1024).toFixed(2)} MB`
//                 : "File size unavailable"}
//             </small>
//           </div>
//         </div>

//         <div className="d-flex flex-wrap gap-2">
//           <button
//             type="button"
//             className="btn btn-outline-primary btn-sm"
//             onClick={() => handleResumeAction("view")}
//             disabled={Boolean(resumeAction)}
//           >
//             {resumeAction === "view" ? (
//               <span className="spinner-border spinner-border-sm me-1" />
//             ) : (
//               <i className="bi bi-eye me-1" />
//             )}
//             View Resume
//           </button>

//           <button
//             type="button"
//             className="btn btn-primary btn-sm"
//             onClick={() => handleResumeAction("download")}
//             disabled={Boolean(resumeAction)}
//           >
//             {resumeAction === "download" ? (
//               <span className="spinner-border spinner-border-sm me-1" />
//             ) : (
//               <i className="bi bi-download me-1" />
//             )}
//             Download
//           </button>
//         </div>
//       </div>

//       {resumeError && (
//         <div className="alert alert-danger small mt-3 mb-0">
//           {resumeError}
//         </div>
//       )}
//     </div>
//   ) : (
//     <p className="text-muted small mb-0">
//       No resume was attached to this application.
//     </p>
//   )}
// </section>
//               </>
//             ) : (
//               <div className="text-center text-muted py-5">
//                 Application details are unavailable.
//               </div>
//             )}
//           </div>

//           <div className="modal-footer">
//             <button
//               type="button"
//               className="btn btn-secondary"
//               onClick={onClose}
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default RecruiterApplicationDetailsModal;
// ===============================================================================



import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getApplicationResumeDownloadUrl } from "../../../api/resume.api";

import {
  requestRecruiterApplicantInsightsThunk,
  refreshRecruiterApplicantInsightsThunk,
  fetchRecruiterApplicantInsightsThunk,
} from "../../../features/recruiter/recruiterThunks";

import {
  clearApplicantInsights,
  clearApplicantInsightsErrors,
} from "../../../features/recruiter/recruiterSlice";

const formatDate = (date) => {
  if (!date) return "Not provided";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatEmploymentType = (value) =>
  value?.replaceAll("_", " ") || "Not specified";

const formatFieldName = (value) =>
  value
    ?.replaceAll(".", " ")
    ?.replace(/([A-Z])/g, " $1")
    ?.replace(/\b\w/g, (char) => char.toUpperCase()) ||
  "Applicant information";

function RecruiterApplicationDetailsModal({
  details,
  isLoading,
  error,
  onClose,
  onRetry,
}) {
  const dispatch = useDispatch();

  const {
    applicantInsights,
    isRequestingApplicantInsights,
    requestApplicantInsightsError,
    isRefreshingApplicantInsights,
    refreshApplicantInsightsError,
    isFetchingApplicantInsights,
    applicantInsightsError,
  } = useSelector((state) => state.recruiter);

  const [resumeAction, setResumeAction] = useState("");
  const [resumeError, setResumeError] = useState("");

  const application = details?.application;
  const profile = details?.applicantProfile;
  const applicant = application?.applicant || {};
  const job = application?.job || {};

  const applicationId = application?._id;

  // Load saved AI insights whenever a different application is opened.
  useEffect(() => {
    if (!applicationId) return;

    dispatch(clearApplicantInsights());
    dispatch(fetchRecruiterApplicantInsightsThunk(applicationId));

    return () => {
      // Stop any pending polling when the application changes or modal unmounts.
    };
  }, [dispatch, applicationId]);

  // Automatically check the backend while AI generation is running.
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

  const handleGenerateInsights = async () => {
    if (!applicationId || isRequestingApplicantInsights) return;

    dispatch(clearApplicantInsightsErrors());

    const result = await dispatch(
      requestRecruiterApplicantInsightsThunk(applicationId)
    );

    if (requestRecruiterApplicantInsightsThunk.fulfilled.match(result)) {
      // Fetch the latest persisted status from the backend.
      dispatch(fetchRecruiterApplicantInsightsThunk(applicationId));
    }
  };

  const handleRefreshInsights = async () => {
    if (!applicationId || isRefreshingApplicantInsights) return;

    dispatch(clearApplicantInsightsErrors());

    const result = await dispatch(
      refreshRecruiterApplicantInsightsThunk(applicationId)
    );

    if (refreshRecruiterApplicantInsightsThunk.fulfilled.match(result)) {
      // Keep previous insights visible while the refresh is processing.
      dispatch(fetchRecruiterApplicantInsightsThunk(applicationId));
    }
  };

  const handleResumeAction = async (action) => {
    if (!application?._id || resumeAction) return;

    setResumeError("");
    setResumeAction(action);

    // Open a blank tab immediately to avoid browser popup blocking.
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

  const statusStyles = {
    PENDING: "bg-warning-subtle text-warning-emphasis",
    SHORTLISTED: "bg-success-subtle text-success-emphasis",
    REJECTED: "bg-danger-subtle text-danger-emphasis",
    WITHDRAWN: "bg-secondary-subtle text-secondary-emphasis",
  };

  const hasProfileContent =
    profile?.bio ||
    profile?.skills?.length ||
    profile?.experience?.length ||
    profile?.education?.length;

  const insights = applicantInsights?.insights;
  const insightStatus = applicantInsights?.status;

  const hasSavedInsights =
    Boolean(insights) && insightStatus !== "NOT_GENERATED";

  const isInsightsProcessing = ["PENDING", "PROCESSING"].includes(
    insightStatus
  );

  const isInsightsBusy =
    isRequestingApplicantInsights ||
    isRefreshingApplicantInsights;

  const changes = applicantInsights?.changes || {
    added: [],
    modified: [],
    removed: [],
  };

  const renderInsightItems = (items, renderItem) => {
    if (!items?.length) {
      return (
        <p className="text-muted small mb-0">
          No information available.
        </p>
      );
    }

    return (
      <div className="d-flex flex-column gap-3">
        {items.map(renderItem)}
      </div>
    );
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="applicationDetailsTitle"
      style={{ backgroundColor: "rgba(0,0,0,0.55)", zIndex: 1055 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
        <div className="modal-content border-0 shadow">
          <div className="modal-header">
            <div>
              <h5
                className="modal-title fw-bold"
                id="applicationDetailsTitle"
              >
                Applicant Details
              </h5>
              <small className="text-muted">
                Review the applicant's profile and application
              </small>
            </div>

            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={onClose}
            />
          </div>

          <div className="modal-body p-3 p-md-4">
            {isLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">
                    Loading applicant details...
                  </span>
                </div>
                <p className="text-muted mt-3 mb-0">
                  Loading applicant details...
                </p>
              </div>
            ) : error ? (
              <div className="alert alert-danger mb-0">
                <p className="mb-3">{error}</p>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={onRetry}
                >
                  <i className="bi bi-arrow-clockwise me-1" />
                  Try Again
                </button>
              </div>
            ) : application ? (
              <>
                {/* Applicant profile header */}
                <div className="d-flex flex-column flex-sm-row align-items-center align-items-sm-start gap-3 mb-4">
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
                      style={{ width: 88, height: 88, flexShrink: 0 }}
                    >
                      {applicant.name?.charAt(0)?.toUpperCase() || "A"}
                    </div>
                  )}

                  <div className="text-center text-sm-start">
                    <h4 className="fw-bold mb-1">
                      {applicant.name || "Applicant"}
                    </h4>
                    <p className="text-muted mb-2">
                      <i className="bi bi-envelope me-2" />
                      {applicant.email || "Email unavailable"}
                    </p>

                    <span
                      className={`badge rounded-pill px-3 py-2 ${
                        statusStyles[application.status] ||
                        "bg-secondary-subtle text-secondary"
                      }`}
                    >
                      {application.status?.replaceAll("_", " ") || "Unknown"}
                    </span>
                  </div>
                </div>

                {/* Application information */}
                <section className="mb-4">
                  <h6 className="fw-bold mb-3">
                    <i className="bi bi-briefcase me-2 text-primary" />
                    Application Information
                  </h6>

                  <div className="bg-light rounded-3 p-3">
                    <h6 className="mb-2">
                      {job.title || "Job title unavailable"}
                    </h6>

                    <p className="text-muted small mb-2">
                      <i className="bi bi-geo-alt me-1" />
                      {job.location || "Location unavailable"}
                      {" · "}
                      {formatEmploymentType(job.employmentType)}
                      {" · "}
                      {formatEmploymentType(job.workMode)}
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
                      <p className="text-muted small mb-0">
                        No cover letter provided.
                      </p>
                    )}
                  </div>
                </section>

                {/* Applicant bio */}
                <section className="mb-4">
                  <h6 className="fw-bold mb-3">
                    <i className="bi bi-person me-2 text-primary" />
                    About Applicant
                  </h6>

                  <p className="text-muted mb-0">
                    {profile?.bio || "The applicant has not added a bio."}
                  </p>
                </section>

                {/* Skills */}
                <section className="mb-4">
                  <h6 className="fw-bold mb-3">
                    <i className="bi bi-tools me-2 text-primary" />
                    Skills
                  </h6>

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
                    <p className="text-muted small mb-0">
                      No skills added yet.
                    </p>
                  )}
                </section>

                {/* Experience */}
                <section className="mb-4">
                  <h6 className="fw-bold mb-3">
                    <i className="bi bi-building me-2 text-primary" />
                    Work Experience
                  </h6>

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
                    <p className="text-muted small mb-0">
                      No work experience added yet.
                    </p>
                  )}
                </section>

                {/* Education */}
                <section className="mb-4">
                  <h6 className="fw-bold mb-3">
                    <i className="bi bi-mortarboard me-2 text-primary" />
                    Education
                  </h6>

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
                    <p className="text-muted small mb-0">
                      No education details added yet.
                    </p>
                  )}
                </section>

                {!hasProfileContent && (
                  <div className="alert alert-light border small mb-4">
                    The applicant has not completed their profile yet.
                  </div>
                )}

                {/* Submitted Resume */}
                <section className="mb-4">
                  <h6 className="fw-bold mb-3">
                    <i className="bi bi-file-earmark-pdf me-2 text-primary" />
                    Submitted Resume
                  </h6>

                  {application.resumeOriginalName ? (
                    <div className="bg-light rounded-3 p-3">
                      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                        <div className="d-flex align-items-center gap-3 min-w-0">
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
                    <p className="text-muted small mb-0">
                      No resume was attached to this application.
                    </p>
                  )}
                </section>

                {/* AI Applicant Insights */}
                <section className="border rounded-3 p-3 p-md-4">
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-3">
                    <div>
                      <h6 className="fw-bold mb-1">
                        <i className="bi bi-stars text-primary me-2" />
                        AI Applicant Insights
                      </h6>

                      <p className="text-muted small mb-0">
                        Evidence-based analysis against this job's requirements.
                      </p>
                    </div>

                    {insightStatus && insightStatus !== "NOT_GENERATED" && (
                      <span
                        className={`badge rounded-pill ${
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
                  </div>

                  {/* Initial loading */}
                  {isFetchingApplicantInsights && !applicantInsights ? (
                    <div className="text-center py-4">
                      <div className="spinner-border spinner-border-sm text-primary" />
                      <p className="text-muted small mt-2 mb-0">
                        Checking saved AI insights...
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* No insights generated yet */}
                      {!hasSavedInsights && !isInsightsProcessing && (
                        <div className="bg-light rounded-3 p-3">
                          <p className="text-muted small mb-3">
                            Generate an evidence-based analysis of the
                            applicant's skills, experience, and alignment
                            with this job.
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

                      {/* Generation or refresh in progress */}
                      {isInsightsProcessing && (
                        <div className="alert alert-info d-flex align-items-start gap-3 mb-3">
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
                              This runs in the background. The results will
                              appear here automatically when processing
                              finishes.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* General fetch error */}
                      {applicantInsightsError && (
                        <div className="alert alert-danger small">
                          {applicantInsightsError}
                          <button
                            type="button"
                            className="btn btn-link btn-sm p-0 ms-2"
                            onClick={() =>
                              dispatch(
                                fetchRecruiterApplicantInsightsThunk(
                                  applicationId
                                )
                              )
                            }
                          >
                            Try again
                          </button>
                        </div>
                      )}

                      {/* Request errors */}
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

                      {/* Failed processing */}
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

                      {/* Saved insights */}
                      {hasSavedInsights && (
                        <div className="d-flex flex-column gap-4">
                          {/* Candidate summary */}
                          <div>
                            <h6 className="fw-semibold mb-2">
                              Candidate Summary
                            </h6>

                            <p className="text-muted mb-0">
                              {insights.candidateSummary}
                            </p>
                          </div>

                          {/* Relevant skills */}
                          <div>
                            <h6 className="fw-semibold mb-3">
                              <i className="bi bi-tools text-primary me-2" />
                              Relevant Skills
                            </h6>

                            {renderInsightItems(
                              insights.relevantSkills,
                              (item, index) => (
                                <div
                                  key={`${item.skill}-${index}`}
                                  className="bg-light rounded-3 p-3"
                                >
                                  <h6 className="fw-semibold mb-2">
                                    {item.skill}
                                  </h6>

                                  <p className="small mb-2">
                                    <strong>Evidence:</strong>{" "}
                                    {item.evidence}
                                  </p>

                                  <p className="text-muted small mb-0">
                                    <strong>Relevance:</strong>{" "}
                                    {item.relevance}
                                  </p>
                                </div>
                              )
                            )}
                          </div>

                          {/* Experience analysis */}
                          <div>
                            <h6 className="fw-semibold mb-2">
                              <i className="bi bi-briefcase text-primary me-2" />
                              Experience Analysis
                            </h6>

                            <p className="text-muted mb-0">
                              {insights.experienceAnalysis}
                            </p>
                          </div>

                          {/* Matching requirements */}
                          <div>
                            <h6 className="fw-semibold mb-3">
                              <i className="bi bi-check-circle text-success me-2" />
                              Matching Requirements
                            </h6>

                            {renderInsightItems(
                              insights.matchingRequirements,
                              (item, index) => (
                                <div
                                  key={`${item.requirement}-${index}`}
                                  className="border-start border-3 border-success ps-3"
                                >
                                  <p className="fw-semibold mb-1">
                                    {item.requirement}
                                  </p>

                                  <p className="text-muted small mb-0">
                                    {item.evidence}
                                  </p>
                                </div>
                              )
                            )}
                          </div>

                          {/* Missing requirements */}
                          <div>
                            <h6 className="fw-semibold mb-3">
                              <i className="bi bi-exclamation-circle text-warning me-2" />
                              Missing or Insufficient Evidence
                            </h6>

                            {renderInsightItems(
                              insights.missingRequirements,
                              (item, index) => (
                                <div
                                  key={`${item.requirement}-${index}`}
                                  className="border-start border-3 border-warning ps-3"
                                >
                                  <p className="fw-semibold mb-1">
                                    {item.requirement}
                                  </p>

                                  <p className="text-muted small mb-0">
                                    {item.reason}
                                  </p>
                                </div>
                              )
                            )}
                          </div>

                          {/* Strengths */}
                          <div>
                            <h6 className="fw-semibold mb-3">
                              <i className="bi bi-lightning text-primary me-2" />
                              Evidence-backed Strengths
                            </h6>

                            {renderInsightItems(
                              insights.strengths,
                              (item, index) => (
                                <div
                                  key={`${item.title}-${index}`}
                                  className="bg-light rounded-3 p-3"
                                >
                                  <p className="fw-semibold mb-1">
                                    {item.title}
                                  </p>

                                  <p className="text-muted small mb-2">
                                    {item.explanation}
                                  </p>

                                  <p className="small mb-0">
                                    <strong>Evidence:</strong>{" "}
                                    {item.evidence}
                                  </p>
                                </div>
                              )
                            )}
                          </div>

                          {/* Verification points */}
                          <div>
                            <h6 className="fw-semibold mb-3">
                              <i className="bi bi-clipboard-check text-primary me-2" />
                              Points to Verify
                            </h6>

                            {renderInsightItems(
                              insights.verificationPoints,
                              (item, index) => (
                                <div
                                  key={`${item.point}-${index}`}
                                  className="border-start border-3 border-primary ps-3"
                                >
                                  <p className="fw-semibold mb-1">
                                    {item.point}
                                  </p>

                                  <p className="text-muted small mb-0">
                                    {item.reason}
                                  </p>
                                </div>
                              )
                            )}
                          </div>

                          {/* Changes detected during refresh */}
                          {(changes.added?.length > 0 ||
                            changes.modified?.length > 0 ||
                            changes.removed?.length > 0) && (
                            <div className="border-top pt-3">
                              <h6 className="fw-bold mb-3">
                                <i className="bi bi-arrow-repeat text-primary me-2" />
                                Changes Since Previous Analysis
                              </h6>

                              {[
                                {
                                  title: "Added",
                                  items: changes.added,
                                  style: "success",
                                },
                                {
                                  title: "Modified",
                                  items: changes.modified,
                                  style: "warning",
                                },
                                {
                                  title: "Removed",
                                  items: changes.removed,
                                  style: "danger",
                                },
                              ].map((group) =>
                                group.items?.length ? (
                                  <div className="mb-3" key={group.title}>
                                    <p
                                      className={`small fw-semibold text-${group.style} mb-2`}
                                    >
                                      {group.title} ({group.items.length})
                                    </p>

                                    {group.items.map((item, index) => (
                                      <div
                                        key={`${item.field}-${index}`}
                                        className="bg-light rounded-3 p-3 mb-2"
                                      >
                                        <p className="fw-semibold small mb-1">
                                          {item.description ||
                                            formatFieldName(item.field)}
                                        </p>

                                        {item.previousValue !== undefined && (
                                          <p className="text-muted small mb-1">
                                            <strong>Previous:</strong>{" "}
                                            {typeof item.previousValue ===
                                            "string"
                                              ? item.previousValue
                                              : JSON.stringify(
                                                  item.previousValue
                                                )}
                                          </p>
                                        )}

                                        {item.currentValue !== undefined && (
                                          <p className="text-muted small mb-0">
                                            <strong>Current:</strong>{" "}
                                            {typeof item.currentValue ===
                                            "string"
                                              ? item.currentValue
                                              : JSON.stringify(
                                                  item.currentValue
                                                )}
                                          </p>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                ) : null
                              )}
                            </div>
                          )}

                          {/* Generation metadata */}
                          <div className="border-top pt-3">
                            <div className="d-flex flex-column gap-1">
                              <small className="text-muted">
                                Last successful analysis:{" "}
                                {formatDate(
                                  applicantInsights.lastSuccessfulGeneratedAt ||
                                    applicantInsights.generatedAt
                                )}
                              </small>

                              {applicantInsights.requestedAt && (
                                <small className="text-muted">
                                  Latest request:{" "}
                                  {formatDate(applicantInsights.requestedAt)}
                                </small>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Generate or refresh action */}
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
                        AI insights are decision-support information based
                        only on available applicant evidence. They do not
                        make hiring decisions. Verify important information
                        independently.
                      </div>
                    </>
                  )}
                </section>
              </>
            ) : (
              <div className="text-center text-muted py-5">
                Application details are unavailable.
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecruiterApplicationDetailsModal;
