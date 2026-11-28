import { useEffect, useState } from "react";
import { ArrowLeft, Clock3, MapPin, RadioTower, UserRound, Wrench } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getTicketById, getTicketHistory, updateTicket } from "../services/tickets";
import { useAuth } from "../contexts/AuthContext";
import type { Ticket, TicketHistory, TicketStatus } from "../types";
import StatusBadge from "../components/StatusBadge";

const statuses: TicketStatus[] = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Closed"];

export default function TicketDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [nextStatus, setNextStatus] = useState<TicketStatus>("Under Review");
  const [technician, setTechnician] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const staff = user?.role !== "customer";

  async function loadDetails() {
    if (!id) return;
    const data = await getTicketById(id);
    setTicket(data);
    if (data) {
      setNextStatus(data.status);
      setTechnician(data.assignedTechnician || "");
      const hist = await getTicketHistory(id);
      setHistory(hist);
    }
  }

  useEffect(() => { loadDetails().catch(console.error); }, [id]);

  async function save() {
    if (!ticket || !user) return;
    setBusy(true);
    setError("");
    try {
      await updateTicket(ticket, nextStatus, note, user, technician);
      setNote("");
      await loadDetails();
    } catch (e: any) {
      setError(e.message || "Unable to update ticket");
    } finally {
      setBusy(false);
    }
  }

  if (!ticket) return <div className="content-card">Loading ticket details or ticket not found...</div>;

  return (
    <>
      <Link to="/tickets" className="back-link"><ArrowLeft size={16} /> Back to tickets</Link>
      {location.state?.created && (
        <div className="alert success">Ticket submitted successfully. Your ticket number is {location.state.ticketNumber}.</div>
      )}
      <div className="detail-heading">
        <div>
          <div className="eyebrow">TICKET DETAILS</div>
          <h1>{ticket.issueType}</h1>
          <p className="muted">{ticket.ticketNumber}</p>
        </div>
        <StatusBadge status={ticket.status} />
      </div>
      <div className="details-grid">
        <div className="details-main">
          <section className="content-card">
            <div className="section-heading">
              <div>
                <h3>Issue overview</h3>
                <p>Information provided with this service request.</p>
              </div>
            </div>
            <div className="detail-info-grid">
              <div><small>ISSUE CATEGORY</small><b>{ticket.issueType}</b></div>
              <div><small>SUBMITTED</small><b>{ticket.createdAt?.toDate?.().toLocaleString() || "Just now"}</b></div>
              <div><small>CUSTOMER</small><b>{ticket.customerName}</b></div>
              <div><small>CONTACT</small><b>{ticket.phone || ticket.customerEmail}</b></div>
              <div className="wide"><small>SERVICE LOCATION</small><b><MapPin size={15} />{ticket.location}</b></div>
              <div className="wide"><small>DESCRIPTION</small><p>{ticket.description}</p></div>
            </div>
          </section>
          <section className="content-card">
            <div className="section-heading">
              <div>
                <h3>Ticket activity</h3>
                <p>Status changes and service updates.</p>
              </div>
            </div>
            <div className="timeline">
              {history.map((item) => (
                <div className="timeline-item" key={item.id}>
                  <div className="timeline-dot" />
                  <div>
                    <div className="timeline-title">{item.status}</div>
                    <p>{item.note}</p>
                    <small>{item.updatedBy} • {item.createdAt?.toDate?.().toLocaleString() || "Recently"}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <aside className="details-side">
          <section className="content-card">
            <div className="side-detail"><UserRound size={17} /><div><small>ASSIGNED TECHNICIAN</small><b>{ticket.assignedTechnician || "Not yet assigned"}</b></div></div>
            <div className="side-detail"><Clock3 size={17} /><div><small>CURRENT STATUS</small><b>{ticket.status}</b></div></div>
          </section>
          {staff && (
            <section className="content-card">
              <div className="update-title"><Wrench size={18} /><h3>Staff controls</h3></div>
              <label>Update status</label>
              <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as TicketStatus)}>
                {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <label>Assign technician</label>
              <input value={technician} onChange={(e) => setTechnician(e.target.value)} placeholder="Technician name or staff email" />
              <label>Update note</label>
              <textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an update for the customer..." />
              {error && <div className="alert error">{error}</div>}
              <button className="primary-button full" disabled={busy} onClick={save}>{busy ? "Saving..." : "Save ticket update"}</button>
            </section>
          )}
          <div className="support-note"><RadioTower size={18} /><span>Need help? Contact your telecommunications service representative and provide your ticket number.</span></div>
        </aside>
      </div>
    </>
  );
}
