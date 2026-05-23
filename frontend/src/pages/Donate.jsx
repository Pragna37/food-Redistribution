import { useEffect, useMemo, useState } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { Camera, Crosshair, Gift, MapPin, Send, Users } from "lucide-react";
import api from "../api/api.js";

const empty = {
  foodCategory: "veg",
  donationType: "marriage",
  otherDonationType: "",
  foodName: "",
  description: "",
  quantity: "",
  servesPeople: "",
  itemCount: "",
  expiryTime: "",
  pickupAddress: "",
};

const getNgoCoords = (ngo) => {
  const coordinates = ngo.location?.coordinates;
  if (coordinates?.length === 2) return [coordinates[1], coordinates[0]];
  if (ngo.latitude != null && ngo.longitude != null) return [ngo.latitude, ngo.longitude];
  return null;
};

// Donor marker — red
const donorIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  iconRetinaUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  shadowSize: [41, 41],
});

// NGO marker — blue (default)
const ngoIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  shadowSize: [41, 41],
});

const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
};

const Donate = () => {
  const [form, setForm] = useState(empty);
  const [loc, setLoc] = useState(null);
  const [files, setFiles] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [radius, setRadius] = useState(25);
  const [msg, setMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const center = useMemo(
    () => (loc ? [loc.lat, loc.lng] : [12.9716, 77.5946]),
    [loc]
  );

  const locate = () => {
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLoc({ lat: p.coords.latitude, lng: p.coords.longitude });
        setMsg("");
      },
      (err) => setMsg(`Location error: ${err.message}`),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10000 }
    );
  };

  useEffect(() => {
    locate();
  }, []);

  useEffect(() => {
    if (!loc) return;
    api
      .get(`/donor/ngos/nearby?lng=${loc.lng}&lat=${loc.lat}`)
      .then((r) => {
        setNgos(r.data.ngos || []);
        setRadius(r.data.radiusKm);
      })
      .catch(() => setNgos([]));
  }, [loc]);

  const submit = async (e) => {
    e.preventDefault();

    if (!loc) {
      setMsg("Fetch live location first.");
      return;
    }

    setSubmitting(true);
    setMsg("");

    try {
      let imageUuids = [];

      if (files.length) {
        const fd = new FormData();
        files.forEach((f) => fd.append("images", f));
        fd.append("foodName", form.foodName);

        const up = await api.post("/donor/upload", fd);
        imageUuids = up.data.images.map((i) => i.uuid);
      }

      const res = await api.post("/donor/donations", {
        ...form,
        quantity: Number(form.quantity),
        servesPeople: Number(form.servesPeople),
        itemCount: Number(form.itemCount),
        pickupLocation: {
          type: "Point",
          coordinates: [loc.lng, loc.lat],
        },
        imageUuids,
      });

      const nearbyNgos = res.data.nearbyNgos || [];
      setNgos(nearbyNgos);
      setRadius(res.data.radiusKm);
      setMsg(
        nearbyNgos.length
          ? `Donation submitted. ${nearbyNgos.length} nearby NGO(s) were notified directly.`
          : "Donation submitted. No NGO is nearby, so admin support has been requested."
      );
      setForm(empty);
      setFiles([]);
    } catch (err) {
      setMsg(err.response?.data?.message || "Could not submit donation. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="donate-page">
      <div className="donate-hero">
        <div>
          <span className="eyebrow">Food donation</span>
          <h2>Share surplus food with nearby NGOs</h2>
          <p>
            Your live location is used to notify NGOs within the configured radius.
            Admin support is requested only when no NGO is nearby.
          </p>
        </div>

        <div className="hero-stats">
          <div>
            <b>{ngos.length}</b>
            <span>Nearby NGOs</span>
          </div>
          <div>
            <b>{radius}</b>
            <span>km radius</span>
          </div>
        </div>
      </div>

      <div className="donate-grid">
        <form className="panel donate-form" onSubmit={submit}>
          <div className="section-title">
            <Gift size={20} />
            <div>
              <h3>Donation details</h3>
              <p>Tell the NGO what is available and when it expires.</p>
            </div>
          </div>

          <div className="chips" role="group" aria-label="Food category">
            {["veg", "non-veg", "both"].map((v) => (
              <button
                type="button"
                className={form.foodCategory === v ? "active" : ""}
                onClick={() => setForm({ ...form, foodCategory: v })}
                key={v}
              >
                {v}
              </button>
            ))}
          </div>

          <label>
            Source
            <select
              value={form.donationType}
              onChange={(e) => setForm({ ...form, donationType: e.target.value })}
            >
              <option value="marriage">Marriage</option>
              <option value="restaurant">Restaurant</option>
              <option value="birthday">Birthday</option>
              <option value="party">Function</option>
              <option value="donation">Donation</option>
              <option value="personal">Personal</option>
              <option value="other">Other</option>
            </select>
          </label>

          {form.donationType === "other" && (
            <label>
              Other source
              <input
                required
                value={form.otherDonationType}
                onChange={(e) => setForm({ ...form, otherDonationType: e.target.value })}
              />
            </label>
          )}

          <div className="grid">
            <label>
              Food name
              <input
                required
                value={form.foodName}
                onChange={(e) => setForm({ ...form, foodName: e.target.value })}
              />
            </label>
            <label>
              Quantity
              <input
                type="number"
                min="1"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </label>
            <label>
              Can serve
              <input
                type="number"
                min="1"
                required
                value={form.servesPeople}
                onChange={(e) => setForm({ ...form, servesPeople: e.target.value })}
              />
            </label>
            <label>
              Items
              <input
                type="number"
                min="1"
                required
                value={form.itemCount}
                onChange={(e) => setForm({ ...form, itemCount: e.target.value })}
              />
            </label>
            <label>
              Expire time
              <input
                type="datetime-local"
                required
                value={form.expiryTime}
                onChange={(e) => setForm({ ...form, expiryTime: e.target.value })}
              />
            </label>
            <label>
              Pickup address
              <input
                value={form.pickupAddress}
                onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
              />
            </label>
          </div>

          <label>
            Description
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>

          <label className="file-input">
            <Camera size={18} />
            <span>{files.length ? `${files.length} image(s) selected` : "Food images"}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles([...e.target.files])}
            />
          </label>

          <div className="actions">
            <button type="button" className="ghost" onClick={locate}>
              <Crosshair size={17} />
              Fetch location
            </button>
            <button type="submit" disabled={submitting}>
              <Send size={17} />
              {submitting ? "Submitting..." : "Submit donation"}
            </button>
          </div>

          {msg && (
            <p className={`notice ${msg.includes("No NGO") || msg.includes("Could not") || msg.includes("Location error") ? "warning" : ""}`}>
              {msg}
            </p>
          )}
        </form>

        <aside className="panel map-panel">
          <div className="section-title ">
            <MapPin size={20} />
            <div>
              <h3>Nearby NGOs</h3>
              <p>{radius} km search radius from your pickup location.</p>
            </div>
          </div>

          <div className="map-shell" style={{ height: "300px", marginBottom: "1rem" }}>
            <MapContainer center={center} zoom={12} style={{ height: "100%", width: "100%" }}>
              <RecenterMap center={center} />
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {loc && (
                <>
                  <Marker position={[loc.lat, loc.lng]} icon={donorIcon}>
                    <Popup>You are here (Donor)</Popup>
                  </Marker>
                  <Circle
                    center={[loc.lat, loc.lng]}
                    radius={radius * 1000}
                    pathOptions={{ color: "#1e90ff", fillColor: "#1e90ff", fillOpacity: 0.08 }}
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
                      {ngo.distanceKm ? <span> — {ngo.distanceKm} km away</span> : null}
                      {ngo.address ? <p style={{ margin: "4px 0 0" }}>{ngo.address}</p> : null}
                      {ngo.email ? <p style={{ margin: "4px 0 0" }}>{ngo.email}</p> : null}
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          <div className="ngo-list">
            {ngos.map((ngo) => (
              <div className="ngo-row" key={ngo._id || ngo.id}>
                <Users size={17} />
                <div>
                  <b>{ngo.name || ngo.orgName}</b>
                  <span>
                    {ngo.distanceKm ? `${ngo.distanceKm} km away` : "Registered NGO"}
                  </span>
                </div>
              </div>
            ))}
            {!ngos.length && <p className="muted">No NGO found around your current location yet.</p>}
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Donate;