import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import NewTicket from "./pages/NewTicket";
import Tickets from "./pages/Tickets";
import TicketDetails from "./pages/TicketDetails";

function Protected({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading TELEASSIST...</div>;
  return user ? children : <Navigate to="/login" replace />;
}
export default function App() {
  const { user } = useAuth();
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
    <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
    <Route path="/" element={<Protected><Layout /></Protected>}>
      <Route index element={<Dashboard />} />
      <Route path="new-ticket" element={<NewTicket />} />
      <Route path="tickets" element={<Tickets />} />
      <Route path="tickets/:id" element={<TicketDetails />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}