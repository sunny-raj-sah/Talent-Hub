//  import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import {
//   NavLink,
//   useLocation,
//   useNavigate,
// } from "react-router-dom";

// import { logoutThunk } from "../../features/auth/authThunks";
// import { getDashboardPath } from "../../utils/auth.utils";

// function PublicNavbar() {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const location = useLocation();

//   const { user, isAuthenticated, isLoading } = useSelector(
//     (state) => state.auth
//   );

//   const [isMenuOpen, setIsMenuOpen] = useState(false);

//   const dashboardPath = getDashboardPath(user?.role);
//   const isRecruiter = user?.role === "RECRUITER";

//   const userName = user?.name?.trim() || "User";
//   const userInitial = userName.charAt(0).toUpperCase();

//   // Close the mobile menu after route changes.
//   useEffect(() => {
//     const frameId = requestAnimationFrame(() => {
//       setIsMenuOpen(false);
//     });

//     return () => {
//       cancelAnimationFrame(frameId);
//     };
//   }, [location.pathname]);

//   const handleLogout = async () => {
//     await dispatch(logoutThunk());
//     setIsMenuOpen(false);
//     navigate("/", { replace: true });
//   };

//   const getNavLinkClass = ({ isActive }) =>
//     `th-public-nav-link ${isActive ? "active" : ""}`;

//   return (
//     <nav className="th-public-navbar">
//       <div className="container-fluid">
//         <div className="th-public-navbar-inner">
//           {/* Brand */}
//           <NavLink
//             to="/"
//             end
//             className="th-public-brand"
//             onClick={() => setIsMenuOpen(false)}
//           >
//             <span className="th-public-brand-mark">T</span>

//             <span className="th-public-brand-name">
//               TalentHub<span>.</span>
//             </span>
//           </NavLink>

//           {/* Desktop navigation */}
//           <div className="th-public-nav-center">
//             <NavLink
//               to="/"
//               end
//               className={getNavLinkClass}
//             >
//               Home
//             </NavLink>

//             <NavLink
//               to="/jobs"
//               className={getNavLinkClass}
//             >
//               Explore Jobs
//             </NavLink>
//           </div>

//           {/* Desktop authentication actions */}
//           <div className="th-public-actions">
//             {isAuthenticated && user ? (
//               <>
//                 <div className="th-public-account">
//                   <div className="th-public-account-avatar">
//                     {userInitial}
//                   </div>

//                   <div className="th-public-account-details">
//                     <span className="th-public-account-name">
//                       {userName}
//                     </span>

//                     <span className="th-public-account-role">
//                       {isRecruiter ? "Recruiter" : "Applicant"}
//                     </span>
//                   </div>
//                 </div>

//                 <NavLink
//                   to={dashboardPath}
//                   className="th-public-dashboard-btn"
//                 >
//                   <i className="bi bi-grid-1x2" />
//                   Dashboard
//                 </NavLink>

//                 <button
//                   type="button"
//                   className="th-public-logout-btn"
//                   onClick={handleLogout}
//                   disabled={isLoading}
//                   title="Logout"
//                   aria-label="Logout"
//                 >
//                   <i className="bi bi-box-arrow-right" />
//                 </button>
//               </>
//             ) : (
//               <>
//                 <NavLink
//                   to="/login"
//                   className="th-public-login-btn"
//                 >
//                   Login
//                 </NavLink>

//                 <NavLink
//                   to="/register/applicant"
//                   className="th-public-start-btn"
//                 >
//                   Get Started
//                   <i className="bi bi-arrow-up-right" />
//                 </NavLink>
//               </>
//             )}
//           </div>

//           {/* Mobile menu toggle */}
//           <button
//             type="button"
//             className="th-public-menu-button"
//             onClick={() => setIsMenuOpen((previous) => !previous)}
//             aria-label={isMenuOpen ? "Close menu" : "Open menu"}
//             aria-expanded={isMenuOpen}
//           >
//             <i
//               className={`bi ${
//                 isMenuOpen ? "bi-x-lg" : "bi-list"
//               }`}
//             />
//           </button>
//         </div>

//         {/* Mobile navigation */}
//         <div
//           className={`th-public-mobile-menu ${
//             isMenuOpen ? "th-public-mobile-menu-open" : ""
//           }`}
//         >
//           <div className="th-public-mobile-nav">
//             <NavLink
//               to="/"
//               end
//               className={getNavLinkClass}
//               onClick={() => setIsMenuOpen(false)}
//             >
//               <i className="bi bi-house-door" />
//               Home
//             </NavLink>

//             <NavLink
//               to="/jobs"
//               className={getNavLinkClass}
//               onClick={() => setIsMenuOpen(false)}
//             >
//               <i className="bi bi-search" />
//               Explore Jobs
//             </NavLink>
//           </div>

//           <div className="th-public-mobile-actions">
//             {isAuthenticated && user ? (
//               <>
//                 <div className="th-public-mobile-account">
//                   <div className="th-public-account-avatar">
//                     {userInitial}
//                   </div>

//                   <div className="th-public-account-details">
//                     <span className="th-public-account-name">
//                       {userName}
//                     </span>

//                     <span className="th-public-account-role">
//                       {isRecruiter ? "Recruiter" : "Applicant"}
//                     </span>
//                   </div>
//                 </div>

//                 <NavLink
//                   to={dashboardPath}
//                   className="th-public-start-btn th-public-mobile-primary"
//                   onClick={() => setIsMenuOpen(false)}
//                 >
//                   <i className="bi bi-grid-1x2" />
//                   Dashboard
//                 </NavLink>

