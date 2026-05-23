import { useEffect, useMemo, useState } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Crosshair, MapPin, Users } from "lucide-react";
import api from "../api/api.js";

const getNgoCoords = (ngo) => {
  const coordinates = ngo.location?.coordinates;

  if (coordinates?.length === 2) {
    return [coordinates[1], coordinates[0]];
  }

  if (ngo.latitude != null && ngo.longitude != null) {
    return [ngo.latitude, ngo.longitude];
  }

  return null;
};

var icon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
  fillColor: "#ff5722",
  color: "#ff5722",
  fillOpacity: 0.8,
});

const RecenterMap = ({ center }) => {
  const map = useMap();

  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);

  return null;
};

const MapPage = () => {
  const [loc, setLoc] = useState(null);
  const [ngos, setNgos] = useState([]);
  const [radius, setRadius] = useState(25);
  const [message, setMessage] = useState("");

  const center = useMemo(
    () => (loc ? [loc.lat, loc.lng] : [12.9716, 77.5946]),
    [loc]
  );

  const locate = () =>
    navigator.geolocation?.getCurrentPosition(
      (p) => {
        setLoc({
          lat: p.coords.latitude,
          lng: p.coords.longitude,
        });
        setMessage("");
      },
      () => setMessage("Please allow location access to show NGOs near you.")
    );

  useEffect(locate, []);

  useEffect(() => {
    if (!loc) return;

    api
      .get(`/donor/ngos/nearby?lng=${loc.lng}&lat=${loc.lat}`)
      .then((r) => {
        setNgos(r.data.ngos || []);
        setRadius(r.data.radiusKm);
      })
      .catch(() => setMessage("Could not load nearby NGOs."));
  }, [loc]);

  return (
    <section className="map-page">
      <div className="map-toolbar panel">
        <div>
          <span className="eyebrow">Donor map</span>
          <h2>NGOs Around You</h2>
          <p>{radius} km radius from your current location.</p>
        </div>

        <button className="ghost" onClick={locate}>
          <Crosshair size={17} />
          Refresh location
        </button>
      </div>

      {message && <p className="notice warning">{message}</p>}

      <div className="map-layout">
        <div className="panel map-shell">
          <MapContainer center={center} zoom={12} className="bigmap">
            <RecenterMap center={center} />
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {loc && (
              <>
                <Marker position={[loc.lat, loc.lng]} icon={icon}>
                  <Popup>You are here</Popup>
                </Marker>
                <Circle center={[loc.lat, loc.lng]} radius={radius * 1000} />
              </>
            )}
            {ngos.map((ngo) => {
              const coords = getNgoCoords(ngo);
              if (!coords) return null;

              return (
                <Marker key={ngo._id || ngo.id} position={coords}>
                  <Popup>
                    <strong>{ngo.name || ngo.orgName}</strong>
                    {ngo.distanceKm ? <span> - {ngo.distanceKm} km away</span> : null}
                    {ngo.address ? <p>{ngo.address}</p> : null}
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
        <div className="ngo-directory-scroll overflow-y-auto relative scrollbar-auto">
        <aside className="panel ngo-directory ">
          <div className="section-title ">
            <MapPin size={20} />
            <div>
              <h3>Registered NGOs</h3>
              <p>{ngos.length} found in your radius.</p>
            </div>
          </div>

          <div className="ngo-list">
            {ngos.map((ngo) => (
              <div className="ngo-row" key={ngo._id || ngo.id}>
                <Users size={17} />
                <div>
                  <b>{ngo.name || ngo.orgName}</b>
                  <span>
                    {ngo.distanceKm ? `${ngo.distanceKm} km away` : ngo.address || "Registered NGO"}
                  </span>
                </div>
              </div>
            ))}
            {!ngos.length && <p className="muted">No registered NGO is inside this radius yet.</p>}
          </div>
        </aside>
        </div> 
      </div>
    </section>
  );
};

export default MapPage;
