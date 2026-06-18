import "./LoginPage.css"


export default function LoginPage(){
    const handleLogin = ()=>{
        window.location.href = "http://localhost:3000/auth/jira"
    }
    return(
        <div className="login-wrapper">
            <div className="login-card">
                 <img src="/chrono.png" /> 
                <div className="login-logo">CHRONOS</div>
                <h1  className="login-title">Sign in to Chronos</h1>
                <p className="login-subtitle">Connect your Jira account to view your projects and time logs</p>
                <button className="login-btn" onClick={handleLogin} >Continue With Jira</button>

            </div>
        </div>
    )
}