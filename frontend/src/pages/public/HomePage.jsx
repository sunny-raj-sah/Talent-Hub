 
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import FeaturedJobs from "../../components/jobs/FeaturedJobs";
import RecentJobs from "../../components/jobs/RecentJobs";

import "../../styles/HomePage.css";

const highlights = [
  {
    icon: "bi-search",
    title: "Discover",
    text: "Relevant job opportunities",
  },
  {
    icon: "bi-people",
    title: "Connect",
    text: "With growing companies",
  },
  {
    icon: "bi-graph-up-arrow",
    title: "Grow",
    text: "Build your career with confidence",
  },
];

function HomePage() {
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();

    const searchParams = new URLSearchParams();

    if (keyword.trim()) {
      searchParams.set("search", keyword.trim());
    }

    if (location.trim()) {
      searchParams.set("location", location.trim());
    }

    const query = searchParams.toString();

    navigate(query ? `/jobs?${query}` : "/jobs");
  };

  return (
    <>
      {/* Hero section */}
      <section className="home-hero">
        <div className="container-fluid">
          <div className="row justify-content-center text-center">
            <div className="col-12 col-lg-10 col-xl-9">
              <span className="badge rounded-pill bg-primary-subtle text-primary home-hero-badge">
                <i className="bi bi-stars me-2" />
                Your next opportunity starts here
              </span>

              <h1 className="home-hero-title">
                Find the job that
                <span className="text-primary"> moves you forward.</span>
              </h1>

              <p className="home-hero-lead">
                Discover opportunities that match your skills, grow your
                career, and connect with companies looking for talent like you.
              </p>

              {/* Search form */}
              <form
                onSubmit={handleSearch}
                className="home-search"
                role="search"
              >
                <div className="home-search-row">
                  <label className="home-search-field">
                    <i className="bi bi-search home-search-icon" />

                    <input
                      type="search"
                      className="form-control home-search-input"
                      placeholder="Job title, skill or keyword"
                      value={keyword}
                      onChange={(event) => setKeyword(event.target.value)}
                      aria-label="Job title, skill or keyword"
                      autoComplete="off"
                      enterKeyHint="search"
                    />
                  </label>

                  <span className="home-search-divider" aria-hidden="true" />

                  <label className="home-search-field">
                    <i className="bi bi-geo-alt home-search-icon" />

                    <input
                      type="text"
                      className="form-control home-search-input"
                      placeholder="City or location"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      aria-label="Job location"
                      autoComplete="address-level2"
                      enterKeyHint="search"
                    />
                  </label>

                  <button
                    type="submit"
                    className="btn btn-primary home-search-submit"
                  >
                    Search Jobs
                    <i className="bi bi-arrow-right ms-2" />
                  </button>
                </div>
              </form>

              <p className="home-search-hint">
                <i className="bi bi-lightbulb me-1" />
                Explore opportunities across different roles and industries.
              </p>
            </div>
          </div>

          {/* Platform highlights */}
          <div className="row justify-content-center g-3 g-md-4 home-highlights">
            {highlights.map((item) => (
              <div className="col-12 col-md-4" key={item.title}>
                <div className="home-highlight">
                  <span className="home-highlight-icon" aria-hidden="true">
                    <i className={`bi ${item.icon}`} />
                  </span>

                  <div>
                    <h3 className="home-highlight-title">{item.title}</h3>
                    <p className="home-highlight-text">{item.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured opportunities */}
      <FeaturedJobs />

      {/* Latest opportunities */}
      <RecentJobs />
    </>
  );
}

export default HomePage;