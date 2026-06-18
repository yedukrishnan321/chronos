import type { ColumnsType } from "antd/es/table";
import styles from "./TicketsPage.module.css";
import { Table, Tag } from "antd";

interface TicketsPageProps {
  tickets: any[];
}

const STATUS_COLORS: Record<string, string> = {
  TODO: "var(--todo)",
  IN_PROGRESS: "var(--inprogress)",
  DONE: "var(--done)",
};

export default function TicketsPage({ tickets }: TicketsPageProps) {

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
      render: (status) => (
        <Tag
          style={{
            background: STATUS_COLORS[status] + "22",
            color: STATUS_COLORS[status],
            border: "none",
          }}
        >
          {status.replace("_", " ")}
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
          {tickets.length} Assigned Issues
        </span>
      </div>

      <Table
        columns={columns}
        dataSource={tickets}
        rowKey="jira_issue_id"
        // pagination={false}
        scroll={{ x: "max-content" }}
      />
    </div>
  );
}
