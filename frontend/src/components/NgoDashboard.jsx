import { useEffect, useState } from "react";
import Navbar from "./NgoNavbar.jsx";
import api from "../api/api";
import FoodCard from "./FoodCard.jsx";
import RequestModal from "./RequestModal.jsx";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

const STATUS_LABEL = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  delivered: "Delivered",
  issue_reported: "Issue reported",
  cancelled: "Cancelled",
};

const STATUS_COLOR = {
  pending: "bg-saffron/30 text-[#8a4a12]",
  accepted: "bg-leaf/20 text-basil",
  rejected: "bg-ember/15 text-ember",
  delivered: "bg-leaf/30 text-basil",
  issue_reported: "bg-ember/15 text-ember",
  cancelled: "bg-bark/10 text-bark/70",
};

export default function NgoDashboard() {
  const {
  user,
  setUser,
} = useAuth();
  const { notifications } = useSocket();

  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const [l, r] = await Promise.all([
        api.get("/food"),
        api.get("/receiver/requests"),
      ]);

      setListings(
        Array.isArray(l.data)
          ? l.data
          : l.data.listings || []
      );

      setRequests(
        Array.isArray(r.data)
          ? r.data
          : r.data.requests || r.data.items || []
      );

    } catch (err) {

      console.error(err);

      setListings([]);
      setRequests([]);

    } finally {

      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // ======================================================
// REFRESH NGO PROFILE STATUS
// ======================================================

useEffect(() => {

  const fetchProfile =
    async () => {

      try {

        const { data } =
          await api.get(
            "/profile/ngo"
          );

        if (data?.user) {

          setUser(data.user);
        }

      } catch (err) {

        console.error(err);
      }
    };

  fetchProfile();

  // AUTO REFRESH EVERY 10 SECONDS
  const interval =
    setInterval(
      fetchProfile,
      10000
    );

  return () =>
    clearInterval(interval);

}, []);

  // ======================================================
// REMOVE ACCEPTED FOOD CARD IN REALTIME
// ======================================================

useEffect(() => {

  const handler = (e) => {

    const donationId =
      e.detail;

    // REMOVE FOOD CARD
    setListings((prev) =>
      prev.filter(
        (item) =>
          item.donationId !==
          donationId
      )
    );

    // REFRESH ACTIVE REQUESTS
    api.get("/receiver/requests")
      .then(({ data }) => {

        setRequests(
          Array.isArray(data)
            ? data
            : data.requests ||
              data.items ||
              []
        );
      })
      .catch(console.error);
  };

  window.addEventListener(
    "donationAccepted",
    handler
  );

  return () => {

    window.removeEventListener(
      "donationAccepted",
      handler
    );
  };

}, []);

  // ======================================================
  // REALTIME REQUEST REFRESH
  // ======================================================

  useEffect(() => {

    if (notifications.length) {

      api.get("/receiver/requests")
        .then(({ data }) => {

          setRequests(
            Array.isArray(data)
              ? data
              : data.requests || data.items || []
          );
        })
        .catch(() => {});
    }

  }, [notifications.length]);

  // ======================================================
  // ACTIVE REQUESTS ONLY
  // ======================================================

  const active = requests.filter(
    (r) =>
      ![
        "delivered",
        "issue_reported",
        "cancelled",
      ].includes(r.status)
  );

  return (
    <div className="min-h-screen bg-sand">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-8">

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <section className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <div className="text-sm text-bark/60">
              Welcome back
            </div>

            <h1
              className="mt-1 text-4xl font-bold"
              data-testid="dash-greeting"
            >
              {user?.orgName}
            </h1>

            <div className="mt-2 flex items-center gap-2 text-sm text-bark/60">

              <span>
                Verification Status:
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  user?.verification?.status === "approved"
                    ? "bg-leaf/20 text-basil"
                    : user?.verification?.status === "rejected"
                    ? "bg-ember/15 text-ember"
                    : "bg-saffron/20 text-[#8a4a12]"
                }`}
              >
                {user?.verification?.status || "pending"}
              </span>
            </div>
          </div>

          {/* ================================================= */}
          {/* STATS */}
          {/* ================================================= */}

          <div className="grid w-full max-w-md grid-cols-2 gap-4">

            <div className="card flex flex-col items-center justify-center px-6 py-5 text-center">
              <div className="text-3xl font-bold">
                {active.length}
              </div>

              <div className="mt-1 text-sm text-bark/60">
                Active Requests
              </div>
            </div>

            <div className="card flex flex-col items-center justify-center px-6 py-5 text-center">
              <div className="text-3xl font-bold">
                {listings.length}
              </div>

              <div className="mt-1 text-sm text-bark/60">
                Food Listings
              </div>
            </div>
          </div>
        </section>

        {/* ================================================= */}
        {/* ACTIVE REQUESTS */}
        {/* ================================================= */}

        {active.length > 0 && (
  <section className="mt-12">

    <div className="flex items-center justify-between">

      <h2 className="text-2xl font-bold">
        Active Requests
      </h2>

      <div className="text-sm text-bark/60">
        Showing latest 4 active requests
      </div>
    </div>

    <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">

      {active
        .slice(0, 4)
        .map((r) => (

        <Link
          key={r.id || r._id}
          to={`/requests/${r.id || r._id}`}
          className="card block p-6 transition-all hover:-translate-y-1 hover:shadow-xl"
        >

          <div className="flex items-start justify-between gap-4">

            <div>

              <div className="text-xl font-bold">
                {r.listing?.foodName}
              </div>

              <div className="mt-1 text-sm text-bark/60">
                {r.requestedQuantity} servings • {r.listing?.foodType}
              </div>
            </div>

            <span
              className={`badge whitespace-nowrap ${STATUS_COLOR[r.status]}`}
            >
              {STATUS_LABEL[r.status]}
            </span>
          </div>
        </Link>
      ))}
    </div>
  </section>
)}

        {/* ================================================= */}
        {/* FOOD DISCOVERY */}
        {/* ================================================= */}

        {/* <section className="mt-12">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-2xl font-bold">
                Food Discovery
              </h2>

              <p className="mt-1 text-sm text-bark/60">
                Browse nearby food donations available for request.
              </p>
            </div>

            <button
              className="btn btn-ghost text-sm"
              onClick={load}
              data-testid="refresh-listings"
            >
              ↻ Refresh
            </button>
          </div>

          {loading ? (

            <div className="mt-8 text-bark/60">
              Loading nearby food donations...
            </div>

          ) : listings.length === 0 ? (

            <div className="card mt-8 flex flex-col items-center justify-center p-10 text-center">

              <div className="text-xl font-semibold">
                No food donations available at the moment
              </div>

              <p className="mt-2 max-w-md text-sm text-bark/60">
                New donations from nearby donors will appear here automatically,
                and you’ll receive instant notifications when food becomes available.
              </p>
            </div>

          ) : (

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">

              {listings.map((item) => (

                <FoodCard
                  key={item.id || item._id}
                  item={item}
                  onRequest={setSelected}
                />
              ))}
            </div>
          )}
        </section> */}
      </main>

      {/* ================================================= */}
      {/* REQUEST MODAL */}
      {/* ================================================= */}

      {selected && (
        <RequestModal
  listing={selected}

  onClose={() => setSelected(null)}

  onCreated={(request) => {

    // REMOVE FOOD CARD IMMEDIATELY
    setListings((prev) =>
      prev.filter(
        (item) =>
          (item.id || item._id) !==
          (selected.id || selected._id)
      )
    );

    // ADD ACTIVE REQUEST
    setRequests((prev) => [
      request,
      ...prev,
    ]);

    // CLOSE MODAL
    setSelected(null);
  }}
/>
      )}
    </div>
  );
}