 

import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchJobsThunk } from "../../features/jobs/jobsThunks";
import { askInterviewPreparation } from "../../api/ai.api";

import AIChatInterface from "../../components/AI/AIChatInterface";

import {
  loadAIChat,
  saveSelectedAIJob,
  saveAIConversation,
  clearAIConversation,
} from "../../utils/aiChatStorage";

import "../../styles/interview-preparation.css";

const suggestions = [
  "Generate technical interview questions for this job.",
  "What skills should I focus on before the interview?",
  "Give me common HR interview questions with sample answers.",
  "Identify gaps between my profile and the job requirements.",
];

const CHAT_ROLE = "applicant";

const InterviewPreparationPage = () => {
  const dispatch = useDispatch();

  const userId = useSelector((state) => state.auth.user?.id);

  const {
    searchResults,
    isSearchLoading,
    searchError,
  } = useSelector((state) => state.jobs);

  const jobs = Array.isArray(searchResults) ? searchResults : [];

  const [selectedJobId, setSelectedJobId] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [jobSearch, setJobSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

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

  // Fetch active jobs when the page opens.
  useEffect(() => {
    if (!userId) return;

    dispatch(
      fetchJobsThunk({
        page: 1,
        limit: 50,
        sort: "NEWEST",
      })
    );
  }, [dispatch, userId]);

  // Fetch filtered jobs after the debounced search value changes.
  useEffect(() => {
    if (!userId || !debouncedJobSearch) return;

    dispatch(
      fetchJobsThunk({
        search: debouncedJobSearch,
        page: 1,
        limit: 50,
        sort: "NEWEST",
      })
    );
  }, [dispatch, debouncedJobSearch, userId]);

  // Automatically persist the current conversation.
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
    setSelectedJobId(jobId);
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

  // Clear the search and reload the initial job list.
  const handleClearSearch = () => {
    setJobSearch("");
    setDebouncedJobSearch("");
    setIsJobDropdownOpen(true);

    if (!userId) return;

    dispatch(
      fetchJobsThunk({
        page: 1,
        limit: 50,
        sort: "NEWEST",
      })
    );
  };

  // Open the selector to change the currently selected job.
  const handleOpenJobSelector = () => {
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

  // Send a question to the AI assistant.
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

      const response = await askInterviewPreparation({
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

  const selectedJob = jobs.find(
    (job) => job._id === selectedJobId
  );

  // Job selector rendered inside the reusable AI chat header.
  const jobSelector = (
    <div className="ai-chat-job-selector">
      <label
        htmlFor="interviewJobSearch"
        className="interview-job-label"
      >
        <i className="bi bi-briefcase me-2" aria-hidden="true" />
        Select a job
      </label>

      <div
        className="interview-job-dropdown"
        ref={jobDropdownRef}
      >
        {/* Compact selected-job display */}
        {!isJobDropdownOpen && selectedJobId ? (
          <div className="interview-selected-job-preview">
            <button
              type="button"
              className="interview-selected-job-trigger"
              onClick={handleOpenJobSelector}
              aria-label={`Selected job: ${selectedJob?.title || "Job selected"}. Click to change job.`}
              aria-expanded={false}
            >
              <i
                className="bi bi-briefcase-fill"
                aria-hidden="true"
              />

              <span className="interview-selected-job-trigger-title">
                {selectedJob?.title || "Selected job"}
              </span>

              <i
                className="bi bi-chevron-down interview-selected-job-chevron"
                aria-hidden="true"
              />
            </button>

            {/* Floating job details preview */}
            {selectedJob && (
              <div
                className="interview-selected-job-tooltip"
                role="tooltip"
              >
                <div className="interview-selected-job-tooltip-heading">
                  <span className="interview-selected-indicator" />
                  <span>Selected job</span>
                </div>

                <strong className="interview-selected-job-tooltip-title">
                  {selectedJob.title}
                </strong>

                <div className="interview-selected-job-tooltip-meta">
                  {selectedJob.location && (
                    <span>
                      <i className="bi bi-geo-alt" aria-hidden="true" />
                      {selectedJob.location}
                    </span>
                  )}

                  {selectedJob.employmentType && (
                    <span>
                      <i className="bi bi-briefcase" aria-hidden="true" />
                      {selectedJob.employmentType.replaceAll("_", " ")}
                    </span>
                  )}

                  {selectedJob.workMode && (
                    <span>
                      <i className="bi bi-laptop" aria-hidden="true" />
                      {selectedJob.workMode}
                    </span>
                  )}
                </div>

                {selectedJob.company?.name && (
                  <div className="interview-selected-job-tooltip-company">
                    <i className="bi bi-building" aria-hidden="true" />
                    {selectedJob.company.name}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Search input shown before selection or when changing jobs */
          <div className="input-group interview-job-input-group">
            <span className="input-group-text">
              <i className="bi bi-search" aria-hidden="true" />
            </span>

            <input
              id="interviewJobSearch"
              type="search"
              className="form-control"
              placeholder="Search jobs..."
              value={jobSearch}
              onFocus={() => setIsJobDropdownOpen(true)}
              onChange={(event) => {
                setJobSearch(event.target.value);
                setIsJobDropdownOpen(true);
              }}
              aria-expanded={isJobDropdownOpen}
              aria-controls="interview-job-results"
              autoComplete="off"
            />

            {jobSearch && (
              <button
                type="button"
                className="btn interview-job-clear-search"
                onClick={handleClearSearch}
                title="Clear search"
                aria-label="Clear job search"
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* Job search results */}
        {isJobDropdownOpen && (
          <div
            id="interview-job-results"
            className="interview-job-results"
          >
            {isSearchLoading ? (
              <div className="interview-job-feedback">
                <span className="spinner-border spinner-border-sm text-primary me-2" />
                Searching jobs...
              </div>
            ) : searchError ? (
              <div className="interview-job-feedback text-danger">
                {searchError}
              </div>
            ) : jobs.length === 0 ? (
              <div className="interview-job-feedback">
                No matching active jobs found.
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
                >
                  <span className="interview-job-option-info">
                    <strong>{job.title}</strong>
                    <small>
                      <i className="bi bi-geo-alt me-1" aria-hidden="true" />
                      {job.location}
                    </small>
                  </span>

                  {selectedJobId === job._id && (
                    <i
                      className="bi bi-check-circle-fill"
                      aria-label="Selected"
                    />
                  )}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <main className="container-fluid interview-preparation-page py-3 py-lg-4">
      {/* Reusable AI Chat */}
      <div className="interview-chat-container">
        <AIChatInterface
          assistantName="AI Interview Assistant"
          description="Your personalized interview preparation partner"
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
          disabled={!selectedJobId}
          disabledMessage="Choose an active job above to start personalized interview preparation."
        />
      </div>
    </main>
  );
};

export default InterviewPreparationPage;