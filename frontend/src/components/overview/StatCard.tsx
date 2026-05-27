import "./StatCard.css"
interface StatsCardsProps {
    label: string 
    count: number |string
    subText?: string
}

export default function StatCard({label, count,subText}:StatsCardsProps){
    return(
        <div className="stat-card">
            <span className="stat-card-label">{label}</span>
            <span className="stat-card-count">{count}</span>
            <span className="stat-card-sub">{subText}</span>
        </div>
    )
}