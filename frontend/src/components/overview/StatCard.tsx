import "./StatCard.css"
interface StatsCardsProps {
    label: string 
    count: number
}

export default function StatCard({label, count}:StatsCardsProps){
    return(
        <div className="stat-card">
            <span className="stat-card-label">{label}</span>
            <span className="stat-card-count">{count}</span>
        </div>
    )
}