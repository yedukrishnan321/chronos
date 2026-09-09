import { useEffect, useState } from "react"
import "./Clock.css"

export default function Clock() {
    const [now, setNow] = useState(new Date())

    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000)
        return () => clearInterval(id)
    }, [])

    const h  = String(now.getHours()).padStart(2, "0")
    const m  = String(now.getMinutes()).padStart(2, "0")
    const s  = now.getSeconds()

    const cx = 45, cy = 45, r = 34
    const circumference = 2 * Math.PI * r
    const progress   = s / 60
    const dashOffset = circumference * (1 - progress)

    // white dot tracks the arc tip
    const angleRad = (progress * 360 - 90) * (Math.PI / 180)
    const dotX = cx + r * Math.cos(angleRad)
    const dotY = cy + r * Math.sin(angleRad)

    const dayName = now.toLocaleDateString([], { weekday: "long" })
    const dateStr = now.toLocaleDateString([], { month: "long", day: "numeric" })

    return (
        <div className="clk-widget">
            <div className="clk-date-panel">
                <span className="clk-day">{dayName}</span>
                <span className="clk-date">{dateStr}</span>
            </div>

            <div className="clk-ring-panel">
                <svg width="90" height="90" viewBox="0 0 90 90">
                    {/* Outer decorative dashed ring */}
                    <circle
                        cx={cx} cy={cy} r={r + 6}
                        fill="none"
                        stroke="rgba(0,212,255,0.15)"
                        strokeWidth="1"
                        strokeDasharray="2 5"
                    />
                    {/* Track */}
                    <circle
                        cx={cx} cy={cy} r={r}
                        fill="none"
                        stroke="rgba(0,212,255,0.12)"
                        strokeWidth="3.5"
                    />
                    {/* Seconds progress arc */}
                    <circle
                        cx={cx} cy={cy} r={r}
                        fill="none"
                        stroke="#00d4ff"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        transform={`rotate(-90 ${cx} ${cy})`}
                        style={{ filter: "drop-shadow(0 0 4px #00d4ff)" }}
                    />
                    {/* Dot at arc tip */}
                    {s > 0 && (
                        <circle
                            cx={dotX} cy={dotY} r={3}
                            fill="white"
                            style={{ filter: "drop-shadow(0 0 3px #00d4ff)" }}
                        />
                    )}
                </svg>

                <div className="clk-time-overlay">
                    <span className="clk-hm">{h}:{m}</span>
                    <span className="clk-sec">{String(s).padStart(2, "0")}</span>
                </div>
            </div>
        </div>
    )
}
