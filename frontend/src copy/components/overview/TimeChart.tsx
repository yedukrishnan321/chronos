import styles from "./TimeChart.module.css";

interface DayEntry {
  date: string;
  label: string;
  seconds: number;
  formatted: string;
  isToday: boolean;
}

interface TimeChartProps {
  data: {
    totalFormatted: string;
    avgWeekWorkTime: string;
    perDay: DayEntry[];
  };
}

export default function TimeChart({ data }: TimeChartProps) {
  const maxSec = Math.max(...data.perDay.map((d) => d.seconds), 1);

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <span className={styles.headerLabel}>Time logged · last 7 days</span>
        <span className={styles.totalTime}>{data.totalFormatted}</span>
      </div>

      {/* Bars */}
      <div className={styles.chart}>
        {data.perDay.map((day) => {
          const pct = (day.seconds / maxSec) * 100;
          return (
            <div key={day.date} className={styles.col}>
              <div className={styles.barWrap}>
                <div
                  className={`${styles.bar} ${day.isToday ? styles.today : ""}`}
                  style={{ height: `${Math.max(pct, day.seconds > 0 ? 8 : 0)}%` }}
                  title={day.formatted}
                />
              </div>
              <span className={`${styles.dayLabel} ${day.isToday ? styles.todayLabel : ""}`}>
                {day.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Footer stats */}
      <div className={styles.footer}>
        <span className={styles.stat}>
          avg / weekday <strong>{data.avgWeekWorkTime}</strong>
        </span>
      </div>
    </div>
  );
}
