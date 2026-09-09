
export interface DailySeconds {
  [date: string]: number
}

export interface TicketRow {
  ticketId:     string
  issueKey:     string
  title:        string
  status:       string
  dailySeconds: DailySeconds
  totalSeconds: number
}

export interface Group {
  projectId:   string
  projectKey:  string
  projectName: string
  tickets:     TicketRow[]
}

export interface TimesheetStats {
  totalSeconds:   number
  totalFormatted: string
  avgWeekday:     string
  ticketCount:    number
  projectCount:   number
  projectKeys:    string[]
}

export interface TimesheetData {
  dateRange: {
    from: string
    to:   string
    days: string[]
  }
  stats:       TimesheetStats
  dailyTotals: DailySeconds
  groups:      Group[]
}

export const RANGE_OPTIONS = [
  { label: "Last 7 days",  value: "7"  },
  { label: "Last 14 days", value: "14" },
  { label: "Last 30 days", value: "30" },
]


//"2026-05-22" → { num, name, isToday }
export function dayInfo(dateStr: string) {
  const d     = new Date(dateStr + "T00:00:00")
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const today = new Date().toLocaleDateString("en-CA")
  return {
    num:     String(d.getDate()),
    name:    names[d.getDay()],
    isToday: dateStr === today,
  }
}

// status → color
export function statusColor(status: string): string {
  if (status === "IN_PROGRESS") return "var(--inprogress)"
  if (status === "IN_REVIEW")   return "var(--inreview)"
  if (status === "QA")          return "var(--qa)"
  if (status === "DONE")        return "var(--done)"
  return "var(--todo)"
}


export function fmtSec(s: number): string {
        if (!s || s === 0) return ".";

        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);

        return m > 0 ? `${h}h ${m}m` : `${h}h`;
    }