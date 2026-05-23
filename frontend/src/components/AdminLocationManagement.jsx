import { useEffect, useMemo, useState } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Crosshair, Save, Radio } from "lucide-react";
import L from "leaflet";
import api from "../api/api.js";

// ── icons ─────────────────────────────────────────────────────────────────────
const adminIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
});

const ngoIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/447/447031.png",
  iconSize: [28, 28],
});

// ── helpers ───────────────────────────────────────────────────────────────────
const getNgoCoords = (ngo) => {
  const c = ngo.location?.coordinates;
  if (c?.length === 2) return [c[1], c[0]];
  if (ngo.latitude != null && ngo.longitude != null) return [ngo.latitude, ngo.longitude];
  return null;
};

const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
};

// ── main component ────────────────────────────────────────────────────────────
const AdminLocationManagement = () => {
  const [loc, setLoc]                   = useState(null);
  const [ngos, setNgos]                 = useState([]);
  const [radius, setRadius]             = useState(25);
  const [inputRadius, setInputRadius]   = useState("25");
  const [message, setMessage]           = useState("");
  const [saving, setSaving]             = useState(false);

  const center = useMemo(
    () => (loc ? [loc.lat, loc.lng] : [12.9716, 77.5946]),
    [loc]
  );

  // ── geolocation ───────────────────────────────────────────────────────────
  const locate = () =>
    navigator.geolocation?.getCurrentPosition(
      (p) => {
        setLoc({ lat: p.coords.latitude, lng: p.coords.longitude });
        setMessage("");
      },
      () => setMessage("Please allow location access to show NGOs on the map.")
    );

  // ── GET radius ────────────────────────────────────────────────────────────
  const fetchRadius = () =>
    api
      .get("/admin/settings")
      .then((r) => {
        const val = r.data?.settings?.radiusKm ?? 25;
        setRadius(val);
        setInputRadius(String(val));
      })
      .catch(() => setMessage("Could not load radius settings."));

  // ── GET NGOs ──────────────────────────────────────────────────────────────
  const fetchNgos = () =>
    api
      .get("/admin/ngos")
      .then((r) => setNgos(r.data?.ngos || []))
      .catch((err) => setMessage(err.response?.data?.message || "Could not load NGOs."));

  useEffect(() => {
    locate();
    fetchRadius();
    fetchNgos();
  }, []);

  // ── PATCH radius ──────────────────────────────────────────────────────────
  const saveRadius = () => {
    const parsed = Number(inputRadius);
    if (!parsed || parsed <= 0) {
      setMessage("Enter a valid radius greater than 0.");
      return;
    }
    setSaving(true);
    api
      .patch("/admin/settings/radius", { radiusKm: parsed })
      .then(() => {
        setRadius(parsed);
        setMessage(`✓ Radius updated to ${parsed} km.`);
      })
      .catch(() => setMessage("Failed to save radius. Try again."))
      .finally(() => setSaving(false));
  };

  // ── badge helper ──────────────────────────────────────────────────────────
  const VerificationBadge = ({ status = "pending" }) => {
    const map = {
      approved: { bg: "#f0fdf4", color: "#166534", border: "#bbf7d0", label: "✓ Verified" },
      pending:  { bg: "#fff7ed", color: "#9a3412", border: "#fed7aa", label: "⏳ Pending" },
      rejected: { bg: "#fef2f2", color: "#991b1b", border: "#fecaca", label: "✗ Rejected" },
    };
    const s = map[status] ?? map.pending;
    return (
      <span style={{
        padding: "0.2rem 0.6rem",
        borderRadius: "20px",
        fontSize: "0.75rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
        flexShrink: 0,
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
      }}>
        {s.label}
      </span>
    );
  };

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <section className="map-page">

      {/* toolbar */}
      <div className="map-toolbar panel">
        <div>
          <span className="eyebrow">Admin panel</span>
          <h2>Location Management</h2>
          <p>Manage NGO visibility radius and view all registered NGOs on the map.</p>
        </div>
        <button className="ghost" onClick={locate}>
          <Crosshair size={17} />
          Refresh location
        </button>
      </div>

      {message && <p className="notice warning">{message}</p>}

      {/* radius controls */}
      <div className="panel" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Radio size={18} />
          <strong>Visibility Radius</strong>
          <span className="muted" style={{ marginLeft: "auto", fontSize: "0.85rem" }}>
            Current saved: {radius} km
          </span>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
          <input
            type="number"
            min="1"
            value={inputRadius}
            onChange={(e) => setInputRadius(e.target.value)}
            placeholder="Radius in km"
            style={{
              padding: "0.65rem 1rem",
              borderRadius: "10px",
              border: "1px solid #d1d5db",
              fontSize: "0.95rem",
              minWidth: "160px",
            }}
          />
          <button className="btn-sm success" onClick={saveRadius} disabled={saving}>
            <Save size={15} />
            {saving ? "Saving…" : "Save Radius"}
          </button>
          <button className="ghost" onClick={fetchRadius}>
            Refresh
          </button>
        </div>

        <p className="muted" style={{ fontSize: "0.8rem" }}>
          NGOs within this radius will be visible to donors.
        </p>
      </div>

      {/* map + sidebar */}
      <div className="map-layout">
        <div className="panel map-shell">
          <MapContainer center={center} zoom={12} className="bigmap">
            <RecenterMap center={center} />
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {loc && (
              <>
                <Marker position={[loc.lat, loc.lng]} icon={adminIcon}>
                  <Popup>Admin location</Popup>
                </Marker>
                <Circle
                  center={[loc.lat, loc.lng]}
                  radius={radius * 1000}
                  pathOptions={{ color: "#3b82f6", fillOpacity: 0.07, dashArray: "6 4" }}
                />
              </>
            )}

            {ngos.map((ngo) => {
              const coords = getNgoCoords(ngo);
              if (!coords) return null;
              return (
                <Marker key={ngo._id || ngo.id} position={coords} icon={ngoIcon}>
                  <Popup>
                    <strong>{ngo.name || ngo.orgName}</strong>
                    {ngo.address && <p style={{ margin: "0.25rem 0 0" }}>{ngo.address}</p>}
                    {ngo.verification?.status && (
                      <p style={{ margin: "0.25rem 0 0", textTransform: "capitalize" }}>
                        Status: <b>{ngo.verification.status}</b>
                      </p>
                    )}
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        <aside className="panel ngo-directory">
          <div className="section-title">
            <div>
              <h3>All NGOs</h3>
              <p>{ngos.length} registered.</p>
            </div>
          </div>

          <div className="ngo-list">
            {ngos.map((ngo) => (
              <div
                className="ngo-row"
                key={ngo._id || ngo.id}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}
              >
                <div>
                  <b>{ngo.name || ngo.orgName}</b>
                  <span>{ngo.address || "Registered NGO"}</span>
                </div>
                <VerificationBadge status={ngo.verification?.status} />
              </div>
            ))}
            {!ngos.length && <p className="muted">No NGOs registered yet.</p>}
          </div>
        </aside>
      </div>
    </section>
  );
};

export default AdminLocationManagement;