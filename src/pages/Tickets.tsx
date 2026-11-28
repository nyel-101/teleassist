import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Search, Ticket as TicketIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { subscribeToTickets } from "../services/tickets";
import type { Ticket } from "../types";
import StatusBadge from "../components/StatusBadge";
export default function Tickets(){
 const {user}=useAuth();const [tickets,setTickets]=useState<Ticket[]>([]);const [search,setSearch]=useState("");const [filter,setFilter]=useState("All");
 const staff=user?.role!=="customer";
 useEffect(()=>{if(!user)return;return subscribeToTickets(staff,user.uid,setTickets)},[user,staff]);
 const filtered=useMemo(()=>tickets.filter(t=>(filter==="All"||t.status===filter)&&`${t.ticketNumber} ${t.issueType} ${t.customerName}`.toLowerCase().includes(search.toLowerCase())),[tickets,filter,search]);
 return <><div className="eyebrow">SERVICE REQUESTS / TRACKING</div><div className="page-title-row"><div><h1>{staff?"All service tickets":"My service tickets"}</h1><p className="muted">Review requests and monitor their latest status.</p></div></div><section className="content-card"><div className="list-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search ticket or issue..."/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{["Submitted","Under Review","Assigned","In Progress","Resolved","Closed"].map(x=><option key={x}>{x}</option>)}</select></div>{filtered.length===0?<div className="empty-state"><div className="empty-icon"><TicketIcon size={25}/></div><b>No matching tickets</b><p>Try another search or submit a new service request.</p></div>:<div className="table-wrap"><table><thead><tr><th>TICKET</th>{staff&&<th>CUSTOMER</th>}<th>ISSUE</th><th>DATE SUBMITTED</th><th>STATUS</th><th></th></tr></thead><tbody>{filtered.map(t=><tr key={t.id}><td><b className="ticket-number">{t.ticketNumber}</b></td>{staff&&<td>{t.customerName}</td>}<td>{t.issueType}</td><td>{t.createdAt?.toDate?.().toLocaleDateString()||"Just now"}</td><td><StatusBadge status={t.status}/></td><td><Link to={`/tickets/${t.id}`} className="table-action">View <ArrowRight size={14}/></Link></td></tr>)}</tbody></table></div>}</section></>;
}