//                 <button
//                   type="button"
//                   className="th-public-mobile-logout"
//                   onClick={handleLogout}
//                   disabled={isLoading}
//                 >
//                   <i className="bi bi-box-arrow-right" />
//                   {isLoading ? "Logging out..." : "Logout"}
//                 </button>
//               </>
//             ) : (
//               <>
//                 <NavLink
//                   to="/login"
//                   className="th-public-mobile-login"
//                   onClick={() => setIsMenuOpen(false)}
//                 >
//                   Login
//                 </NavLink>

//                 <NavLink
//                   to="/register/applicant"
//                   className="th-public-start-btn th-public-mobile-primary"
//                   onClick={() => setIsMenuOpen(false)}
//                 >
//                   Get Started
//                   <i className="bi bi-arrow-right" />
//                 </NavLink>
//               </>
//             )}
//           </div>
//         </div>
//       </div>
//     </nav>
//   );
// }

// export default PublicNavbar;

// ==============================================================


import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { logoutThunk } from "../../features/auth/authThunks";
import { getDashboardPath } from "../../utils/auth.utils";
import NotificationBell from "../notifications/NotificationBell";

function PublicNavbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, isAuthenticated, isLoading } = useSelector(
    (state) => state.auth
  );

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const dashboardPath = getDashboardPath(user?.role);
  const isRecruiter = user?.role === "RECRUITER";

  const userName = user?.name?.trim() || "User";
  const userInitial = userName.charAt(0).toUpperCase();

  // Close the mobile menu after route changes.
  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setIsMenuOpen(false);
    });

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    await dispatch(logoutThunk());
    setIsMenuOpen(false);
    navigate("/", { replace: true });
  };

  const getNavLinkClass = ({ isActive }) =>
    `th-public-nav-link ${isActive ? "active" : ""}`;

  return (
    <nav className="th-public-navbar">
      <div className="container-fluid">
        <div className="th-public-navbar-inner">
          {/* Brand */}
          <NavLink
            to="/"
            end
            className="th-public-brand"
            onClick={() => setIsMenuOpen(false)}
          >
            <span className="th-public-brand-mark">T</span>

            <span className="th-public-brand-name">
              TalentHub<span>.</span>
            </span>
          </NavLink>

          {/* Desktop navigation */}
          <div className="th-public-nav-center">
            <NavLink
              to="/"
              end
              className={getNavLinkClass}
            >
              Home
            </NavLink>

            <NavLink
              to="/jobs"
              className={getNavLinkClass}
            >
              Explore Jobs
            </NavLink>
          </div>

          {/* Desktop authentication actions */}
          <div className="th-public-actions">
            {isAuthenticated && user ? (
              <>
                <div className="th-public-account">
                  <div className="th-public-account-avatar">
                    {userInitial}
                  </div>

                  <div className="th-public-account-details">
                    <span className="th-public-account-name">
                      {userName}
                    </span>

                    <span className="th-public-account-role">
                      {isRecruiter ? "Recruiter" : "Applicant"}
                    </span>
                  </div>
                </div>

                {/* Notification center */}
                <NotificationBell />

                <NavLink
                  to={dashboardPath}
                  className="th-public-dashboard-btn"
                >
                  <i className="bi bi-grid-1x2" />
                  Dashboard
                </NavLink>

                <button
                  type="button"
                  className="th-public-logout-btn"
                  onClick={handleLogout}
                  disabled={isLoading}
                  title="Logout"
                  aria-label="Logout"
                >
                  <i className="bi bi-box-arrow-right" />
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className="th-public-login-btn"
                >
                  Login
                </NavLink>

                <NavLink
                  to="/register/applicant"
                  className="th-public-start-btn"
                >
                  Get Started
                  <i className="bi bi-arrow-up-right" />
                </NavLink>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="th-public-menu-button"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
          >
            <i
              className={`bi ${
                isMenuOpen ? "bi-x-lg" : "bi-list"
              }`}
            />
          </button>
        </div>

        {/* Mobile navigation */}
        <div
          className={`th-public-mobile-menu ${
            isMenuOpen ? "th-public-mobile-menu-open" : ""
          }`}
        >
          <div className="th-public-mobile-nav">
            <NavLink
              to="/"
              end
              className={getNavLinkClass}
              onClick={() => setIsMenuOpen(false)}
            >
              <i className="bi bi-house-door" />
              Home
            </NavLink>

            <NavLink
              to="/jobs"
              className={getNavLinkClass}
              onClick={() => setIsMenuOpen(false)}
            >
              <i className="bi bi-search" />
              Explore Jobs
            </NavLink>
          </div>

          <div className="th-public-mobile-actions">
            {isAuthenticated && user ? (
              <>
                <div className="th-public-mobile-account">
                  <div className="th-public-account-avatar">
                    {userInitial}
                  </div>

                  <div className="th-public-account-details">
                    <span className="th-public-account-name">
                      {userName}
                    </span>

                    <span className="th-public-account-role">
                      {isRecruiter ? "Recruiter" : "Applicant"}
                    </span>
                  </div>
                </div>

                {/* Mobile notification center */}
                {isMenuOpen && <NotificationBell />}

                <NavLink
                  to={dashboardPath}
                  className="th-public-start-btn th-public-mobile-primary"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <i className="bi bi-grid-1x2" />
                  Dashboard
                </NavLink>

                <button
                  type="button"
                  className="th-public-mobile-logout"
                  onClick={handleLogout}
                  disabled={isLoading}
                >
                  <i className="bi bi-box-arrow-right" />
                  {isLoading ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className="th-public-mobile-login"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </NavLink>

                <NavLink
                  to="/register/applicant"
                  className="th-public-start-btn th-public-mobile-primary"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Get Started
                  <i className="bi bi-arrow-right" />
                </NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default PublicNavbar;
