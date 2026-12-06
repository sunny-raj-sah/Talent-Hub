//  -----------------------------------------------------------
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

import {
  fetchJobsThunk,
  fetchJobSearchSuggestionsThunk,
} from "../../features/jobs/jobsThunks";

import JobCard from "../../components/jobs/JobCard";
import JobFilters from "../../components/jobs/JobFilters";
import JobSearch from "../../components/jobs/JobSearch";

import "../../styles/JobsPage.css";

// Convert URL parameters into an object while preserving
// all repeated locations parameters.
const getJobQueryParams = (queryString) => {
  const urlParams = new URLSearchParams(queryString);
  const params = {};

  urlParams.forEach((value, key) => {
    if (key !== "locations") {
      params[key] = value;
    }
  });

  const locations = urlParams.getAll("locations");

  if (locations.length > 0) {
    params.locations = locations;
  } else {
    // Backward compatibility with the previous single location URL.
    const legacyLocation = urlParams.get("location");

    if (legacyLocation) {
      params.location = legacyLocation;
    }
  }

  return params;
};

function JobsPageContent() {
  const dispatch = useDispatch();
  const resultsHeadingRef = useRef(null);
  const focusResultsAfterFetchRef = useRef(false);

  const [searchParams, setSearchParams] = useSearchParams();

  const {
    searchResults,
    pagination,
    isSearchLoading,
    searchError,
    searchSuggestions,
    isSuggestionsLoading,
  } = useSelector((state) => state.jobs);

  // Search inputs initialize from URL parameters.
  const [keyword, setKeyword] = useState(
    searchParams.get("search") || ""
  );

  const [selectedLocations, setSelectedLocations] = useState(() => {
    const locations = searchParams.getAll("locations");

    if (locations.length > 0) {
      return locations;
    }

    // Support old URLs containing a single location parameter.
    const legacyLocation = searchParams.get("location");

    return legacyLocation ? [legacyLocation] : [];
  });

  // Synchronize search inputs when URL parameters change.
  useEffect(() => {
    let isActive = true;

    queueMicrotask(() => {
      if (!isActive) return;

      setKeyword(searchParams.get("search") || "");

      const locations = searchParams.getAll("locations");
      const legacyLocation = searchParams.get("location");

      setSelectedLocations(
        locations.length > 0
          ? locations
          : legacyLocation
            ? [legacyLocation]
            : []
      );
    });

    return () => {
      isActive = false;
    };
  }, [searchParams]);

  // Derive filters directly from URL parameters.
  const filters = {
    employmentType: searchParams.get("employmentType") || "",
    workMode: searchParams.get("workMode") || "",
    minSalary: searchParams.get("minSalary") || "",
    maxSalary: searchParams.get("maxSalary") || "",
    minExperience: searchParams.get("minExperience") || "",
    maxExperience: searchParams.get("maxExperience") || "",
  };

  const queryString = searchParams.toString();

  // Stable callback for the debounced suggestions component.
  const handleFetchSuggestions = useCallback(
    (query) => {
      if (query.trim().length >= 2) {
        dispatch(fetchJobSearchSuggestionsThunk(query.trim()));
      }
    },
    [dispatch]
  );

  // Focus results after filter changes and fetching completes.
  useEffect(() => {
    if (
      focusResultsAfterFetchRef.current &&
      !isSearchLoading
    ) {
      const heading = resultsHeadingRef.current;

      if (heading) {
        heading.focus({ preventScroll: true });

        heading.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }

      focusResultsAfterFetchRef.current = false;
    }
  }, [isSearchLoading, searchResults, searchError]);

  // Fetch jobs whenever URL query parameters change.
  useEffect(() => {
    const params = getJobQueryParams(queryString);

    dispatch(fetchJobsThunk(params));
  }, [dispatch, queryString]);

  // Search jobs while preserving active filters.
  const handleSearch = ({ search, locations }) => {
    const params = new URLSearchParams(searchParams);

    if (search) {
      params.set("search", search);
    } else {
      params.delete("search");
    }

    // Remove the old single-location parameter.
    params.delete("location");

    // Replace existing locations with the selected locations.
    params.delete("locations");

    locations.forEach((location) => {
      params.append("locations", location);
    });

    params.delete("page");

    focusResultsAfterFetchRef.current = true;
    setSearchParams(params);
  };

  // Clear keyword and locations while preserving active filters.
  const handleClearSearch = () => {
    const params = new URLSearchParams(searchParams);

    params.delete("search");
    params.delete("location");
    params.delete("locations");
    params.delete("page");

    focusResultsAfterFetchRef.current = true;
    setSearchParams(params);
  };

  // Retry the current search.
  const handleRetry = () => {
    const params = getJobQueryParams(queryString);

    dispatch(fetchJobsThunk(params));
  };

  // Apply salary and experience range filters.
  const handleApplyFilters = (rangeFilters) => {
    const params = new URLSearchParams(searchParams);

    Object.entries(rangeFilters).forEach(([name, value]) => {
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
    });

    params.delete("page");

    setSearchParams(params);
  };

  // Update an individual filter.
  const handleFilterChange = (name, value) => {
    const params = new URLSearchParams(searchParams);

    if (value) {
      params.set(name, value);
    } else {
      params.delete(name);
    }

    params.delete("page");

    focusResultsAfterFetchRef.current = true;
    setSearchParams(params);
  };

  // Clear filters while preserving keyword and selected locations.
  const handleClearFilters = () => {
    const params = new URLSearchParams(searchParams);

    [
      "employmentType",
      "workMode",
      "minSalary",
      "maxSalary",
      "minExperience",
      "maxExperience",
      "page",
    ].forEach((name) => params.delete(name));

    setSearchParams(params);
  };

  // Update sorting.
  const handleSortChange = (event) => {
    const params = new URLSearchParams(searchParams);

    params.set("sort", event.target.value);
    params.delete("page");

    setSearchParams(params);
  };

  // Update pagination.
  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);

    params.set("page", String(page));

    setSearchParams(params);
  };

  return (
    <div className="container-fluid jobs-page">
      {/* Page heading */}
      <div className="jobs-page-header">
        <span className="text-primary text-uppercase fw-semibold small">
          Find your next opportunity
        </span>

        <h1 className="fw-bold jobs-page-title">
          Explore Jobs
        </h1>

        <p className="text-secondary mb-0">
          Discover opportunities that match your skills and career goals.
        </p>
      </div>

      {/* Search section */}
      <JobSearch
        keyword={keyword}
        setKeyword={setKeyword}
        selectedLocations={selectedLocations}
        setSelectedLocations={setSelectedLocations}
        suggestions={searchSuggestions}
        isSuggestionsLoading={isSuggestionsLoading}
        onFetchSuggestions={handleFetchSuggestions}
        onSearch={handleSearch}
        onClear={handleClearSearch}
      />

      {/* Filters and job results */}
      {/* <div className="row g-3 g-lg-4 jobs-layout-row"> */}
        {/* Filters sidebar
            The card itself is sticky (see jobfilter.css), so no extra
            sticky wrapper is needed here. */}
      
      

      {/* Filters and job results */}
      {/* <div className="row g-0 g-md-4 jobs-main-layout">
        {/* Filter sidebar */}
        {/* <aside className="col-12 col-md-4 col-lg-3 jobs-filter-sidebar"> */}
          {/* <JobFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onClear={handleClearFilters}
          /> */}
        {/* </aside> */}

        {/* Job results */}
        {/* <section className="col-12 col-md-8 col-lg-9 jobs-results-section"> */}
          {/* Results heading */}
         
          
{/* Results heading + sorting */}
{/* <div className="jobs-results-header">
  <div className="jobs-results-heading-content">
    <h2
      ref={resultsHeadingRef}
      tabIndex={-1}
      className="jobs-results-title"
    >
      Available Opportunities
    </h2>

    <p
      className="jobs-results-count text-secondary"
      aria-live="polite"
    >
      {isSearchLoading
        ? "Finding matching opportunities..."
        : `${searchResults.length} jobs displayed`}
    </p>
  </div> */}

  {/* <div className="jobs-sort">
    <select
      id="jobSort"
      aria-label="Sort jobs"
      className="form-select form-select-sm jobs-sort-select"
      value={searchParams.get("sort") || "NEWEST"}
      onChange={handleSortChange}
    >
      <option value="NEWEST">Newest first</option>
      <option value="OLDEST">Oldest first</option>
      <option value="SALARY_HIGH">Highest salary</option>
      <option value="SALARY_LOW">Lowest salary</option>
    </select>
  </div>
</div> */} 
<div className="row g-0 jobs-main-layout">
  {/* Floating filters */}
  <JobFilters
    filters={filters}
    onFilterChange={handleFilterChange}
    onApplyFilters={handleApplyFilters}
    onClear={handleClearFilters}
  />

  {/* Job results */}
  <section className="col-12 jobs-results-section">
    {/* Results heading + sorting */}
    <div className="jobs-results-header">
      <div className="jobs-results-heading-content">
        <h2
          ref={resultsHeadingRef}
          tabIndex={-1}
          className="jobs-results-title"
        >
          Available Opportunities
        </h2>

        <p
          className="jobs-results-count text-secondary"
          aria-live="polite"
        >
          {isSearchLoading
            ? "Finding matching opportunities..."
            : `${searchResults.length} jobs displayed`}
        </p>
      </div>

      <div className="jobs-sort">
        <label htmlFor="jobSort" className="visually-hidden">
          Sort jobs
        </label>

        <select
          id="jobSort"
          aria-label="Sort jobs"
          className="form-select form-select-sm jobs-sort-select"
          value={searchParams.get("sort") || "NEWEST"}
          onChange={handleSortChange}
        >
          <option value="NEWEST">Newest first</option>
          <option value="OLDEST">Oldest first</option>
          <option value="SALARY_HIGH">Highest salary</option>
          <option value="SALARY_LOW">Lowest salary</option>
        </select>
      </div>
    </div>

    {/* Keep your existing loading, error, empty state,
        job cards and pagination JSX here unchanged. */}

          {/* Loading state */}
          {isSearchLoading && (
            <div className="row g-3 jobs-cards-row">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="col-12 col-md-6 col-xl-4" key={index}>
                  <div className="card border rounded-4 h-100">
                    <div className="card-body jobs-skeleton-body placeholder-glow">
                      <span className="placeholder col-4 mb-3" />
                      <span className="placeholder col-9 mb-3" />
                      <span className="placeholder col-6 mb-4" />
                      <span className="placeholder col-10 mb-2" />
                      <span className="placeholder col-7" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error state */}
          {!isSearchLoading && searchError && (
            <div className="jobs-state-card" role="alert">
              <i className="bi bi-exclamation-circle text-danger jobs-state-icon" />

              <h3 className="h5 fw-bold mt-3">
                Unable to load jobs
              </h3>

              <p className="text-secondary">
                {searchError}
              </p>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRetry}
              >
                <i className="bi bi-arrow-clockwise me-2" />
                Try Again
              </button>
            </div>
          )}

          {/* Empty state */}
          {!isSearchLoading &&
            !searchError &&
            searchResults.length === 0 && (
              <div className="jobs-state-card">
                <i className="bi bi-search text-secondary jobs-state-icon" />

                <h3 className="h5 fw-bold mt-3">
                  No jobs found
                </h3>

                <p className="text-secondary mb-0">
                  Try changing your search keywords, location, or filters.
                </p>
              </div>
            )}

          {/* Job cards */}
          {!isSearchLoading &&
            !searchError &&
            searchResults.length > 0 && (
              <>
                <div className="row g-3 g-xl-4 jobs-cards-row">
                  {searchResults.map((job) => (
                    <div className="col-12 col-md-6 col-xl-4" key={job._id}>
                      <JobCard job={job} />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="jobs-pagination-bar">
                    <p className="text-secondary small mb-0 text-center text-sm-start">
                      Showing page{" "}
                      <strong>{pagination.currentPage}</strong>{" "}
                      of{" "}
                      <strong>{pagination.totalPages}</strong>
                      {" "}({pagination.totalJobs} jobs)
                    </p>

                    <nav aria-label="Job listings pagination">
                      <ul className="pagination jobs-pagination mb-0">
                        <li
                          className={`page-item ${
                            !pagination.hasPreviousPage ? "disabled" : ""
                          }`}
                        >
                          <button
                            type="button"
                            className="page-link"
                            disabled={
                              !pagination.hasPreviousPage || isSearchLoading
                            }
                            onClick={() =>
                              handlePageChange(pagination.currentPage - 1)
                            }
                          >
                            <i className="bi bi-chevron-left me-1" />
                            Previous
                          </button>
                        </li>

                        <li className="page-item active">
                          <span className="page-link">
                            {pagination.currentPage}
                          </span>
                        </li>

                        <li
                          className={`page-item ${
                            !pagination.hasNextPage ? "disabled" : ""
                          }`}
                        >
                          <button
                            type="button"
                            className="page-link"
                            disabled={
                              !pagination.hasNextPage || isSearchLoading
                            }
                            onClick={() =>
                              handlePageChange(pagination.currentPage + 1)
                            }
                          >
                            Next
                            <i className="bi bi-chevron-right ms-1" />
                          </button>
                        </li>
                      </ul>
                    </nav>
                  </div>
                )}
              </>
            )}
        </section>
      </div>


    </div>
  );
}

function JobsPage() {
  return <JobsPageContent />;
}

export default JobsPage;