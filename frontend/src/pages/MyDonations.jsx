import { useEffect, useMemo, useState } from "react";
import { CalendarClock, PackageCheck, Search, Users, Phone, MapPin } from "lucide-react";
import api from "../api/api.js";
import StatusPill from "../components/StatusPill.jsx";

const statuses = ["pending", "matched", "picked", "delivered", "cancelled", "expired"];
const completedStatuses = ["matched", "delivered"];

const isExpiredDonation = (donation, now = new Date()) => {
  if (donation.status === "expired") {
    return true;
  }

  if (!donation.expiryTime || completedStatuses.includes(donation.status)) {
    return false;
  }

  const expiryTime = new Date(donation.expiryTime);
  return !Number.isNaN(expiryTime.getTime()) && expiryTime < now;
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Not set";

const ngoName = (ngo) => ngo?.orgName || ngo?.name || "Assigned NGO";

const MyDonations = () => {
  const [status, setStatus] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openNgoFor, setOpenNgoFor] = useState(null); // donation id which has NGO details open
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get(status && status !== "expired" ? `/donor/donations?status=${status}` : "/donor/donations")
      .then((r) => {
        console.log(r.data);
        setItems(Array.isArray(r.data) ? r.data : []);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [status]);

  const visibleItems = useMemo(
    () => (status === "expired" ? items.filter((item) => isExpiredDonation(item, now)) : items),
    [items, now, status]
  );

  const counts = useMemo(
    () =>
      statuses.reduce(
        (acc, key) => ({
          ...acc,
          [key]:
            key === "expired"
              ? items.filter((item) => isExpiredDonation(item, now)).length
              : items.filter((item) => item.status === key).length,
        }),
        {}
      ),
    [items, now]
  );

  return (
    <section className="donations-page">
      <div className="page-hero panel">
        <div>
          <span className="eyebrow">Donation tracking</span>
          <h2>My Donation Updates</h2>
          <p>Track matching, pickup, delivery and NGO assignment from one place.</p>
        </div>
        <div className="hero-stats">
          <div>
            <b>{visibleItems.length}</b>
            <span>Shown</span>
          </div>
          <div>
            <b>{counts.delivered || 0}</b>
            <span>Delivered</span>
          </div>
        </div>
      </div>

      <div className="panel donations-filter">
        <div className="section-title">
          <Search size={20} />
          <div>
            <h3>Filter donations</h3>
            <p>Review donations by their current status.</p>
          </div>
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All donations</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item === "expired" ? "Expired food" : item[0].toUpperCase() + item.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="donation-list">
        {loading && <div className="panel muted">Loading donations...</div>}

        {!loading &&
          visibleItems.map((d) => {
            const expired = isExpiredDonation(d, now);

            return (
            <article className={`donation-card panel ${expired ? "expired-food-card" : ""}`} key={d._id}>
              <div className="donation-media">
                {d.images?.[0]?.url ? (
                  <img src={d.images[0].url} alt={d.foodName} />
                ) : (
                  <PackageCheck size={36} />
                )}
              </div>

              <div className="donation-content">
                <div className="donation-title">
                  <div>
                    <h3>{d.foodName}</h3>
                    <p>{d.description || "No description provided."}</p>
                  </div>
                  <StatusPill status={expired ? "expired" : d.status} />
                </div>

                <div className="donation-meta">
                  <span>{d.donationType}</span>
                  <span>{d.foodCategory}</span>
                  <span>Serves {d.servesPeople}</span>
                  <span>{d.itemCount} item(s)</span>
                </div>

                <div className="donation-details">
                  <div>
                    <CalendarClock size={17} />
                    <span>Expires {formatDate(d.expiryTime)}</span>
                  </div>
                    <div>
                      <Users size={17} />
                      <span>
                        {d.assignedNgo ? (
                          <button
                            type="button"
                            className="link-button"
                            onClick={() => setOpenNgoFor(openNgoFor === d._id ? null : d._id)}
                          >
                            NGO: {ngoName(d.assignedNgo)}
                          </button>
                        ) : (
                          "Awaiting NGO match"
                        )}
                      </span>
                    </div>
                </div>
              </div>
            </article>
            );
          })}

        {/* NGO Details Modal */}
        {openNgoFor && (
          (() => {
            const d = items.find((it) => it._id === openNgoFor);
            if (!d || !d.assignedNgo) return null;
            const ngo = d.assignedNgo;
            return (
              <div className="ngo-modal-backdrop" onClick={() => setOpenNgoFor(null)}>
                  <div className="ngo-modal panel" onClick={(e) => e.stopPropagation()}>
                    <div className="ngo-modal-header">
                      <div className="ngo-avatar">{(ngo.orgName||ngo.name||"?").charAt(0)}</div>
                      <div style={{ marginLeft: 12, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <h3 style={{ margin: 0 }}>{ngo.orgName || ngo.name}</h3>
                        </div>
                        {ngo.contactPerson ? <div className="muted">Contact person: {ngo.contactPerson}</div> : null}
                      </div>
                      <button className="ghost" onClick={() => setOpenNgoFor(null)}>Close</button>
                    </div>

                    <div className="ngo-modal-body">
                      <div className="ngo-left">
                        {ngo.address && (
                          <div className="ngo-row">
                            <MapPin size={16} />
                            <div>
                              <div className="muted">Address</div>
                              <div>{ngo.address}</div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="ngo-right">
                        {(ngo.phone || ngo.phoneNumber) && (
                          <div className="ngo-row">
                            <Phone size={16} />
                            <div>
                              <div className="muted">Phone</div>
                              <div><a className="call-button" href={`tel:${ngo.phone||ngo.phoneNumber}`}>{ngo.phone||ngo.phoneNumber}</a></div>
                            </div>
                          </div>
                        )}

                        <div className="ngo-row">
                          <div>
                            <div className="muted">Capacity</div>
                            <div style={{ fontWeight: 800 }}>{ngo.capacity != null && ngo.capacity !== '' ? ngo.capacity : 'Not provided'}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
            );
          })()
        )}

        {!loading && !visibleItems.length && (
          <div className="panel empty-state">
            <PackageCheck size={34} />
            <h3>No donations found</h3>
            <p>New donations and updates will appear here.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default MyDonations;
