import { useState } from "react";
import api from "../api/api";
import { useSocket } from "../context/SocketContext";

export default function NgoNotificationsPage() {

  const {
    notifications,
    markAllRead,
    setNotifications,
  } = useSocket();

  const [accepting, setAccepting] =
    useState({});

  const acceptDonation =
    async (notification) => {

      const notifId =
        notification.id ||
        notification._id;

      const donationId =
        notification.meta?.donationId ||
        notification.donationId;

      if (!donationId) return;

      setAccepting((prev) => ({
        ...prev,
        [notifId]: true,
      }));

      try {

        await api.post(
          `/receiver/donations/${donationId}/accept-assignment`
        );

        setNotifications((prev) =>
          prev.map((item) => {

            const itemId =
              item.id || item._id;

            const itemDonationId =
              item.meta?.donationId ||
              item.donationId;

            if (
              itemDonationId === donationId
            ) {
              return {
                ...item,

                type:
                  "donation_accepted_done",

                title:
                  "Donation accepted ✅",

                message:
                  "You accepted this donation.",

                isRead: true,
              };
            }

            return item;
          })
        );

      } catch (err) {

        alert(
          err.response?.data?.message ||
          "Failed to accept donation"
        );

      } finally {

        setAccepting((prev) => ({
          ...prev,
          [notifId]: false,
        }));
      }
    };

  return (
    <section className="ngo-page">

      <div className="page-hero panel">

        <div>
          <span className="eyebrow">
            Notifications
          </span>

          <h2>
            NGO notification center
          </h2>

          <p>
            Nearby donations,
            request updates,
            and admin messages
            appear here.
          </p>
        </div>

        <button
          className="ghost"
          onClick={markAllRead}
          type="button"
        >
          Mark all read
        </button>
      </div>

      <div className="panel notification-list-page">

        {notifications.map(
          (notification) => {

            const id =
              notification.id ||
              notification._id;

            const canAccept =
              notification.type ===
                "donation_assigned" ||
              notification.type ===
                "donation_accepted";

            const isAccepting =
              accepting[id];

            return (
              <article
                className="notification-row-page"
                key={id}
              >

                <div>
                  <b>
                    {notification.title}
                  </b>

                  <p>
                    {notification.message}
                  </p>

                  <span>
                    {new Date(
                      notification.createdAt
                    ).toLocaleString()}
                  </span>
                </div>

                {canAccept && (
                  <button
                    className="ghost"
                    onClick={() =>
                      acceptDonation(
                        notification
                      )
                    }
                    disabled={isAccepting}
                    type="button"
                  >
                    {isAccepting
                      ? "Accepting…"
                      : "Accept donation"}
                  </button>
                )}

                {!canAccept &&
                  notification.type ===
                    "donation_accepted_done" && (

                  <span
                    className="muted"
                    style={{
                      fontSize: "0.85rem",
                      color: "green",
                    }}
                  >
                    ✅ Accepted
                  </span>
                )}
              </article>
            );
          }
        )}

        {!notifications.length && (
          <p className="muted">
            No notifications yet.
          </p>
        )}
      </div>
    </section>
  );
}