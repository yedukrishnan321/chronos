// function LoginPage(){
//     const handleLogin= ()=>{
//         window.location.href = 'http://localhost:3000/auth/jira';
//     }
//     return(
//         <div>
//             <h2>Chronos</h2>
//             <button onClick={handleLogin}>Login With Jira</button>
//         </div>
//     )
// }

// export default LoginPage;



import styles from "./LoginPage.module.css";

export default function LoginPage() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⬡</span>
          <span className={styles.logoText}>Chronos</span>
        </div>
        <h1 className={styles.title}>Sign in to Chronos</h1>
        <p className={styles.sub}>
          Connect your Jira account to track time and projects
        </p>
        <button
          className={styles.btn}
          onClick={() => (window.location.href = "http://localhost:3000/auth/jira")}
        >
          <img
            src="https://cdn.worldvectorlogo.com/logos/jira-1.svg"
            alt="Jira"
            width={20}
            height={20}
          />
          Continue with Jira
        </button>
        <p className={styles.hint}>
          You'll be redirected to Atlassian to authorize access
        </p>
      </div>
    </div>
  );
}
