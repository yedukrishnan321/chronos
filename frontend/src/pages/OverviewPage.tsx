import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import "./OverviewPage.css"

interface OverviewPageProps {
    user: any
    stats: any
    projects: any[]
    time: any
}

function greeting(): string {
    const h = new Date().getHours()
    if (h < 12) return "Good morning"
    if (h < 17) return "Good afternoon"
    return "Good evening"
}

export default function OverviewPage({ user, stats, projects, time }: OverviewPageProps) {
    if (!stats) {
        return <div className="overview-loading">Loading overview...</div>
    }
    const { token, logout } = useAuth()
    return (
        <div><h2>OverviewPage</h2>
            <p>you are loggged in </p>
            <p>{token}</p>
            <div>
                <Link to='/tickets' > Go to tickets</Link>
                <Link to='/timesheet' > Go to timesheet</Link>
                <button onClick={logout} >logout</button>
            </div>
        </div>
    )
}