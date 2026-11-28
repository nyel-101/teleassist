import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowRight, CheckCircle2, Clock3, Plus, RadioTower, Ticket as TicketIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { subscribeToTickets } from "../services/tickets";
import type { Ticket } from "../types";
import StatusBadge from "../components/StatusBadge";
export default function Dashboard() {
  const {user}=useAuth(); const [tickets,setTickets]=useState<Ticket[]>([]);
  const staff=user?.role!=="customer";
  useEffect(()=>{if(!user)return;return subscribeToTickets(staff,user.uid,setTickets)},[user,staff]);
  const open=tickets.filter(t=>!["Resolved","Closed"].includes(t.status)).length;
  const resolved=tickets.filter(t=>t.status==="Resolved"||t.status==="Closed").length;
  const recent=tickets.slice(0,5);
  const greeting=useMemo(()=>new Date().getHours()<12?"Good morning":new Date().getHours()<18?"Good afternoon":"Good evening",[]);
  return <><div className="welcome-row"><div><div className="eyebrow">OVERVIEW / DASHBOARD</div><h1>{greeting}, {user?.fullName?.split(" ")[0]}.</h1><p className="muted">Here is the latest activity from your service support portal.</p></div><Link className="primary-button" to="/new-ticket"><Plus size={18}/> Report an issue</Link></div>
    <section className="hero-panel"><div className="hero-content"><span className="hero-tag"><Activity size={14}/> CUSTOMER SUPPORT CENTER</span><h2>Stay connected.<br/><em>We'll handle the rest.</em></h2><p>Submit a service concern and follow every update from one place.</p><Link to="/new-ticket" className="hero-link">Create a service request <ArrowRight size={16}/></Link></div><div className="hero-art"><div className="signal-circle"><RadioTower size={72}/><span className="signal-wave wave-one"/><span className="signal-wave wave-two"/></div><div className="hero-art-caption">ALWAYS HERE TO HELP</div></div></section>
    <div className="stats-grid"><div className="stat-card"><div className="stat-icon blue"><TicketIcon size={19}/></div><div><small>{staff?"TOTAL SERVICE TICKETS":"MY SERVICE TICKETS"}</small><strong>{tickets.length}</strong><span>All submitted requests</span></div></div><div className="stat-card"><div className="stat-icon amber"><Clock3 size={19}/></div><div><small>OPEN REQUESTS</small><strong>{open}</strong><span>Awaiting completion</span></div></div><div className="stat-card"><div className="stat-icon green"><CheckCircle2 size={19}/></div><div><small>RESOLVED</small><strong>{resolved}</strong><span>Completed requests</span></div></div></div>
    <section className="content-card"><div className="section-heading"><div><h3>{staff?"Recently submitted tickets":"Recent activity"}</h3><p>Latest service requests and their current status.</p></div><Link to="/tickets" className="text-link">View all <ArrowRight size={15}/></Link></div>{recent.length===0?<div className="empty-state"><div className="empty-icon"><TicketIcon size={25}/></div><b>No tickets yet</b><p>Your submitted service requests will appear here.</p><Link to="/new-ticket" className="text-link">Submit your first issue <ArrowRight size={15}/></Link></div>:<div className="ticket-list">{recent.map(t=><Link to={`/tickets/${t.id}`} className="ticket-row" key={t.id}><div className="ticket-symbol"><RadioTower size={18}/></div><div className="ticket-main"><b>{t.issueType}</b><small>{t.ticketNumber} · {t.customerName}</small></div><StatusBadge status={t.status}/><ArrowRight className="row-arrow" size={17}/></Link>)}</div>}</section>
  </>;
}