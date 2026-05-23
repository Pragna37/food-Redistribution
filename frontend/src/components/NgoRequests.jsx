import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

const label = {
  pending: "Waiting",
  accepted: "Accepted",
  rejected: "Rejected",
  volunteer_assigned: "Volunteer assigned",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  issue_reported: "Issue reported",
  cancelled: "Cancelled",
};

export default function NgoRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/receiver/requests");
      setRequests(data.requests || data.items || []);
    } catch {
      setRequests([]);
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
          <span className="eyebrow">Requests</span>
          <h2>Food requests</h2>
          <p>Track food requests, delivery progress, and completed activity.</p>
        </div>
        <button className="ghost" onClick={load} type="button">
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="panel muted">Loading requests...</div>
      ) : requests.length === 0 ? (
        <div className="panel empty-state">
          <h3>No requests yet</h3>
          <p>Requests you submit from Food Discovery will appear here.</p>
        </div>
      ) : (
        <div className="request-list panel">
          {requests.map((request) => {
            const id = request.id || request._id;
            return (
              <Link className="request-row" to={`/requests/${id}`} key={id}>
                
                  {/* Food Image */}
                  <div className="flex-shrink-0">
                    <img
                      src={request.listing?.imageUrl}
                      alt="food"
                      className="w-32 h-32 object-cover rounded-xl border"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex flex-col gap-2 flex-1">
                    <div>
                      <span className="text-gray-500 text-sm">Food Name</span>
                      <h2 className="text-lg font-semibold text-gray-800">
                        {request.listing?.foodName ||
                          request.listing?.restaurantName}
                      </h2>
                    </div>

                    <div>
                      <span className="text-gray-500 text-sm">
                        Restaurant Name
                      </span>
                      <p className="text-gray-700">
                        {request.listing?.restaurantName}
                      </p>
                    </div>

                    <div>
                      <span className="text-gray-500 text-sm">Quantity</span>
                      <p className="text-gray-700">
                        {request.requestedQuantity} serving(s)
                        {request.listing?.foodType
                          ? ` - ${request.listing.foodType}`
                          : ""}
                      </p>
                    </div>

                    <div>
                      <span className="text-gray-500 text-sm">Date</span>
                      <p className="text-gray-700">
                        {new Date(request.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex items-center">
                    <span
                      className={`px-4 py-2 rounded-full text-sm font-semibold
      ${
        request.status === "Delivered"
          ? "bg-green-100 text-green-700"
          : request.status === "Cancelled"
            ? "bg-red-100 text-red-700"
            : "bg-yellow-100 text-yellow-700"
      }`}
                    >
                      {request.status}
                    </span>
                  </div>
                

              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}