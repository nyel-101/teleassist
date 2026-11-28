export type UserRole = "customer" | "admin" | "representative" | "technician";
export type TicketStatus = "Submitted" | "Under Review" | "Assigned" | "In Progress" | "Resolved" | "Closed";
export type IssueType = "Internet Interruption" | "Weak Signal" | "No Connection" | "Billing Concern" | "Other";

export interface AppUser {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
}
export interface Ticket {
  id: string;
  ticketNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  issueType: IssueType;
  location: string;
  description: string;
  status: TicketStatus;
  assignedTechnician: string;
  createdAt: any;
  updatedAt: any;
}
export interface TicketHistory {
  id: string;
  status: string;
  note: string;
  updatedBy: string;
  createdAt: any;
}