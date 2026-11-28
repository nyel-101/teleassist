import type { TicketStatus } from "../types";
export default function StatusBadge({ status }: { status: TicketStatus }) {
  return <span className={`status-badge status-${status.toLowerCase().replaceAll(" ", "-")}`}><i/>{status}</span>;
}