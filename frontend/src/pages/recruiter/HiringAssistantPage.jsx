 

import { useEffect, useRef,  useMemo,useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchRecruiterJobsThunk } from "../../features/recruiter/recruiterThunks";
import { askHiringAssistant } from "../../api/ai.api";

import AIChatInterface from "../../components/AI/AIChatInterface";

import {
  loadAIChat,
  saveSelectedAIJob,
  saveAIConversation,
  clearAIConversation,
} from "../../utils/aiChatStorage";

const CHAT_ROLE = "recruiter";

const suggestions = [
  "Summarize the applicants for this job.",
  "Compare applicants based on their relevant skills.",
  "What skills are most important for this position?",
  "Identify applicants whose experience matches the job requirements.",
];

const HiringAssistantPage = () => {
  const dispatch = useDispatch();

  const userId = useSelector((state) => state.auth.user?.id);

  const {
    jobsData,
    isJobsLoading,
    jobsError,
  } = useSelector((state) => state.recruiter);

  // const jobs = Array.isArray(jobsData?.jobs)
  //   ? jobsData.jobs
  //   : [];
 const jobs = useMemo(
  () => (Array.isArray(jobsData?.jobs) ? jobsData.jobs : []),
  [jobsData]
);

  const [selectedJobId, setSelectedJobId] = useState("");
  const [selectedJobSnapshot, setSelectedJobSnapshot] = useState(null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Job search and dropdown states.
  const [jobSearch, setJobSearch] = useState("");
  const [debouncedJobSearch, setDebouncedJobSearch] = useState("");
  const [isJobDropdownOpen, setIsJobDropdownOpen] = useState(false);

  const jobDropdownRef = useRef(null);

  // Restore the previously selected job and its conversation.
  useEffect(() => {
    if (!userId) return;

    const savedChat = loadAIChat(CHAT_ROLE, userId);
    const savedJobId = savedChat.selectedJobId || "";

    queueMicrotask(() => {
      setSelectedJobId(savedJobId);

      setMessages(
        savedJobId
          ? savedChat.conversations?.[savedJobId] || []
          : []
      );
    });
  }, [userId]);

  // Debounce the job search input.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedJobSearch(jobSearch.trim());
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [jobSearch]);

  // Fetch the recruiter's jobs when the page opens.
  useEffect(() => {
    if (!userId) return;

    dispatch(
      fetchRecruiterJobsThunk({
        page: 1,
        limit: 50,
        sort: "NEWEST",
      })
    );
  }, [dispatch, userId]);

  // Fetch filtered recruiter jobs after the search is debounced.
  useEffect(() => {
    if (!userId || !debouncedJobSearch) return;

    dispatch(
      fetchRecruiterJobsThunk({
        search: debouncedJobSearch,
        page: 1,
        limit: 50,
        sort: "NEWEST",
      })
    );
  }, [dispatch, debouncedJobSearch, userId]);

  // Keep the selected job details available when search results change.
  // useEffect(() => {
  //   if (!selectedJobId) return;

  //   const matchingJob = jobs.find(
  //     (job) => job._id === selectedJobId
  //   );

  //   if (matchingJob) {
  //     setSelectedJobSnapshot(matchingJob);
  //   }
  // }, [jobs, selectedJobId]);
useEffect(() => {
  if (!selectedJobId) return;

  const matchingJob = jobs.find(
    (job) => job._id === selectedJobId
  );

  if (!matchingJob) return;

  let isActive = true;

  queueMicrotask(() => {
    if (isActive) {
      setSelectedJobSnapshot(matchingJob);
    }
  });

  return () => {
    isActive = false;
  };
}, [jobs, selectedJobId]);
  // Persist the conversation for the selected job.
  useEffect(() => {
    if (!userId || !selectedJobId) return;

    saveAIConversation(
      CHAT_ROLE,
      userId,
      selectedJobId,
      messages
    );
  }, [messages, selectedJobId, userId]);

  // Close the job dropdown when clicking outside.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        jobDropdownRef.current &&
        !jobDropdownRef.current.contains(event.target)
      ) {
        setIsJobDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Select a job and restore its saved conversation.
  const handleJobChange = (jobId) => {
    const matchingJob = jobs.find(
      (job) => job._id === jobId
    );

    setSelectedJobId(jobId);
    setSelectedJobSnapshot(matchingJob || null);

    setInput("");
    setError(null);

    setIsJobDropdownOpen(false);
    setJobSearch("");
    setDebouncedJobSearch("");

    saveSelectedAIJob(CHAT_ROLE, userId, jobId);

    const savedChat = loadAIChat(CHAT_ROLE, userId);

    setMessages(
      jobId
        ? savedChat.conversations?.[jobId] || []
        : []
    );
  };

  // Clear the search and reload the recruiter's initial job list.
  const handleClearSearch = () => {
    setJobSearch("");
    setDebouncedJobSearch("");
    setIsJobDropdownOpen(true);

    if (!userId) return;

    dispatch(
      fetchRecruiterJobsThunk({
        page: 1,
        limit: 50,
        sort: "NEWEST",
      })
    );
  };

  // Open the selector to change the selected job.
  const handleOpenJobSelector = () => {
    if (isLoading) return;

    handleClearSearch();
  };

  // Clear only the selected job's conversation.
  const handleClearChat = () => {
    if (!selectedJobId || isLoading) return;

    clearAIConversation(
      CHAT_ROLE,
      userId,
      selectedJobId
    );

    setMessages([]);
    setInput("");
    setError(null);
  };

  // Send a question to the AI Hiring Assistant.
  const handleSend = async (question = input) => {
    const trimmedQuestion = question.trim();

    if (!selectedJobId || !trimmedQuestion || isLoading) {
      return;
    }

    const previousMessages = messages;

    const userMessage = {
      id: `${Date.now()}-user`,
      role: "user",
      content: trimmedQuestion,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setInput("");
    setError(null);
    setIsLoading(true);

    try {
      const history = previousMessages
        .slice(-10)
        .map(({ role, content }) => ({
          role,
          content,
        }));

      const response = await askHiringAssistant({
        jobId: selectedJobId,
        question: trimmedQuestion,
        history,
      });

      const assistantMessage = {
        id: `${Date.now()}-assistant`,
        role: "assistant",
        content: response.data.answer,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err) {
      setMessages(previousMessages);
      setInput(trimmedQuestion);

      setError(
        err.response?.data?.message ||
          "Unable to generate a response. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const selectedJob =
    jobs.find((job) => job._id === selectedJobId) ||
    selectedJobSnapshot;

  // Job selector rendered inside the reusable AI chat header.
  const jobSelector = (
    <div className="ai-chat-job-selector">
      <label
        htmlFor="hiringAssistantJob"
        className="interview-job-label"
      >
        <i
          className="bi bi-briefcase me-2"
          aria-hidden="true"
        />
        Select a job
      </label>

      <div
        className="interview-job-dropdown"
        ref={jobDropdownRef}
      >
        {/* Selected job trigger or search input */}
        {selectedJob && !isJobDropdownOpen ? (
          <div className="interview-selected-job-preview">
            <button
              type="button"
              className="interview-selected-job-trigger"
              onClick={handleOpenJobSelector}
              disabled={isLoading}
              aria-label={`Selected job: ${selectedJob.title}. Click to change job.`}
              title="Click to change job"
            >
              <strong className="interview-selected-job-trigger-title">
                {selectedJob.title}
              </strong>

              <i
                className="bi bi-chevron-down interview-selected-job-chevron"
                aria-hidden="true"
              />
            </button>

            {/* Job details appear on hover or keyboard focus */}
            <div className="interview-selected-job-tooltip">
              <div className="interview-selected-job-tooltip-heading">
                <span className="interview-selected-indicator" />
                Selected job
              </div>

              <h6 className="interview-selected-job-tooltip-title">
                {selectedJob.title}
              </h6>

              <div className="interview-selected-job-tooltip-meta">
                {selectedJob.location && (
                  <span>
                    <i
                      className="bi bi-geo-alt"
                      aria-hidden="true"
                    />
                    {selectedJob.location}
                  </span>
                )}

                {selectedJob.employmentType && (
                  <span>
                    <i
                      className="bi bi-briefcase"
                      aria-hidden="true"
                    />
                    {selectedJob.employmentType.replaceAll("_", " ")}
                  </span>
                )}

                {selectedJob.workMode && (
                  <span>
                    <i
                      className="bi bi-laptop"
                      aria-hidden="true"
                    />
                    {selectedJob.workMode}
                  </span>
                )}

                {selectedJob.status && (
                  <span>
                    <i
                      className="bi bi-circle-fill"
                      aria-hidden="true"
                    />
                    {selectedJob.status}
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="input-group interview-job-input-group">
            <span className="input-group-text">
              <i
                className="bi bi-search"
                aria-hidden="true"
              />
            </span>

            <input
              id="hiringAssistantJob"
              type="search"
              className="form-control"
              placeholder="Search jobs by title, skills, or location..."
              value={jobSearch}
              onFocus={() => setIsJobDropdownOpen(true)}
              onChange={(event) => {
                setJobSearch(event.target.value);
                setIsJobDropdownOpen(true);
              }}
              disabled={isLoading}
              aria-expanded={isJobDropdownOpen}
              aria-controls="hiring-assistant-job-results"
              autoComplete="off"
            />

            {jobSearch && (
              <button
                type="button"
                className="btn interview-job-clear-search"
                onClick={handleClearSearch}
                disabled={isLoading}
                title="Clear search"
                aria-label="Clear job search"
              >
                <i
                  className="bi bi-x-lg"
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        )}

        {/* Search results dropdown */}
        {isJobDropdownOpen && (
          <div
            id="hiring-assistant-job-results"
            className="interview-job-results"
          >
            {isJobsLoading ? (
              <div className="interview-job-feedback">
                <span className="spinner-border spinner-border-sm text-primary me-2" />
                Loading your jobs...
              </div>
            ) : jobsError ? (
              <div className="interview-job-feedback text-danger">
                {jobsError}
              </div>
            ) : jobs.length === 0 ? (
              <div className="interview-job-feedback">
                {debouncedJobSearch
                  ? "No matching jobs found."
                  : "You haven't posted any jobs yet."}
              </div>
            ) : (
              jobs.map((job) => (
                <button
                  key={job._id}
                  type="button"
                  className={`interview-job-option ${
                    selectedJobId === job._id
                      ? "is-selected"
                      : ""
                  }`}
                  onClick={() => handleJobChange(job._id)}
                  disabled={isLoading}
                >
                  <span className="interview-job-option-info">
                    <strong>{job.title}</strong>

                    <small>
                      <i
                        className="bi bi-geo-alt me-1"
                        aria-hidden="true"
                      />
                      {job.location || "Location not specified"}
                    </small>
                  </span>

                  <span className="d-flex align-items-center gap-2 flex-shrink-0">
                    {job.status && (
                      <span
                        className={`badge ${
                          job.status === "ACTIVE"
                            ? "bg-success"
                            : "bg-secondary"
                        }`}
                      >
                        {job.status}
                      </span>
                    )}

                    {selectedJobId === job._id && (
                      <i
                        className="bi bi-check-circle-fill"
                        aria-label="Selected"
                      />
                    )}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {!selectedJob && !selectedJobId && jobs.length === 0 && !isJobsLoading && (
        <div className="interview-no-job-selected">
          <i
            className="bi bi-info-circle"
            aria-hidden="true"
          />
          <span>
            Create a job posting to start using the AI Hiring Assistant.
          </span>
        </div>
      )}

      {selectedJobId && !selectedJob && (
        <div className="interview-no-job-selected">
          <i
            className="bi bi-info-circle"
            aria-hidden="true"
          />
          <span>
            Your selected job is not in the current results. Search for it to select it again.
          </span>
        </div>
      )}
    </div>
  );

  return (
    <main className="th-page interview-preparation-page">
      <div className="interview-chat-container">
        <AIChatInterface
          assistantName="AI Hiring Assistant"
          description="Your AI-powered partner for smarter hiring decisions"
          headerContent={jobSelector}
          messages={messages}
          input={input}
          onInputChange={setInput}
          onSend={() => handleSend()}
          onClear={handleClearChat}
          isLoading={isLoading}
          error={error}
          suggestions={suggestions}
          onSuggestionClick={handleSend}
          disabled={
            !selectedJobId ||
            isJobsLoading ||
            jobs.length === 0
          }
          disabledMessage="Select one of your jobs above to start chatting with the AI Hiring Assistant."
        />

        {/* AI Disclaimer */}
        <p className="text-secondary small mt-3 mb-0">
          <i
            className="bi bi-info-circle me-1"
            aria-hidden="true"
          />
          AI responses are based on available job and applicant
          information. Always review candidate information and
          make your own hiring decisions.
        </p>
      </div>
    </main>
  );
};

export default HiringAssistantPage;