import { useEffect, useState } from 'react';

import {
  Link,
  useNavigate,
  useParams
} from 'react-router-dom';

import api from '../api/api.js';

import Navbar from './NgoNavbar.jsx';

import { useSocket } from '../context/SocketContext';

// ======================================================
// DELIVERY FLOW
// ======================================================

const STEPS = [
  {
    key: 'pending',
    label: 'Request Sent',
  },

  {
    key: 'accepted',
    label: 'Accepted',
  },

  {
    key: 'delivered',
    label: 'Delivered',
  },
];

// ======================================================
// STEP INDEX
// ======================================================

function stepIndex(status) {

  const map = {

    pending: 0,

    accepted: 1,

    delivered: 2,

    issue_reported: 2,
  };

  return map[status] ?? 0;
}

export default function RequestDetails() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { notifications } =
    useSocket();

  const [req, setReq] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [confirmMode, setConfirmMode] =
    useState(null);

  const [issue, setIssue] =
    useState('');

  const [partial, setPartial] =
    useState(false);

  const [ratingR, setRatingR] =
    useState(5);

  // ======================================================
  // LOAD REQUEST
  // ======================================================

  async function load() {

    try {

      const { data } =
        await api.get(
          `/receiver/requests/${id}`
        );

      setReq(data.request);

    } catch (e) {

      setError(
        e.response?.data?.error ||
        'Failed to load'
      );

    } finally {

      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {

    if (notifications.length) {
      load();
    }

  }, [notifications.length]);

  // ======================================================
  // CONFIRM DELIVERY
  // ======================================================

  async function confirmDelivery(opts) {

    try {

      const { data } =
        await api.post(
          `/receiver/requests/${id}/confirm`,
          {
            partial,

            issue:
              opts?.issue
                ? issue
                : "",

            ratingRestaurant:
              Number(ratingR) || 0,
          }
        );

      setReq(data.request);

      setConfirmMode(null);

    } catch (err) {

      console.error(
        "CONFIRM DELIVERY ERROR =>",
        err.response?.data || err
      );

      alert(
        err.response?.data?.message ||
        "Could not confirm delivery"
      );
    }
  }

  // ======================================================
  // CANCEL REQUEST
  // ======================================================

  async function cancel() {

    if (
      !confirm(
        'Cancel this request?'
      )
    ) return;

    await api.post(
      `/receiver/requests/${id}/cancel`
    );

    navigate('/ngo/requests');
  }

  // ======================================================
  // LOADING / ERROR
  // ======================================================

  if (loading) {

    return (
      <div className="p-10 text-bark/70">
        Loading…
      </div>
    );
  }

  if (error || !req) {

    return (
      <div className="p-10 text-ember">
        {error || 'Not found'}
      </div>
    );
  }

  // ======================================================
  // STATES
  // ======================================================

  const idx =
    stepIndex(req.status);

  const canConfirm =
    req.status === "accepted";

  const isFinal =
    [
      'delivered',
      'issue_reported',
      'cancelled',
    ].includes(req.status);

  // ======================================================
  // UI
  // ======================================================

  return (

    <div className="min-h-screen">

      <Navbar />

      <main className=" max-w-4xl px-6 py-4 h-max mx-auto">

        <Link
          to="/ngo/requests"
          className="text-sm text-bark/60 hover:text-bark"
        >
          Back to requests
        </Link>

        <div className="card mt-4 p-6">

          {/* HEADER */}

          <div className="flex items-start justify-between gap-3">

            <div>

              <h1 className="text-3xl">
                {req.listing?.foodName}
              </h1>

              <div className="mt-1 text-sm text-bark/60 pl-4">

                {req.requestedQuantity}
                {' '}
                servings
                {' · '}
                {req.listing?.foodType}
                {' · '}
                {req.listing?.distanceKm}
                {' '}
                km away

              </div>
            </div>

            {req.urgent && (

              <span className="badge badge-nonveg">
                Urgent
              </span>
            )}
          </div>

          {/* TIMELINE */}

          <ol className="mt-8 grid grid-cols-3 gap-2 text-center text-xs">

            {STEPS.map((s, i) => (

              <li
                key={s.key}
                data-testid={`step-${s.key}`}
              >

                <div
                  className={`mx-auto mb-4 h-8 w-8 rounded-full flex items-center justify-center font-bold ${
                    i <= idx
                      ? 'bg-ember text-cream'
                      : 'bg-bark/10 text-bark/40'
                  }`}
                >
                  {i + 1}
                </div>

                <div
                  className={
                    i <= idx
                      ? 'font-semibold text-bark'
                      : 'text-bark/50'
                  }
                >
                  {s.label}
                </div>
              </li>
            ))}
          </ol>

          {/* NOTE */}

          {req.note && (

            <div className="mt-6 text-sm">

              <div className="font-semibold pl-5">
                Your note
              </div>

              <div className="text-bark/70 pl-5">
                {req.note}
              </div>
            </div>
          )}

          {/* ACTIONS */}

          {!isFinal && (

            <div className="mt-8 flex flex-wrap gap-2">

              {canConfirm && (
                <>
                  <button
                    className="btn btn-primary"
                    onClick={() =>
                      setConfirmMode(
                        'delivered'
                      )
                    }
                    data-testid="confirm-delivery-btn"
                  >
                    Confirm delivery
                  </button>

                  {/* <button
                    className="btn btn-outline"
                    onClick={() =>
                      setConfirmMode(
                        'issue'
                      )
                    }
                    data-testid="report-issue-btn"
                  >
                    Report issue
                  </button> */}
                </>
              )}

              <button
                className="btn btn-ghost text-ember"
                onClick={cancel}
                data-testid="cancel-btn"
              >
                Cancel request
              </button>
            </div>
          )}

          {/* DELIVERED */}

          {req.status === 'delivered' && (

            <div
              className="mt-8 card bg-leaf/10 p-4 text-basil"
              data-testid="delivered-banner"
            >

              ✅ Delivered on
              {' '}
              {new Date(
                req.delivery?.confirmedAt
              ).toLocaleString()}

              {req.delivery?.partial &&
                ' · Partial delivery accepted'}

              {req.delivery?.ratingRestaurant && (

                <div className="mt-1 text-sm">

                  Restaurant Rating:
                  {' '}
                  {req.delivery.ratingRestaurant}
                  ★

                </div>
              )}
            </div>
          )}

          {/* ISSUE */}

          {req.status === 'issue_reported' && (

            <div
              className="mt-8 card bg-ember/10 p-4 text-ember"
              data-testid="issue-banner"
            >

              ⚠️ Issue reported:
              {' '}
              {req.delivery?.issue}

            </div>
          )}
        </div>

        {/* ====================================================== */}
        {/* CONFIRM MODAL */}
        {/* ====================================================== */}

        {confirmMode && (

          <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-bark/40 p-4"
            onClick={() =>
              setConfirmMode(null)
            }
          >

            <div
              className="card w-full max-w-md p-6"
              onClick={(e) =>
                e.stopPropagation()
              }
              data-testid="confirm-modal"
            >

              <h2 className="text-2xl">

                {confirmMode === 'issue'
                  ? 'Report an issue'
                  : 'Confirm delivery'}

              </h2>

              {confirmMode === 'issue' && (

                <textarea
                  className="input mt-4"
                  rows="3"
                  placeholder="What went wrong?"
                  value={issue}
                  onChange={(e) =>
                    setIssue(
                      e.target.value
                    )
                  }
                  data-testid="issue-text"
                />
              )}

              {/* <label className="mt-3 inline-flex items-center gap-2 text-sm">

                <input
                  type="checkbox"
                  checked={partial}
                  onChange={(e) =>
                    setPartial(
                      e.target.checked
                    )
                  }
                  data-testid="partial-checkbox"
                />

                Accept partial delivery
              </label> */}

              <div className="mt-4">

                <div className="text-sm font-medium">
                  Rate restaurant
                </div>

                <StarPicker
                  value={ratingR}
                  onChange={setRatingR}
                  testid="rate-restaurant"
                />
              </div>

              <div className="mt-6 flex justify-end gap-2">

                <button
                  className="btn btn-outline"
                  onClick={() =>
                    setConfirmMode(null)
                  }
                >
                  Cancel
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() =>
                    confirmDelivery({
                      issue:
                        confirmMode ===
                        'issue',
                    })
                  }
                  data-testid="confirm-submit"
                >

                  {confirmMode === 'issue'
                    ? 'Submit report'
                    : 'Confirm'}

                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ======================================================
// STAR PICKER
// ======================================================

function StarPicker({
  value,
  onChange,
  testid
}) {

  return (

    <div
      className="mt-1 flex gap-1"
      data-testid={testid}
    >

      {[1, 2, 3, 4, 5].map((n) => (

        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={`text-2xl ${
            n <= value
              ? 'text-saffron'
              : 'text-bark/20'
          }`}
          data-testid={`${testid}-${n}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}