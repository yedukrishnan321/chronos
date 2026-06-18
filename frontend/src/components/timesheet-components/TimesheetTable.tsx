import "./timesheetComponent.css";
import { useState } from "react";
import { statusColor, type Group, type DailySeconds, dayInfo, fmtSec } from "./types";

import { Table } from "antd";
import type { ColumnsType } from "antd/es/table";

interface TimesheetTableProps {
    days: string[];
    groups: Group[];
    dailyTotals: DailySeconds;
}

export default function TimesheetTable({ days, groups, dailyTotals }: TimesheetTableProps) {

    const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

    const toggleCollapse = (id: string) => {
        setCollapsed((prev) => {
            const next = new Set(prev);

            if (next.has(id)) next.delete(id);
            else next.add(id);

            return next;
        });
    };

    // function fmtSec(s: number): string {
    //     if (!s || s === 0) return ".";

    //     const h = Math.floor(s / 3600);
    //     const m = Math.floor((s % 3600) / 60);

    //     return m > 0 ? `${h}h ${m}m` : `${h}h`;
    // }

    // Columns    
    
    const columns: ColumnsType<any> = [
        {
            title: "Ticket",
            dataIndex: "ticket",
            key: "ticket",
            fixed: "left",
            width: 320,
        },

        ...days.map((day) => {
            const { num, name, isToday } = dayInfo(day);

            return {
                title: (
                    <div>
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>{name}</div>
                        <div>{num}</div>
                    </div>
                ),

                dataIndex: day,
                key: day,
                width: 50,
                align: "center" as const,

                onCell: () => ({
                    style: {
                        background: isToday ? "#fff6f4" : undefined,
                    },
                }),

                onHeaderCell: () => ({
                    style: {
                        background: isToday ? "#fff3f1" : undefined,
                    },
                }),
            };
        }),

        {
            title: "Total",
            dataIndex: "total",
            key: "total",
            width: 80,
            fixed: "right",
        },
    ];

    // Rows
    const data = groups.flatMap((group) => {
        // Project Row
        const projectRow: any = {
            key: `project-${group.projectId}`,

            ticket: (
                <div onClick={() => toggleCollapse(group.projectId)}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        cursor: "pointer",
                        fontWeight: 600,
                    }}
                >
                    <span
                        style={{
                            transition: "transform 0.2s",
                            display: "inline-block",
                            transform: collapsed.has(group.projectId) ? "rotate(-90deg)" : "rotate(0deg)"
                        }}
                    > ▼ </span>

                    <span
                        style={{
                            padding: "2px 8px",
                            borderRadius: 6,
                            fontSize: 12,
                        }}
                    >
                        {group.projectKey}
                    </span>

                    <span>{group.projectName}</span>
                </div>
            ),

            total: "",

            rowClassName: "project-row",
        };

        // Empty cells for project row
        days.forEach((day) => {
            projectRow[day] = "";
        });

        // Ticket Rows
        const ticketRows = collapsed.has(group.projectId) ? [] : group.tickets.map((ticket) => {
            const row: any = {
                key: ticket.ticketId,

                ticket: (
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                        }}
                    >
                        <span
                            style={{
                                width: 10,
                                height: 10,
                                borderRadius: "50%",
                                background: statusColor(ticket.status),
                                display: "inline-block",
                                flexShrink: 0,
                            }}
                        />

                        <span className="ticket-title">{ticket.title}</span>
                    </div>
                ),

                total: (
                    <span style={{ fontWeight: 600 }}>
                        {fmtSec(ticket.totalSeconds)}
                    </span>
                ),
            };

            days.forEach((day) => {
                const secs = ticket.dailySeconds[day] ?? 0;

                row[day] = (
                    <span
                        style={{
                            color: secs === 0 ? "#cbd5e1" : "#111827",
                            fontWeight: secs > 0 ? 500 : 400,
                        }}
                    >
                        {fmtSec(secs)}
                    </span>
                );
            });

            return row;
        });

        return [projectRow, ...ticketRows];
    });

    // Total Row
    const totalRow: any = {
        key: "grand-total",

        ticket: (
            <span style={{ fontWeight: 700 }}>
                Σ Daily Total
            </span>
        ),

        total: (
            <span
                style={{
                    fontWeight: 700,
                    color: "#1677ff",
                }}
            >
                {fmtSec(
                    Object.values(dailyTotals).reduce(
                        (sum, s) => sum + s,
                        0
                    )
                )}
            </span>
        ),
    };

    days.forEach((day) => {
        totalRow[day] = (
            <span style={{ fontWeight: 600 }}>
                {fmtSec(dailyTotals[day] ?? 0)}
            </span>
        );
    });

    data.push(totalRow);


    // Empty State
    if (groups.length === 0) {
        return (
            <div className="timesheet-empty">
                <p>No time logged in this range.</p>

                <p
                    style={{
                        fontSize: 12,
                        color: "#94a3b8",
                    }}
                >
                    Try a wider range or sync your data.
                </p>
            </div>
        );
    }


    return (
        <div className="timesheet-table-wrap">
            <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                bordered
                scroll={{ x: "max-content" }}
                size="middle"
            />
        </div>
    );
}