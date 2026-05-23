import { useEffect, useState } from "react";
import api from "../api/api.js";

const NgoProfile = () => {

  const [form, setForm] =
    useState({});

  const [loading, setLoading] =
    useState(false);

  // ====================================================
  // FETCH PROFILE
  // ====================================================

  useEffect(() => {

    api.get("/profile/ngo")
      .then((res) => {
        setForm(res.data.user);
      })
      .catch(console.error);

  }, []);

  // ====================================================
  // HANDLE CHANGE
  // ====================================================

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]:
        e.target.value,
    });
  };

  // ====================================================
  // SUBMIT
  // ====================================================

  const handleSubmit =
  async (e) => {

    e.preventDefault();

    try {

      setLoading(true);

      const formData =
        new FormData();

      // ==========================================
      // TEXT FIELDS
      // ==========================================

      formData.append(
        "orgName",
        form.orgName || ""
      );

      formData.append(
        "orgType",
        form.orgType || ""
      );

      formData.append(
        "registrationNumber",
        form.registrationNumber || ""
      );

      formData.append(
        "contactPerson",
        form.contactPerson || ""
      );

      formData.append(
        "phone",
        form.phone || ""
      );

      formData.append(
        "email",
        form.email || ""
      );

      formData.append(
        "address",
        form.address || ""
      );

      formData.append(
        "city",
        form.city || ""
      );

      formData.append(
        "state",
        form.state || ""
      );

      formData.append(
        "pincode",
        form.pincode || ""
      );

      formData.append(
        "latitude",
        form.latitude || ""
      );

      formData.append(
        "longitude",
        form.longitude || ""
      );

      formData.append(
        "capacity",
        form.capacity || ""
      );

      // ==========================================
      // FILES
      // ==========================================

      if (
        form.registrationCert
      ) {

        formData.append(
          "registrationCert",
          form.registrationCert
        );
      }

      if (
        form.certificate12A
      ) {

        formData.append(
          "certificate12A",
          form.certificate12A
        );
      }

      await api.put(
        "/profile/ngo",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      alert(
        "Profile updated successfully"
      );

    } catch (err) {

      console.log(
        err.response?.data
      );

      alert(
        err.response?.data?.message ||
        "Update failed"
      );

    } finally {

      setLoading(false);
    }
  };

  // ====================================================
  // INPUT CLASS
  // ====================================================

  const inputClass =
    "w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500";

  // ====================================================
  // COMPONENT
  // ====================================================

  return (

    <div className="max-w-5xl mx-auto p-6">

      <div className="bg-white rounded-3xl shadow-lg border border-gray-200 p-8">

        <div className="mb-8">

          <h1 className="text-4xl font-bold text-[#17231c]">
            NGO Profile
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your NGO information and verification documents.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >

          {/* ================================================= */}
          {/* ORGANIZATION NAME */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Organization Name
            </label>

            <input
              name="orgName"
              placeholder="Organization Name"
              value={form.orgName || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* ORGANIZATION TYPE */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Organization Type
            </label>

            <input
              name="orgType"
              placeholder="Organization Type"
              value={form.orgType || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* REGISTRATION NUMBER */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Registration Number
            </label>

            <input
              name="registrationNumber"
              placeholder="Registration Number"
              value={form.registrationNumber || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* CONTACT PERSON */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Contact Person
            </label>

            <input
              name="contactPerson"
              placeholder="Contact Person"
              value={form.contactPerson || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* PHONE */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Phone Number
            </label>

            <input
              name="phone"
              placeholder="Phone"
              value={form.phone || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* EMAIL */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Email Address
            </label>

            <input
              name="email"
              placeholder="Email"
              value={form.email || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* CITY */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              City
            </label>

            <input
              name="city"
              placeholder="City"
              value={form.city || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* STATE */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              State
            </label>

            <input
              name="state"
              placeholder="State"
              value={form.state || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* PINCODE */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Pincode
            </label>

            <input
              name="pincode"
              placeholder="Pincode"
              value={form.pincode || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* CAPACITY */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Food Serving Capacity
            </label>

            <input
              name="capacity"
              placeholder="Capacity"
              value={form.capacity || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* LATITUDE */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Latitude
            </label>

            <input
              name="latitude"
              placeholder="Latitude"
              value={form.latitude || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* LONGITUDE */}
          {/* ================================================= */}

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Longitude
            </label>

            <input
              name="longitude"
              placeholder="Longitude"
              value={form.longitude || ""}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* ================================================= */}
          {/* ADDRESS */}
          {/* ================================================= */}

          <div className="md:col-span-2">

            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Full Address
            </label>

            <textarea
              name="address"
              placeholder="Address"
              value={form.address || ""}
              onChange={handleChange}
              className="w-full border border-gray-300 p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              rows={4}
            />
          </div>

          {/* ================================================= */}
          {/* REGISTRATION CERTIFICATE */}
          {/* ================================================= */}

          <div>

  <label className="block mb-2 text-sm font-semibold text-gray-700">
    Registration Certificate
  </label>

  <input
    type="file"
    className={inputClass}
    onChange={(e) =>
      setForm({
        ...form,
        registrationCert:
          e.target.files[0],
      })
    }
  />

  {/* ========================================= */}
  {/* EXISTING FILE LINK */}
  {/* ========================================= */}

  {form?.verification
    ?.registrationCertUrl ? (

    <a
      href={`http://localhost:5000/${form.verification.registrationCertUrl.replace(/^\/+/, "")}`}
      target="_blank"
      rel="noreferrer"
      className="inline-block mt-3 text-sm text-blue-600 underline"
    >
      View uploaded Registration Certificate
    </a>

  ) : (

    <p className="mt-3 text-sm text-gray-400">
      No registration certificate uploaded
    </p>
  )}
</div>

          {/* ================================================= */}
          {/* 12A CERTIFICATE */}
          {/* ================================================= */}

          <div>

            <label className="block mb-2 text-sm font-semibold text-gray-700">
              12A Certificate
            </label>

            <input
              type="file"
              className={inputClass}
              onChange={(e) =>
                setForm({
                  ...form,
                  certificate12A:
                    e.target.files[0],
                })
              }
            />

            {
              form?.verification
                ?.certificate12AUrl && (

                <a
                  href={`http://localhost:5000/${form.verification.certificate12AUrl.replace(/^\/+/, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block mt-3 text-sm text-blue-600 underline"
                >
                  View uploaded 12A Certificate
                </a>
              )
            }
          </div>

          {/* ================================================= */}
          {/* BUTTON */}
          {/* ================================================= */}

          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 transition text-white px-5 py-4 rounded-xl md:col-span-2 text-lg font-semibold"
          >
            {
              loading
                ? "Updating..."
                : "Update Profile"
            }
          </button>
        </form>
      </div>
    </div>
  );
};

export default NgoProfile;