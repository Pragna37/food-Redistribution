import { useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  X,
  Check,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useLocation } from "react-router-dom";
import api from "../api/api.js";

const AdminCrudTable = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({});
  const [editId, setEditId] = useState(null);

  // Store the original item being edited so object fields (like donorId) are preserved
  const [editOriginal, setEditOriginal] = useState(null);

  const [ngos, setNgos] = useState([]);
  const [selectedNgos, setSelectedNgos] = useState({});
  const [assigning, setAssigning] = useState({});

  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const location = useLocation();
  const rowsPerPage = 7;

  const activeTab = location.pathname.includes("ngos")
    ? "ngos"
    : location.pathname.includes("donations")
    ? "donations"
    : location.pathname.includes("deliveries")
    ? "deliveries"
    : "donors";

  const config = {
    donors: {
      title: "Donors",
      fetchEndpoint: "/admin/users",
      editEndpoint: "/admin/users",
      deleteEndpoint: "/admin/users",
      fields: ["name", "email", "phoneNumber"],
      editableFields: ["name", "email", "phoneNumber"],
    },

    ngos: {
      title: "NGOs",
      fetchEndpoint: "/admin/ngos",
      editEndpoint: "/admin/ngos",
      deleteEndpoint: "/admin/ngos",
      fields: ["orgName", "email", "phone"],
      editableFields: ["orgName", "email", "phone"],
    },

    donations: {
      title: "Donations",
      fetchEndpoint: "/admin/donations",
      editEndpoint: "/admin/donations",
      deleteEndpoint: "/admin/donations",
      fields: [
        "foodName",
        "status",
        "donationType",
        "servesPeople",
        "donorId",
        "assignedNgo",
      ],
      editableFields: [
        "foodName",
        "status",
        "donationType",
        "servesPeople",
      ],
      readOnlyCreate: true,
    },

    deliveries: {
      title: "Assign NGO",
      fetchEndpoint: "/admin/donations",
      editEndpoint: "/admin/donations",
      deleteEndpoint: "/admin/donations",
      fields: [
        "foodName",
        "donor",
        "assignedNgo",
        "status",
      ],
      editableFields: [],
      readOnlyCreate: true,
      assignable: true,
    },
  };

  const current = config[activeTab];

  // ============================================================
  // COLUMN WIDTH — equal split based on total column count
  // ============================================================

  const colWidth = () => {
    const total = current.fields.length + 1; // +1 for actions/assign col
    const map = { 2: "w-1/2", 3: "w-1/3", 4: "w-1/4", 5: "w-1/5", 6: "w-1/6", 7: "w-[14.28%]" };
    return map[total] || "w-1/5";
  };

  // ============================================================
  // HELPERS
  // ============================================================

  const isDeliveryVisible = (d) =>
    d.status === "pending" || d.status === "matched";

  // ============================================================
  // FETCH DATA
  // ============================================================

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`${current.fetchEndpoint}?t=${Date.now()}`);

      let rows =
        res.data?.deliveries ||
        res.data?.donations ||
        res.data?.users ||
        res.data?.ngos ||
        [];

      if (activeTab === "deliveries") {
        rows = rows.filter(isDeliveryVisible);
      }

      setData(rows);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNgos = async () => {
    try {
      const res = await api.get(`/admin/ngos?t=${Date.now()}`);
      setNgos(res.data?.ngos || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    setForm({});
    setEditId(null);
    setEditOriginal(null);
    setDeleteConfirmId(null);
    setSelectedNgos({});
    setPage(1);

    if (activeTab === "deliveries") {
      fetchNgos();
    }
  }, [activeTab]);

  // ============================================================
  // NGO ASSIGN
  // ============================================================

  const handleAssignNgo = async (donationId, ngoId) => {
    if (!ngoId) return;

    setAssigning((prev) => ({ ...prev, [donationId]: true }));

    try {
      await api.patch(`/admin/donations/${donationId}/assign`, { ngoId });

      const assignedNgoObj = ngos.find((n) => (n._id || n.id) === ngoId);

      setData((prev) =>
        prev
          .map((item) =>
            (item._id || item.id) === donationId
              ? {
                  ...item,
                  assignedNgo: assignedNgoObj || { _id: ngoId, orgName: "Assigned" },
                  status: "matched",
                }
              : item
          )
          .filter(isDeliveryVisible)
      );

      setSelectedNgos((prev) => {
        const next = { ...prev };
        delete next[donationId];
        return next;
      });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to assign NGO");
    } finally {
      setAssigning((prev) => ({ ...prev, [donationId]: false }));
    }
  };

  // ============================================================
  // CRUD
  // ============================================================

  const handleUpdate = async () => {
    if (!editId) return;

    const payload = {};
    current.editableFields.forEach((f) => {
      if (form[f] !== undefined) payload[f] = form[f];
    });

    try {
      const res = await api.put(`${current.editEndpoint}/${editId}`, payload);

      const updated =
        res.data?.user ||
        res.data?.ngo ||
        res.data?.donation;

      setData((prev) =>
        prev.map((item) => {
          if ((item._id || item.id) !== editId) return item;

          // Start from original so populated object fields are preserved
          const base = editOriginal ? { ...editOriginal } : { ...item };
          const merged = { ...base, ...payload };

          if (updated) {
            return {
              ...merged,
              ...updated,
              donorId: updated.donorId || base.donorId,
              assignedNgo: updated.assignedNgo || base.assignedNgo,
            };
          }

          return merged;
        })
      );

      setForm({});
      setEditId(null);
      setEditOriginal(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`${current.deleteEndpoint}/${id}`);
      setData((prev) => prev.filter((item) => (item._id || item.id) !== id));
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteConfirmId(null);
    }
  };

  const handleEdit = (item) => {
    setForm({ ...item });
    setEditId(item._id || item.id);
    setEditOriginal({ ...item });
  };

  const handleCancelEdit = () => {
    setForm({});
    setEditId(null);
    setEditOriginal(null);
  };

  // ============================================================
  // DISPLAY HELPERS
  // ============================================================

  const getFieldValue = (item, field) => {
    if (field === "orgName") {
      return item.orgName || item.ngoDetails?.organizationName || "-";
    }

    if (field === "donorId") {
      if (item.donorId && typeof item.donorId === "object") {
        return item.donorId.name || item.donorId.email || "-";
      }
      return item.donorName || item.donorEmail || "-";
    }

    if (field === "donor") {
      if (item.donor && typeof item.donor === "object") {
        return item.donor.name || "-";
      }
      if (item.donorId && typeof item.donorId === "object") {
        return item.donorId.name || "-";
      }
      return item.donorName || "-";
    }

    if (field === "assignedNgo") {
      if (item.assignedNgo && typeof item.assignedNgo === "object") {
        return (
          item.assignedNgo.orgName ||
          item.assignedNgo.ngoDetails?.organizationName ||
          "-"
        );
      }
      return "Unassigned";
    }

    return item[field] ?? "-";
  };

  const getColumnLabel = (field) => {
    const labels = {
      foodName: "Food Name",
      donationType: "Type",
      servesPeople: "Serves",
      donorId: "Donor",
      donor: "Donor",
      assignedNgo: "Assigned NGO",
      orgName: "Org Name",
      phoneNumber: "Phone",
    };
    return labels[field] || field[0].toUpperCase() + field.slice(1);
  };

  const getFormDisplayValue = (field) => {
    const value = form[field];
    if (value !== null && typeof value === "object") {
      return getFieldValue(form, field);
    }
    if (field === "donorId") {
      return editOriginal?.donorName || editOriginal?.donorEmail || value || "";
    }
    if (field === "assignedNgo") {
      return "Unassigned";
    }
    return value ?? "";
  };

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-700",
    matched: "bg-blue-100 text-blue-700",
    picked: "bg-purple-100 text-purple-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
    pending_ngo_acceptance: "bg-orange-100 text-orange-700",
  };

  // ============================================================
  // FILTERED + PAGINATED DATA
  // ============================================================

  const filteredData = useMemo(() => {
    let rows = data;
    if (activeTab === "deliveries") {
      rows = rows.filter(isDeliveryVisible);
    }
    return rows.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search, activeTab]);

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);

  const paginatedData = filteredData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  // ============================================================
  // RENDER
  // ============================================================

  const cw = colWidth();

  return (
    <div className="p-4">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{current.title}</h2>
          <p className="text-sm text-gray-500">{filteredData.length} records</p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* EDIT FORM */}
      {editId && !current.assignable && (
        <div className="bg-white border rounded-xl p-3 mb-4 shadow-sm flex flex-wrap gap-2 items-end">
          {current.fields.map((field) => {
            const isEditable = current.editableFields?.includes(field);
            return (
              <div key={field} className="flex flex-col gap-1">
                <label className="text-[11px] text-gray-500 font-medium uppercase">
                  {getColumnLabel(field)}
                </label>
                <input
                  value={getFormDisplayValue(field)}
                  disabled={!isEditable}
                  onChange={(e) => {
                    if (!isEditable) return;
                    const currentVal = form[field];
                    if (currentVal !== null && typeof currentVal === "object") return;
                    setForm({ ...form, [field]: e.target.value });
                  }}
                  className={`border border-gray-300 rounded-lg px-3 py-2 text-sm min-w-[150px] ${
                    !isEditable
                      ? "bg-gray-100 cursor-not-allowed"
                      : "focus:outline-none focus:ring-2 focus:ring-blue-500"
                  }`}
                />
              </div>
            );
          })}

          <button
            onClick={handleUpdate}
            className="h-10 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm flex items-center gap-2"
          >
            <Check size={15} />
            Save
          </button>

          <button
            onClick={handleCancelEdit}
            className="h-10 px-4 rounded-lg border text-sm flex items-center gap-2"
          >
            <X size={15} />
            Cancel
          </button>
        </div>
      )}

      {/* TABLE */}
      <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-16 text-center text-gray-400">Loading...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              {/* table-fixed enforces equal column widths */}
              <table className="w-full text-sm table-fixed">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    {current.fields.map((f) => (
                      <th
                        key={f}
                        className={`${cw} px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase`}
                      >
                        {getColumnLabel(f)}
                      </th>
                    ))}

                    {current.assignable && (
                      <th className={`${cw} px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase`}>
                        Assign NGO
                      </th>
                    )}

                    {!current.assignable && (
                      <th className={`${cw} px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase`}>
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {paginatedData.length > 0 ? (
                    paginatedData.map((item, index) => {
                      const itemId = item._id || item.id;
                      const isEditing = editId === itemId;
                      const isAssigned = !!item.assignedNgo;
                      const isAssigning = assigning[itemId];

                      return (
                        <tr
                          key={itemId || index}
                          className={`hover:bg-gray-50 ${isEditing ? "bg-blue-50" : ""}`}
                        >
                          {current.fields.map((f) => (
                            <td
                              key={f}
                              className={`${cw} px-4 py-3 truncate`}
                            >
                              {f === "status" ? (
                                <span
                                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                    statusColors[item.status] || "bg-gray-100 text-gray-700"
                                  }`}
                                >
                                  {item.status}
                                </span>
                              ) : (
                                getFieldValue(item, f)
                              )}
                            </td>
                          ))}

                          {/* ASSIGN NGO COLUMN */}
                          {current.assignable && (
                            <td className={`${cw} px-4 py-3`}>
                              <div className="flex items-center h-10">
                                {isAssigned ? (
                                  <span className="inline-flex items-center h-10 text-xs text-blue-700 bg-blue-100 px-3 rounded-full whitespace-nowrap">
                                    ⏳ Waiting for NGO
                                  </span>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <select
                                      value={selectedNgos[itemId] || ""}
                                      onChange={(e) =>
                                        setSelectedNgos((prev) => ({
                                          ...prev,
                                          [itemId]: e.target.value,
                                        }))
                                      }
                                      className="h-10 border rounded-lg px-2 text-sm min-w-[140px]"
                                    >
                                      <option value="" disabled>
                                        Select NGO
                                      </option>
                                      {ngos.map((ngo) => {
                                        const ngoId = ngo._id || ngo.id;
                                        return (
                                          <option key={ngoId} value={ngoId}>
                                            {ngo.orgName ||
                                              ngo.ngoDetails?.organizationName ||
                                              ngo.name}
                                          </option>
                                        );
                                      })}
                                    </select>

                                    <button
                                      onClick={() =>
                                        handleAssignNgo(itemId, selectedNgos[itemId])
                                      }
                                      disabled={!selectedNgos[itemId] || isAssigning}
                                      className="h-10 px-3 text-xs rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium whitespace-nowrap"
                                    >
                                      {isAssigning ? "Assigning..." : "Assign"}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                          )}

                          {/* ACTIONS COLUMN */}
                          {!current.assignable && (
                            <td className={`${cw} px-4 py-3`}>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() =>
                                    isEditing ? handleCancelEdit() : handleEdit(item)
                                  }
                                  className="p-2 rounded-lg hover:bg-blue-50 text-blue-600"
                                >
                                  {isEditing ? <X size={15} /> : <Pencil size={15} />}
                                </button>

                                {deleteConfirmId === itemId ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={() => handleDelete(itemId)}
                                      className="px-2 py-1 text-xs rounded bg-red-600 text-white"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="px-2 py-1 text-xs rounded border"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setDeleteConfirmId(itemId)}
                                    className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={current.fields.length + 1}
                        className="text-center py-16 text-gray-400"
                      >
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {filteredData.length > rowsPerPage && (
              <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
                <p className="text-sm text-gray-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="p-2 border rounded-lg disabled:opacity-50"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="p-2 border rounded-lg disabled:opacity-50"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminCrudTable;