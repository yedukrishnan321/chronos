import { useMemo, useState } from "react";
import type { ColumnsType } from "antd/es/table";
import styles from "./TicketsPage.module.css";
import { Input, Select, Table, Tag } from "antd";

interface TicketsPageProps {
  tickets: any[];
  projects?: any[];
}

const STATUS_COLORS: Record<string, string> = {
  TODO: "var(--todo)",
  IN_PROGRESS: "var(--inprogress)",
  IN_REVIEW: "var(--inreview)",
  QA: "var(--qa)",
  DONE: "var(--done)",
};

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "QA", label: "QA" },
  { value: "DONE", label: "Done" },
];

export default function TicketsPage({ tickets, projects = [] }: TicketsPageProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [projectId, setProjectId] = useState("all");

  const projectOptions = useMemo(
    () => [
      { value: "all", label: "All Projects" },
      ...projects.map((p) => ({ value: p.id, label: p.jiraProjectKey ?? p.jira_project_key })),
    ],
    [projects]
  );

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (status !== "all" && t.status !== status) return false;
      if (projectId !== "all" && t.project_id !== projectId) return false;
      if (q) {
        const key = (t.jira_issue_key ?? "").toLowerCase();
        const title = (t.ticket_title ?? "").toLowerCase();
        if (!key.includes(q) && !title.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, search, status, projectId]);

  const columns: ColumnsType<any> = [
    {
      title: "KEY",
      dataIndex: "jira_issue_key",
      key: "jira_issue_key",
      render: (text) => (
        <span className={styles.key}>{text}</span>
      ),
    },
    {
      title: "TITLE",
      dataIndex: "ticket_title",
      key: "ticket_title",
      render: (text) => (
        <span className={styles.titleCell}>{text}</span>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      render: (value) => (
        <Tag
          style={{
            background: STATUS_COLORS[value] + "22",
            color: STATUS_COLORS[value],
            border: "none",
          }}
        >
          {value.replace("_", " ")}
        </Tag>
      ),
    },
    {
      title: "UPDATED",
      dataIndex: "updated_at",
      key: "updated_at",
      render: (date) =>
        new Date(date).toLocaleDateString(),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.title}>Tickets</h2>
        <span className={styles.badge}>
          {filteredTickets.length} of {tickets.length} Assigned Issues
        </span>
      </div>

      <div className={styles.filters}>
        <Input.Search
          allowClear
          placeholder="Search by key or title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.filterSearch}
        />
        <Select
          value={status}
          onChange={setStatus}
          options={STATUS_OPTIONS}
          className={styles.filterSelect}
        />
        <Select
          value={projectId}
          onChange={setProjectId}
          options={projectOptions}
          className={styles.filterSelect}
        />
      </div>

      <Table
        columns={columns}
        dataSource={filteredTickets}
        rowKey="jira_issue_id"
        // pagination={false}
        scroll={{ x: "max-content" }}
      />
    </div>
  );
}
