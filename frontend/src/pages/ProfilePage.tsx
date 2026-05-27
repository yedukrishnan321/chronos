// ProfilePage.tsx

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./ProfilePage.css";

interface ProfilePageProps {
  user: any;
  projects: any[];
}

const ProfilePage = ({
  user,
  projects,
}: ProfilePageProps) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="profile-page">

      <div className="profile-container">

        {/* Header */}
        <div className="profile-card">

          <div className="profile-header">

            {/* Avatar */}
            <div className="profile-avatar">
              {user?.username?.[0]?.toUpperCase() ?? "U"}
            </div>

            {/* User Info */}
            <div className="profile-user-info">
              <h2>{user?.username ?? "User"}</h2>
              <p>{user?.email ?? ""}</p>
            </div>

            {/* Logout */}
            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>

          {/* Details */}
          <div className="profile-details">

            <div className="detail-row">
              <span className="detail-label">
                Username
              </span>

              <span className="detail-value">
                {user?.username ?? "User"}
              </span>
            </div>

            <div className="detail-row">
              <span className="detail-label">
                Email
              </span>

              <span className="detail-value">
                {user?.email ?? ""}
              </span>
            </div>

          </div>

        </div>

        {/* Projects */}
        <div className="projects-card">

          <div className="projects-header">
            <h3>Projects</h3>
          </div>

          {projects.length === 0 ? (
            <p className="empty-projects">
              No projects yet
            </p>
          ) : (
            <div className="projects-list">

              {projects.map((p) => (
                <div
                  key={p.id}
                  className="project-item"
                >
                  <span className="project-key">
                    {p.jiraProjectKey}
                  </span>

                  <span className="project-name">
                    {p.projectName}
                  </span>
                </div>
              ))}

            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default ProfilePage;