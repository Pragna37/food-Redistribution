import { useEffect, useState } from "react";
import api from "../api/api";
import FoodCard from "./FoodCard.jsx";
import RequestModal from "./RequestModal.jsx";

export default function NgoFoodDiscovery() {
  const [listings, setListings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/food");
      setListings(data.listings || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="ngo-page">
      <div className="page-hero panel">
        <div>
          <span className="eyebrow">Food discovery</span>
          <h2>Available food listings</h2>
          <p>Review fresh donations and request the food your NGO can serve.</p>
        </div>
        <button className="ghost" onClick={load} type="button">
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="panel muted">Loading food listings...</div>
      ) : listings.length === 0 ? (
        <div className="panel empty-state">
          <h3>No food available right now</h3>
          <p>New donor submissions will appear here automatically.</p>
        </div>
      ) : (
        <div className="food-grid">
          {listings.map((item) => (
            <FoodCard key={item.id || item._id} item={{ ...item, id: item.id || item._id }} onRequest={setSelected} />
          ))}
        </div>
      )}

      {selected && (
        <RequestModal
          listing={selected}
          onClose={() => setSelected(null)}
          onCreated={() => {
            setSelected(null);
            load();
          }}
        />
      )}
    </section>
  );
}
