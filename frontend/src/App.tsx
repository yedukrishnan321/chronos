import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { useEffect, useState } from "react";
import api from "./api/axios";

import LoginPage from "./pages/LoginPage";
import SuccessPage from "./pages/SuccessPage";
import OverviewPage from "./pages/OverviewPage";
import TicketsPage from "./pages/TicketsPage";
import TimesheetPage from "./pages/TimesheetPage";
import AppLayout from "./components/layout/AppLayout";


function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  if (!token) {
    return <Navigate to="/login" replace />
  }

  return (<>{children}</>)

}

function Appshell() {
  const { token } = useAuth();

  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null)
  const [projects, setProjects] = useState<any[]>([])
  const [time,     setTime]     = useState<any>(null)
  const [tickets,  setTickets]  = useState<any>([])
  const [syncing, setSyncing] = useState<any>(false)

  const fetchAll = async () => {
     console.log("fetchAll running...") 
    try {
      const [u,s, p, t, tk] = await Promise.all([
        api.get("/users/me"),
        api.get("/overview/stats"),
        api.get("/overview/projects"),
        api.get("/overview/time"),
        api.get("/tickets")
        
      ])
      //console.log("user data:", u.data) 
      //console.log(p.data[0])
      setUser(u.data)
      setStats(s.data)
      setProjects(p.data)
      setTime(t.data)
      setTickets(tk.data)
    } catch (e) {
      console.log("FetchAll error", e)
    }
  }


  const handleSync = async ()=>{
    setSyncing(true)
    try{
      await api.post("/projects/sync")
      await fetchAll() 
    } catch(e) {
      console.error("sync  Error",e)
    } finally{
      setSyncing(false)
    }
  }

  useEffect(()=>{
    if(token) fetchAll()
  },[token])

  return(
    <Routes>
      <Route element={
        <PrivateRoute>
          <AppLayout user={user} projects={projects} onSync={handleSync} syncing={syncing} />
        </PrivateRoute>
      } >
        <Route path="/overview" element={<OverviewPage user={user} stats={stats} projects={projects} time={time} />} />
        <Route path="/tickets" element={<TicketsPage tickets={tickets} />} />
        <Route path="/timesheet" element={<TimesheetPage />} />
        <Route path="/*" element={<Navigate to="/overview" replace />} />
      </Route>
    </Routes>
  )

}



export default function App() {

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/success" element={<SuccessPage />} />
          <Route path="/*" element={<Appshell />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>

  )
}