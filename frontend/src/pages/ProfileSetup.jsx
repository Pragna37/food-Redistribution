import { useEffect, useState } from "react";
import { MapPin, Save, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const ProfileSetup = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    donorName: user?.name || "",
    phoneNumber: user?.phoneNumber || "",
    gender: user?.gender || "",
    age: user?.age || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [location, setLocation] = useState(null);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(!user?.profileSetupCompleted);
  const [original, setOriginal] = useState(null);

  useEffect(() => {
    // re-fetch profile whenever auth `user` changes (handles relogin)
    if (!user) return;

    api
      .get("/donor/profile")
      .then(({ data }) => {
        if (!data) return;

        setLocation(data.location || null);
        const snapshot = {
          donorName: data.donorName || form.donorName,
          phoneNumber: data.phoneNumber || form.phoneNumber,
          address: data.address || "",
          city: data.city || "",
          state: data.state || "",
          pincode: data.pincode || "",
          gender: data.gender || user?.gender || "",
          age: data.age || user?.age || "",
        };

        setOriginal(snapshot);
        setForm((current) => ({ ...current, ...snapshot }));
      })
      .catch((err) => {
        console.error("Failed to load donor profile:", err?.response || err);
        setMessage("Failed to load profile");
      });
  }, [user]);

  const fetchLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      (p) => {
        setLocation({
          type: "Point",
          coordinates: [p.coords.longitude, p.coords.latitude],
        });
        setMessage("Location updated from your device.");
      },
      () => setMessage("Please allow location access to update your profile location.")
    );
  };

  useEffect(fetchLocation, []);

  const save = async (e) => {
    e.preventDefault();

    try {
      await api.put("/donor/profile", {
        ...form,
        age: form.age ? Number(form.age) : undefined,
        location,
      });

      // Re-fetch saved profile to ensure UI matches DB
      const { data: saved } = await api.get("/donor/profile");
      if (saved) {
        const snapshot2 = {
          donorName: saved.donorName || form.donorName,
          phoneNumber: saved.phoneNumber || form.phoneNumber,
          address: saved.address || "",
          city: saved.city || "",
          state: saved.state || "",
          pincode: saved.pincode || "",
          gender: saved.gender || form.gender,
          age: saved.age || form.age,
        };

        setOriginal(snapshot2);
        setForm((cur) => ({ ...cur, ...snapshot2 }));
        setLocation(saved.location || location);
      }

      const next = {
        ...user,
        name: form.donorName,
        phoneNumber: form.phoneNumber,
        gender: form.gender,
        age: form.age ? Number(form.age) : undefined,
        profileSetupCompleted: true,
      };

      updateUser(next);
      setMessage("Profile saved successfully.");
      setEditing(false);

      // If this was the initial setup, navigate to dashboard
      if (!user?.profileSetupCompleted) {
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Failed to save donor profile:", err?.response || err);
      setMessage(err.response?.data?.message || "Failed to save profile");
    }
  };

  const cancelEdit = () => {
    if (original) setForm((cur) => ({ ...cur, ...original }));
    setEditing(false);
  };

  const skip = async () => {
    const { data } = await api.patch("/donor/profile/skip");
    updateUser(data.user);
    navigate("/");
  };

  return (
    <section className="profile-page">
      <div className="profile-hero panel">
        <div className="section-title">
          <UserRound size={22} />
          <div>
            <span className="eyebrow">Donor profile</span>
            <h2>Keep your pickup details ready</h2>
            <p>Update your contact details and saved location for faster donations.</p>
          </div>
        </div>
      </div>

      <div className="panel donate-form profile-form">
        <div className="profile-actions" style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          {user?.profileSetupCompleted && !editing && (
            <button className="ghost" onClick={() => setEditing(true)}>
              Edit profile
            </button>
          )}
        </div>

        <form onSubmit={save}>
        <div className="grid">
          <label>
            Name
            <input
              value={form.donorName}
              onChange={(e) => setForm({ ...form, donorName: e.target.value })}
              disabled={!editing}
            />
          </label>
          <label>
            Phone
            <input
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              disabled={!editing}
              type="number"
            />
          </label>
          <label>
            Gender
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              disabled={!editing}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer-not-to-say">Prefer not to say</option>
            </select>
          </label>
          <label>
            Age
            <input
              type="number"
              min="13"
              max="120"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              disabled={!editing}
            />
          </label>
          <label>
            Address
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              disabled={!editing}
            />
          </label>
          <label>
            City
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              disabled={!editing}
            />
          </label>
          <label>
            State
            <input
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              disabled={!editing}
            />
          </label>
          <label>
            Pincode
            <input
            type="number"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              disabled={!editing}
            />
          </label>
        </div>

        <div className="location-strip mt-4">
          <MapPin size={18} />
          <span>
            {location?.coordinates?.length === 2
              ? `Saved location: ${location.coordinates[1].toFixed(5)}, ${location.coordinates[0].toFixed(5)}`
              : "No saved live location yet."}
          </span>
          <button type="button" className="ghost" onClick={fetchLocation} disabled={!editing}>
            Fetch location
          </button>
        </div>
        <div style={{ minHeight: 24, marginTop: 8 }}>
        {message && <p className="notice">{message}</p>}
        </div>

        <div className="actions mt-4" style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          {editing ? (
            <>
              <button type="submit">
                <Save size={17} />
                Save profile
              </button>
              <button className="ghost" type="button" onClick={cancelEdit}>
                Cancel
              </button>
            </>
          ) : (
            <button className="ghost" type="button" onClick={skip}>
              Skip
            </button>
          )}
        </div>
      </form>
      </div>
    </section>
  );
};

export default ProfileSetup;
