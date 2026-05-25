import React, { useEffect, useState } from "react";
// @ts-ignore: react-router-dom package not available in this environment
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import api from "./api/axios";

import LoginPage    from "./pages/LoginPage";
import SuccessPage  from "./pages/SuccessPage";
import OverviewPage from "./pages/OverviewPage";
import TicketsPage  from "./pages/TicketsPage";
import TimesheetPage from "./pages/TimesheetPage";
import SettingsPage  from "./pages/SettingsPage";
import AppLayout    from "./components/layout/AppLayout";

// ── Protected wrapper — redirects to /login if no token ──
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

// ── Main app shell — fetches all data once, passes to pages ──
function AppShell() {
  const { token } = useAuth();
  const location  = useLocation();

  const [user,     setUser]     = useState<any>(null);
  const [stats,    setStats]    = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [time,     setTime]     = useState<any>(null);
  const [tickets,  setTickets]  = useState<any[]>([]);
  const [syncing,  setSyncing]  = useState(false);

  // page title from route
  const pageTitle: Record<string, string> = {
    "/overview":  "Overview",
    "/tickets":   "Tickets",
    "/timesheet": "Timesheet",
    "/settings":  "Settings",
  };
  const title = pageTitle[location.pathname] ?? "Overview";

  // fetch all data from DB (no Jira call)
  const fetchAll = async () => {
    try {
      const [u, s, p, t, tk] = await Promise.all([
        api.get("/users/me"),
        api.get("/overview/stats"),
        api.get("/overview/projects"),
        api.get("/overview/time"),
        api.get("/tickets"),
      ]);
      setUser(u.data);
      setStats(s.data);
      setProjects(p.data);
      setTime(t.data);
      setTickets(tk.data);
    } catch (e) {
      console.error("fetchAll error", e);
    }
  };

  // sync button — calls Jira then refreshes data
  const handleSync = async () => {
    setSyncing(true);
    try {
      await api.post("/projects/sync");
      await fetchAll();
    } catch (e) {
      console.error("sync error", e);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (token) fetchAll();
  }, [token]);

  return (
    <Routes>
      <Route
        element={
          <PrivateRoute>
            <AppLayout
              user={user}
              projects={projects}
              pageTitle={title}
              onSync={handleSync}
              syncing={syncing}
            />
          </PrivateRoute>
        }
      >
        <Route path="/overview"  element={<OverviewPage user={user} stats={stats} projects={projects} time={time} />} />
        <Route path="/tickets"   element={<TicketsPage  tickets={tickets} />} />
        <Route path="/timesheet" element={<TimesheetPage />} />
        <Route path="/settings"  element={<SettingsPage  />} />
      </Route>
    </Routes>
  );
}

// ── Root ──
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/auth/success" element={<SuccessPage />} />
          <Route path="/*"            element={<AppShell />} />
          <Route path="/"             element={<Navigate to="/overview" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
