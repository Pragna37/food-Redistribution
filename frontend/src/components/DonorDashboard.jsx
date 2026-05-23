import { Clock, Handshake, Package, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/api.js";
import StatusPill from "./StatusPill.jsx";

const DonorDashboard = () => {
  const [summary, setSummary] = useState({ totalDonations: 0, pending: 0, matched: 0, delivered: 0 });
  const [donations, setDonations] = useState([]);

  useEffect(() => {
    api.get("/donor/dashboard").then((r) => setSummary(r.data)).catch(() => {});
    api.get("/donor/donations").then((r) => setDonations((r.data || []).slice(0, 5))).catch(() => {});
  }, []);

  const cards = [
    ["Total", summary.totalDonations, Package],
    ["Pending", summary.pending, Clock],
    ["Matched", summary.matched, Handshake],
    ["Delivered", summary.delivered, Truck]
  ];

  return (
    <section className="stack">
      <div className="stats">
        {cards.map(([label, value, Icon]) => (
          <div className="stat" key={label}><Icon /><span>{label}</span><b>{value}</b></div>
        ))}
      </div>
      <div className="panel">
        <h2>Recent Donations</h2>
        {donations.map((d) => (
          <div className="row" key={d._id}>
            <div><b>{d.foodName}</b><small>{d.donationType} · serves {d.servesPeople}</small></div>
            <StatusPill status={d.status} />
          </div>
        ))}
        {!donations.length && <p className="muted">No donations yet.</p>}
      </div>
    </section>
  );
};

export default DonorDashboard;