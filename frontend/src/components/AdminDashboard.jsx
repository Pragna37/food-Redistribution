import {
  Users,
  Building2,
  Package,
  BarChart3,
  Clock,
  XCircle,
} from "lucide-react";

import React, {
  useEffect,
  useState,
} from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import L from "leaflet";

import api from "../api/api.js";

import StatusPill from "./StatusPill.jsx";

// ======================================================
// LEAFLET ICON FIX
// ======================================================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ======================================================
// NGO COORDINATES
// ======================================================

const getNgoCoords = (ngo) => {
  const coordinates =
    ngo.location?.coordinates;

  if (
    coordinates?.length === 2
  ) {
    return [
      coordinates[1],
      coordinates[0],
    ];
  }

  if (
    ngo.latitude != null &&
    ngo.longitude != null
  ) {
    return [
      ngo.latitude,
      ngo.longitude,
    ];
  }

  return null;
};

// ======================================================
// COMPONENT
// ======================================================

const AdminDashboard = () => {

  const [stats, setStats] =
    useState({
      donors: 0,
      ngos: 0,
      donations: 0,
      completed: 0,
    });

  const [donations, setDonations] =
    useState([]);

  const [ngos, setNgos] =
    useState([]);

  const [pendingNgos, setPendingNgos] =
    useState([]);

  const [report, setReport] =
    useState(null);

  // ======================================================
  // FETCH DATA
  // ======================================================

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard =
    async () => {

      try {

        const [
          statsRes,
          donationsRes,
          ngosRes,
          pendingRes,
          reportRes,
        ] = await Promise.all([
          api.get("/admin/stats"),
          api.get("/admin/donations"),
          api.get("/admin/ngos"),
          api.get("/admin/ngos/pending"),
          api.get("/admin/reports/generate"),
        ]);

        setStats(
          statsRes.data?.stats ||
            statsRes.data ||
            {}
        );

        setDonations(
          donationsRes.data?.donations ||
            []
        );

        setNgos(
          ngosRes.data?.ngos || []
        );

        setPendingNgos(
          pendingRes.data?.ngos ||
            []
        );

        setReport(
          reportRes.data?.report ||
            null
        );

      } catch (err) {

        console.error(
          "Dashboard fetch failed:",
          err
        );
      }
    };

  // ======================================================
  // APPROVE NGO
  // ======================================================

  const approveNgo = async (id) => {
  try {

    await api.patch(
      `/admin/ngos/${id}/approve`
    );

    setPendingNgos((prev) =>
      prev.filter(
        (n) =>
          (n.id || n._id) !== id
      )
    );

  } catch (err) {
    console.error(err);
  }
};

  // ======================================================
  // REJECT NGO
  // ======================================================

  const rejectNgo = async (id) => {
  try {

    await api.patch(
      `/admin/ngos/${id}/reject`
    );

    setPendingNgos((prev) =>
      prev.filter(
        (n) =>
          (n.id || n._id) !== id
      )
    );

  } catch (err) {
    console.error(err);
  }
};

  // ======================================================
  // STATS
  // ======================================================

  const statCards = [
    [
      "Donors",
      stats.donors,
      Users,
    ],

    [
      "Approved NGOs",
      stats.ngos,
      Building2,
    ],

    [
      "Total Donations",
      stats.donations,
      Package,
    ],

    [
      "Completed",
      stats.completed,
      BarChart3,
    ],
  ];
const deleteDonation =
  async (id) => {

    try {

      await api.delete(
        `/admin/donations/${id}`
      );

      setDonations((prev) =>
        prev.filter(
          (d) =>
            (d._id || d.id) !== id
        )
      );

    } catch (err) {

      console.error(err);
    }
  };
  const deleteNgo =
  async (id) => {

    try {

      await api.delete(
        `/admin/ngos/${id}`
      );

      setNgos((prev) =>
        prev.filter(
          (n) =>
            (n._id || n.id) !== id
        )
      );

    } catch (err) {

      console.error(err);
    }
  };
  const updateDonation =
  async (id, data) => {

    try {

      const res =
        await api.put(
          `/admin/donations/${id}`,
          data
        );

      setDonations((prev) =>
        prev.map((d) =>
          (d._id || d.id) === id
            ? res.data.donation
            : d
        )
      );

    } catch (err) {

      console.error(err);
    }
  };
  const updateNgo =
  async (id, data) => {

    try {

      const res =
        await api.put(
          `/admin/ngos/${id}`,
          data
        );

      setNgos((prev) =>
        prev.map((n) =>
          (n._id || n.id) === id
            ? res.data.ngo
            : n
        )
      );

    } catch (err) {

      console.error(err);
    }
  };

  return (
    <section className="stack">

      {/* ================================================== */}
      {/* STATS */}
      {/* ================================================== */}

      <div className="stats">

        {statCards.map(
          (
            [label, value, Icon],
            index
          ) => (
            <div
              className="stat"
              key={`${label}-${index}`}
            >
              <Icon />

              <span>{label}</span>

              <b>{value ?? 0}</b>
            </div>
          )
        )}
      </div>

      {/* ================================================== */}
      {/* REPORT */}
      {/* ================================================== */}

      {report && (
        <div className="stats">

          {[
            [
              "Pending",
              report.pending,
              Clock,
            ],

            // [
            //   "Cancelled",
            //   report.cancelled,
            //   XCircle,
            // ],
          ].map(
            (
              [label, value, Icon],
              index
            ) => (
              <div
                className="stat"
                key={`${label}-${index}`}
              >
                <Icon />

                <span>{label}</span>

                <b>{value ?? 0}</b>
              </div>
            )
          )}
        </div>
      )}

      {/* ================================================== */}
      {/* PENDING NGO APPROVALS */}
      {/* ================================================== */}

      <div className="panel">

        <h2>
          Pending NGO Approvals

          {pendingNgos.length >
            0 && (
            <span className="badge">
              {pendingNgos.length}
            </span>
          )}
        </h2>

        {pendingNgos.map((ngo, index) => {

  const ngoId = ngo.id || ngo._id;

  return (
    <div
      className="row"
      key={ngoId || index}
    >
      <div>
        <b>
          {ngo.orgName ||
            ngo.ngoDetails?.organizationName ||
            ngo.name}
        </b>

        <small>{ngo.email}</small>
      </div>

      <div
        style={{
          display: "flex",
          gap: "0.5rem",
        }}
      >
        <button
          className="btn-sm success"
          onClick={() =>
            approveNgo(ngoId)
          }
        >
          Approve
        </button>

        <button
          className="btn-sm danger"
          onClick={() =>
            rejectNgo(ngoId)
          }
        >
          Reject
        </button>
      </div>
    </div>
  );
})}

        {!pendingNgos.length && (
          <p className="muted">
            No pending approvals.
          </p>
        )}
      </div>

    
      {/* DONATIONS */}
      {/* ================================================== */}

      {/* <div className="panel">

        <h2>
          All Donations

          <span className="badge">
            {donations.length}
          </span>
        </h2>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            marginTop: "1rem",
          }}
        >

          {donations.map(
            (d, index) => (
              <div
                key={
                  d._id ||
                  d.id ||
                  index
                }
                style={{
                  padding: "1rem",
                  border:
                    "1px solid #e5e5e5",
                  borderRadius:
                    "14px",
                  background:
                    "#fff",
                }}
              >

                <div
                  style={{
                    display: "flex",
                    justifyContent:
                      "space-between",
                    alignItems:
                      "flex-start",
                    gap: "1rem",
                    flexWrap: "wrap",
                  }}
                >

                  <div>

                    <h3
                      style={{
                        margin: 0,
                        marginBottom:
                          "0.5rem",
                      }}
                    >
                      {d.foodName}
                    </h3>

                    <p>
                      <strong>
                        Quantity:
                      </strong>{" "}
                      {d.quantity ||
                        "N/A"}
                    </p>

                    <p>
                      <strong>
                        Donor:
                      </strong>{" "}
                      {d.donorId
                        ?.name ||
                        "Unknown"}
                    </p>

                    <p>
                      <strong>
                        Assigned NGO:
                      </strong>{" "}
                      {d.assignedNgo
                        ?.orgName ||
                        "Unassigned"}
                    </p>
                  </div>

                  <StatusPill
                    status={d.status}
                  />
                </div>
              </div>
            )
          )}

          {!donations.length && (
            <p className="muted">
              No donations found.
            </p>
          )}
        </div>
      </div> */}
    </section>
  );
};

export default AdminDashboard;