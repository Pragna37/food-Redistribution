import { useState } from 'react';
import  api  from '../api/api';
import { useAuth } from "../context/AuthContext";

export default function RequestModal({ listing, onClose, onCreated }) {
  const { user } = useAuth();
  const [qty, setQty] = useState(
  Math.min(
    user?.capacity || 1,
    listing.quantityServes
  )
);
  const [note, setNote] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [canSelfPickup, setCanSelfPickup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  

  async function submit() {

  setLoading(true);

  setError('');

  try {

    const { data } =
      await api.post(
        '/receiver/requests',
        {
          listingId: listing._id || listing.id,
          requestedQuantity: qty,
          note,
          urgent,
          canSelfPickup,
        }
      );

    onCreated({
  ...data.request,
  listing,
});

  } catch (err) {

    setError(
      err.response?.data?.message ||
      "Could not submit request"
    );

  } finally {

    setLoading(false);
  }
}

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-bark/40 p-4" onClick={onClose}>
      <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()} data-testid="request-modal">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl">Request from {listing.restaurantName}</h2>
          <button className="btn btn-ghost" onClick={onClose} data-testid="request-modal-close">✕</button>
        </div>
        <p className="mt-1 text-sm text-bark/60">Available for up to {listing.quantityServes} servings.</p>

        <div className="mt-3 rounded-xl bg-sand/60 p-3 text-sm">

  <div className="font-semibold">
    Donor Contact Details
  </div>

  <div className="mt-1">
    👤 {listing.donorName}
  </div>

  <div>
    📞 {listing.donorPhone}
  </div>

  <div className="break-all">
    ✉️ {listing.donorEmail}
  </div>

</div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-sm font-medium">How many servings do you need?</label>
            <input
              className="input mt-1" type="number" min="1" max={listing.quantityServes}
              value={qty} onChange={(e) => setQty(Math.max(1, Math.min(listing.quantityServes, Number(e.target.value))))}
              data-testid="request-qty"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Note (optional)</label>
            <textarea
              className="input mt-1" rows="3" placeholder="Anything the restaurant or volunteer should know…"
              value={note} onChange={(e) => setNote(e.target.value)} data-testid="request-note"
            />
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} data-testid="request-urgent" />
              Need urgently
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={canSelfPickup} onChange={(e) => setCanSelfPickup(e.target.checked)} data-testid="request-selfpickup" />
              Can pick up if needed
            </label>
          </div>
          {error && <div className="rounded-lg bg-ember/10 px-3 py-2 text-sm text-ember">{error}</div>}
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={submit} disabled={loading} data-testid="request-submit">
              {loading ? 'Submitting…' : 'Submit request'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}