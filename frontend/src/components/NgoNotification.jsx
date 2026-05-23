import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { useSocket } from "../context/SocketContext";

export default function NotificationPanel({ onClose }) {

  const {
    notifications,
    markAllRead,
    setNotifications,
  } = useSocket();

  const [loadingId, setLoadingId] =
    useState(null);

  // ====================================================
  // ACCEPT ASSIGNED DONATION
  // ====================================================

  const acceptDonation =
    async (donationId) => {

      if (!donationId) return;

      setLoadingId(donationId);

      try {

        const { data } =
  await api.post(
    `/receiver/donations/${donationId}/accept-assignment`
  );

        setNotifications((prev) =>
          prev.map((item) =>

            item.donationId ===
            donationId

              ? {
                  ...item,

                  title:
                    "Donation accepted",

                  message:
                    "You accepted this donation assignment.",

                  isRead: true,
                }

              : item
          )
        );
        window.dispatchEvent(
  new CustomEvent(
    "donationAccepted",
    {
      detail: donationId,
    }
  )
);

      } catch (err) {

        console.log(err);

      } finally {

        setLoadingId(null);
      }
    };

  // ====================================================
  // DECLINE ASSIGNED DONATION
  // ====================================================

  const declineDonation =
    async (donationId) => {

      if (!donationId) return;

      setLoadingId(donationId);

      try {

        await api.post(
          `/receiver/donations/${donationId}/decline-assignment`
        );

        setNotifications((prev) =>
          prev.map((item) =>

            item.donationId ===
            donationId

              ? {
                  ...item,

                  title:
                    "Donation declined",

                  message:
                    "You declined this donation assignment.",

                  isRead: true,
                }

              : item
          )
        );

      } catch (err) {

        console.log(err);

      } finally {

        setLoadingId(null);
      }
    };

  // ====================================================
  // COMPONENT
  // ====================================================

  return (

    <div
      className="absolute right-0 mt-2 w-96 card p-0 overflow-hidden"
      data-testid="notif-panel"
    >

      {/* ============================================== */}
      {/* HEADER */}
      {/* ============================================== */}

      <div className="flex items-center justify-between border-b border-bark/10 px-4 py-3">

        <div className="font-semibold">
          Notifications
        </div>

        <button
          className="text-xs font-semibold text-ember"
          onClick={markAllRead}
          data-testid="notif-mark-all-read"
        >
          Mark all read
        </button>
      </div>

      {/* ============================================== */}
      {/* BODY */}
      {/* ============================================== */}

      <div className="max-h-96 overflow-y-auto">

        {notifications.length === 0 && (

          <div className="p-6 text-center text-sm text-bark/60">
            No notifications yet.
          </div>
        )}

        {notifications.map((notification) => {

          const id =
            notification.id ||
            notification._id;

          const donationId =
            notification.meta?.donationId ||
            notification.donationId;

          const requestId =
            notification.meta?.requestId;

          const href =
            requestId
              ? `/requests/${requestId}`
              : "/dashboard";

          return (

            <div
              key={id}
              className={`block border-b border-bark/5 px-4 py-3 hover:bg-sand/60 ${
                notification.isRead
                  ? ""
                  : "bg-saffron/10"
              }`}
              data-testid={`notif-item-${id}`}
            >

              {/* ====================================== */}
              {/* NOTIFICATION CONTENT */}
              {/* ====================================== */}

              <Link
                to={href}
                onClick={onClose}
                className="block"
              >

                <div className="flex items-center justify-between gap-3">

                  <div className="text-sm font-semibold">
                    {notification.title}
                  </div>

                  <div className="text-xs text-bark/50">

                    {new Date(
                      notification.createdAt
                    ).toLocaleTimeString(
                      [],
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </div>
                </div>

                <div className="mt-0.5 text-sm text-bark/70">
                  {notification.message}
                </div>
              </Link>

              {/* ====================================== */}
              {/* NGO ACCEPT / DECLINE ACTIONS */}
              {/* ====================================== */}

              {(
  notification.type ===
    "donation_assigned" ||

  notification.type ===
    "donation_accepted"
) && (

                <div className="flex gap-2 mt-3">

                  {/* ACCEPT */}

                  <button
                    onClick={() =>
                      acceptDonation(
                        donationId
                      )
                    }
                    disabled={
                      loadingId ===
                      donationId
                    }
                    className="flex-1 bg-green-600 hover:bg-green-700 transition text-white px-4 py-2 rounded-lg text-sm font-semibold"
                  >

                    {loadingId ===
                    donationId
                      ? "Processing..."
                      : "Accept"}
                  </button>

                  {/* DECLINE */}

                  <button
                    onClick={() =>
                      declineDonation(
                        donationId
                      )
                    }
                    disabled={
                      loadingId ===
                      donationId
                    }
                    className="flex-1 bg-red-500 hover:bg-red-600 transition text-white px-4 py-2 rounded-lg text-sm font-semibold"
                  >

                    {loadingId ===
                    donationId
                      ? "Processing..."
                      : "Decline"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}