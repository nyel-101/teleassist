import type { AppUser, IssueType, Ticket, TicketHistory, TicketStatus } from "../types";

const API_URL = "http://localhost:4000/api/v1";

function normalizeDate(val: any) {
  if (!val) return null;
  const d = new Date(val);
  return { toDate: () => d, toLocaleDateString: () => d.toLocaleDateString(), toLocaleString: () => d.toLocaleString() };
}

function hydrateTicket(raw: any): Ticket {
  return { ...raw, createdAt: normalizeDate(raw.createdAt), updatedAt: normalizeDate(raw.updatedAt) };
}

export async function createTicket(input: {
  user: AppUser;
  phone: string;
  issueType: IssueType;
  location: string;
  description: string;
}) {
  const res = await fetch(`${API_URL}/tickets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerId: input.user.uid,
      customerName: input.user.fullName,
      customerEmail: input.user.email,
      phone: input.phone || input.user.phone,
      issueType: input.issueType,
      location: input.location,
      description: input.description,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Unable to create ticket.");
  return { id: String(data.id), ticketNumber: data.ticketNumber };
}

export function subscribeToTickets(isStaff: boolean, uid: string, callback: (tickets: Ticket[]) => void) {
  let active = true;
  const load = async () => {
    try {
      const url = isStaff ? `${API_URL}/tickets` : `${API_URL}/tickets?customerId=${encodeURIComponent(uid)}`;
      const res = await fetch(url);
      if (!res.ok || !active) return;
      const rows = await res.json();
      if (active) callback(rows.map(hydrateTicket));
    } catch (err) {
      console.error("Failed to fetch tickets:", err);
    }
  };
  load();
  const timer = setInterval(load, 4000);
  return () => { active = false; clearInterval(timer); };
}

export async function getTicketById(ticketId: string): Promise<Ticket | null> {
  const res = await fetch(`${API_URL}/tickets/${ticketId}`);
  if (!res.ok) return null;
  return hydrateTicket(await res.json());
}

export async function updateTicket(
  ticket: Ticket,
  status: TicketStatus,
  note: string,
  actor: AppUser,
  technician = ticket.assignedTechnician
) {
  const res = await fetch(`${API_URL}/tickets/${ticket.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, note, updatedBy: actor.fullName, assignedTechnician: technician }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Unable to update ticket.");
  return hydrateTicket(data);
}

export async function getTicketHistory(ticketId: string): Promise<TicketHistory[]> {
  const res = await fetch(`${API_URL}/tickets/${ticketId}/history`);
  if (!res.ok) return [];
  const rows = await res.json();
  return rows.map((h: any) => ({ ...h, createdAt: normalizeDate(h.createdAt) }));
}
