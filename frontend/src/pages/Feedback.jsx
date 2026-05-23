import { useEffect, useState } from "react";
import { MessageSquare, Send, Star } from "lucide-react";
import api from "../api/api.js";

const Feedback = () => {
  const [delivered, setDelivered] = useState([]);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({ donationId: "", rating: 5, message: "" });
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editForm, setEditForm] = useState({ rating: 5, message: "" });

  const load = () => {
    api
      .get("/donor/donations?status=delivered")
      .then((r) => setDelivered(r.data || []))
      .catch(() => setDelivered([]));
    api
      .get("/donor/feedback")
      .then((r) => setHistory(r.data || []))
      .catch(() => setHistory([]));
  };

  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await api.post("/donor/feedback", form);
      setForm({ donationId: "", rating: 5, message: "" });
      setMessage("Feedback submitted successfully.");
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Feedback can be submitted after delivery.");
    }
  };

  const openEdit = (f) => {
    setEditingId(f._id);
    setEditForm({ rating: f.rating || 5, message: f.message || "" });
    setMessage("");
  };

  const initials = (name) => {
    if (!name) return "U";
    const parts = name.split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const cancelEdit = () => {
    setEditingId("");
    setEditForm({ rating: 5, message: "" });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editingId) return;
    try {
      await api.put(`/donor/feedback/${editingId}`, editForm);
      setMessage("Feedback updated.");
      // update local history optimistically
      setHistory((h) => h.map((item) => (item._id === editingId ? { ...item, rating: editForm.rating, message: editForm.message } : item)));
      cancelEdit();
    } catch (err) {
      console.error("Update feedback error:", err.response || err);
      setMessage(err.response?.data?.message || "Update failed");
    }
  };

  const doDelete = async (id) => {
    if (!confirm("Delete this feedback?")) return;
    // optimistic UI: remove immediately
    const prev = history;
    setHistory((h) => h.filter((x) => x._id !== id));
    if (editingId === id) cancelEdit();
    try {
      await api.delete(`/donor/feedback/${id}`);
      setMessage("Feedback deleted.");
    } catch (err) {
      console.error("Delete feedback error:", err.response || err);
      setMessage(err.response?.data?.message || "Delete failed");
      // revert
      setHistory(prev);
    }
  };

  return (
    <section className="feedback-page">
      <div className="page-hero panel">
        <div>
          <span className="eyebrow">Service feedback</span>
          <h2>Delivery Feedback</h2>
          <p>Rate completed donations so the team can improve response and delivery quality.</p>
        </div>
      </div>
      <div className="feedback-grid">
        <form className="panel donate-form feedback-form" onSubmit={submit}>
          <div className="section-title">
            <MessageSquare size={20} />
            <div>
              <h3>Submit feedback</h3>
              <p>Feedback is available for delivered donations.</p>
            </div>
          </div>

          <label>
            Donation
            <select
              required
              value={form.donationId}
              onChange={(e) => setForm({ ...form, donationId: e.target.value })}
            >
              <option value="">Select delivered donation</option>
              {delivered.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.foodName}
                </option>
              ))}
            </select>
          </label>

          <label>
            Rating
            <div className="rating-row">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  className={value <= form.rating ? "active" : ""}
                  onClick={() => setForm({ ...form, rating: value })}
                  aria-label={`${value} star rating`}
                >
                  <Star size={24} />
                </button>
              ))}
              <span>{form.rating}/5</span>
            </div>
          </label>

          <label>
            Message
            <textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share pickup, quality, or communication notes."
            />
          </label>

          {message && (
            <p className={`notice ${message.includes("submitted") || message.includes("updated") ? "" : "warning"}`}>{message}</p>
          )}

          <div className="actions">
            <button type="submit">
              <Send size={17} />
              Submit feedback
            </button>
          </div>
        </form>

        <div className="panel feedback-history">
          <div className="section-title">
            <Star size={20} />
            <div>
              <h3>Previous feedback</h3>
              <p>Your submitted ratings and notes.</p>
            </div>
          </div>

          {history.map((f) => (
            <div className="feedback-item" key={f._id}>
              {editingId === f._id ? (
                <form onSubmit={saveEdit} className="feedback-edit-form">
                  <div className="left">
                    <div className="edit-header">
                      <div className="feedback-meta">
                        <div className="avatar">{initials(f.ngoId?.orgName || f.ngoId?.name)}</div>
                        <div>
                          <b>{f.ngoId?.orgName || f.ngoId?.name || "NGO"}</b>
                          <div className="muted">{f.donationId?.foodName || "Donation"}</div>
                        </div>
                      </div>
                    </div>

                    <label>
                      Rating
                      <div className="rating-row">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            className={value <= editForm.rating ? "active" : ""}
                            onClick={() => setEditForm({ ...editForm, rating: value })}
                            aria-label={`${value} star rating`}
                          >
                            <Star size={20} />
                          </button>
                        ))}
                        <span>{editForm.rating}/5</span>
                      </div>
                    </label>
                    <div className="w-full p-2" >
                    <label>
                      Message : 
                      <textarea rows="3" cols="50" value={editForm.message} onChange={(e) => setEditForm({ ...editForm, message: e.target.value })} />
                    </label>
                    </div>
                  </div>

                  <div className="right">
                    {/* <div style={{ width: "100%", textAlign: "right" }}>
                      <div style={{ color: "#6b7280", fontSize: 13, marginBottom: 10 }}>Edit feedback</div>
                      <div style={{ fontWeight: 800, fontSize: 18 }}>{f.ngoId?.orgName || f.ngoId?.name || "NGO"}</div>
                      <div className="muted" style={{ marginTop: 6 }}>{new Date(f.createdAt).toLocaleString()}</div>
                    </div> */}
                  </div>

                  <div className="actions">
                    <button type="submit" className="btn btn-primary btn-sm">Save</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={cancelEdit}>Cancel</button>
                  </div>
                </form>
              ) : (
                <div className="feedback-view">
                  <div className="feedback-left">
                    <div className="feedback-meta">
                      {/* <div className="avatar">{initials(f.ngoId?.orgName || f.ngoId?.name)}</div> */}
                      <div>
                        <b>{f.ngoId?.orgName || f.ngoId?.name || "NGO"}</b>
                        <div className="muted">{f.donationId?.foodName || "Donation"}</div>
                        <div className="muted" style={{ marginTop: 6 }}>{new Date(f.createdAt).toLocaleString()}</div>
                      </div>
                    </div>
                    <p className="feedback-message">{f.message || "(no message)"}</p>
                  </div>
                  <div className="feedback-right">
                    <strong style={{ display: "block", textAlign: "right", marginBottom: 4 }}>{f.rating}/5</strong>
                    <div className="feedback-actions">
                      <button type="button" className="btn btn-sm" onClick={() => openEdit(f)}>Edit</button>
                      <button type="button" className="btn btn-sm" style={{ marginLeft: 6 }} onClick={() => doDelete(f._id)}>
                        <span style={{ color: '#b91c1c', fontSize: 14 }}>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {!history.length && <p className="muted">No feedback yet.</p>}
        </div>
      </div>
    </section>
  );
};

export default Feedback;
