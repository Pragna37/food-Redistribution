import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Crosshair } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

// ======================================================
// FIELD COMPONENT
// ======================================================

const Field = ({ label, children }) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-semibold text-[#14532d]">
      {label}
    </label>

    {children}
  </div>
);

const Signup = () => {

  const { signup } = useAuth();

  const navigate = useNavigate();

  const [role, setRole] =
    useState("donor");

  const [form, setForm] =
    useState({

      // COMMON
      email: "",
      password: "",

      // DONOR
      name: "",
      phoneNumber: "",
      gender: "",
      age: "",

      // NGO
      orgName: "",
      orgType: "NGO",
      registrationNumber: "",
      contactPerson: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      latitude: "",
      longitude: "",
      capacity: "",

      // DOCUMENTS
      registrationCert: null,
      certificate12A: null,
    });

  const [error, setError] =
    useState("");

  const [locationMessage,
    setLocationMessage] =
    useState("");

  // ======================================================
  // HANDLE CHANGE
  // ======================================================

  const handleChange = (e) => {

    const {
      name,
      value,
      files
    } = e.target;

    // FIXED FOCUS ISSUE HERE
    setForm((prev) => ({
      ...prev,
      [name]:
        files
          ? files[0]
          : value,
    }));
  };

  // ======================================================
  // FETCH LOCATION
  // ======================================================

  const fetchLocation = () => {

    setLocationMessage("");

    navigator.geolocation?.getCurrentPosition(

      (position) => {

        setForm((current) => ({
          ...current,

          latitude: String(
            position.coords.latitude
          ),

          longitude: String(
            position.coords.longitude
          ),
        }));

        setLocationMessage(
          "Location fetched successfully."
        );
      },

      () =>
        setLocationMessage(
          "Please allow location access."
        )
    );
  };

  useEffect(() => {

    if (
      role === "receiver" &&
      !form.latitude &&
      !form.longitude
    ) {
      fetchLocation();
    }

  }, [role]);

  // ======================================================
  // SUBMIT
  // ======================================================

  const submit = async (e) => {

    e.preventDefault();

    try {

      setError("");

      // ==================================================
      // DONOR SIGNUP
      // ==================================================

      if (role === "donor") {

        await signup({

          role,

          name: form.name,

          email: form.email,

          password:
            form.password,

          phoneNumber:
            form.phoneNumber,

          gender:
            form.gender,

          age:
            form.age
              ? Number(form.age)
              : undefined,
        });
      }

      // ==================================================
      // NGO SIGNUP
      // ==================================================

      else {

        const fd =
          new FormData();

        fd.append(
          "role",
          "receiver"
        );

        fd.append(
          "orgName",
          form.orgName
        );

        fd.append(
          "orgType",
          form.orgType
        );

        fd.append(
          "registrationNumber",
          form.registrationNumber
        );

        fd.append(
          "contactPerson",
          form.contactPerson
        );

        fd.append(
          "phone",
          form.phone
        );

        fd.append(
          "email",
          form.email
        );

        fd.append(
          "password",
          form.password
        );

        fd.append(
          "address",
          form.address
        );

        fd.append(
          "city",
          form.city
        );

        fd.append(
          "state",
          form.state
        );

        fd.append(
          "pincode",
          form.pincode
        );

        fd.append(
          "latitude",
          Number(form.latitude)
        );

        fd.append(
          "longitude",
          Number(form.longitude)
        );

        fd.append(
          "capacity",
          Number(form.capacity)
        );

        // ==========================================
        // DOCUMENTS
        // ==========================================

        if (
          form.registrationCert
        ) {

          fd.append(
            "registrationCert",
            form.registrationCert
          );
        }

        if (
          form.certificate12A
        ) {

          fd.append(
            "certificate12A",
            form.certificate12A
          );
        }

        await signup(
          fd,
          true
        );
      }

      navigate("/login");

    } catch (err) {

      setError(

        err.response?.data
          ?.message ||

        "Signup failed"
      );
    }
  };

  // ======================================================
  // INPUT CLASS
  // ======================================================

  const inputCls =
    "w-full border border-green-200 bg-white rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[rgba(23,35,28,0.08)] focus:border-transparent transition";

  // ======================================================
  // COMPONENT
  // ======================================================

  return (

    <div
      className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{
        background:
          "linear-gradient(135deg, #e8f5ee 0%, #f4fbf6 50%, #dff3e7 100%)",
      }}
    >
      <form
        onSubmit={submit}
        className="w-full max-w-5xl rounded-[32px] border border-green-100 bg-white/90 backdrop-blur-sm shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-8 md:p-10"
      >

        {/* ================================================= */}
        {/* TITLE */}
        {/* ================================================= */}

        <div className="text-center mb-8">

          <h1 className="text-4xl font-black text-[#14532d]">
            Create Account
          </h1>

          <p className="text-gray-500 mt-2">
            Join the food redistribution network
          </p>
        </div>

        {/* ================================================= */}
        {/* ROLE SWITCH */}
        {/* ================================================= */}

        <div className="mb-8 flex rounded-2xl overflow-hidden border border-green-200 bg-green-50">

          <button
            type="button"
            onClick={() =>
              setRole("donor")
            }
            className={`flex-1 py-4 font-semibold transition ${
              role === "donor"
                ? "bg-[#198754] text-white shadow-md"
                : "bg-transparent text-[#14532d]"
            }`}
          >
            Donor
          </button>

          <button
            type="button"
            onClick={() =>
              setRole("receiver")
            }
            className={`flex-1 py-4 font-semibold transition ${
              role === "receiver"
                ? "bg-[rgba(23,35,28,0.08)] text-[#17231c] shadow-md"
                : "bg-transparent text-[#14532d]"
            }`}
          >
            NGO / Receiver
          </button>
        </div>

        {/* ================================================= */}
        {/* DONOR FORM */}
        {/* ================================================= */}

        {role === "donor" && (

          <div className="grid md:grid-cols-2 gap-5">

            <Field label="Full Name">
              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                required
                value={form.name}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Phone Number">
              <input
                type="text"
                name="phoneNumber"
                placeholder="+91 XXXXX XXXXX"
                required
                value={form.phoneNumber}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Email">
              <input
                type="email"
                name="email"
                placeholder="Enter email"
                required
                value={form.email}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Password">
              <input
                type="password"
                name="password"
                placeholder="Minimum 6 characters"
                minLength="6"
                required
                value={form.password}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Gender">
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className={inputCls}
              >
                <option value="">
                  Select Gender
                </option>

                <option value="male">
                  Male
                </option>

                <option value="female">
                  Female
                </option>

                <option value="other">
                  Other
                </option>

                <option value="prefer-not-to-say">
                  Prefer not to say
                </option>
              </select>
            </Field>

            <Field label="Age">
              <input
                type="number"
                min="13"
                max="120"
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="Enter age"
                className={inputCls}
              />
            </Field>
          </div>
        )}

        {/* ================================================= */}
        {/* NGO FORM */}
        {/* ================================================= */}

        {role === "receiver" && (

          <div className="grid md:grid-cols-2 gap-5">

            <Field label="Organization Name">
              <input
                type="text"
                name="orgName"
                placeholder="Organization name"
                required
                value={form.orgName}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Organization Type">
              <select
                name="orgType"
                value={form.orgType}
                onChange={handleChange}
                className={inputCls}
              >
                <option value="NGO">
                  NGO
                </option>

                <option value="Shelter">
                  Shelter
                </option>

                <option value="Food Bank">
                  Food Bank
                </option>

                <option value="Community Kitchen">
                  Community Kitchen
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </Field>

            <Field label="Registration Number">
              <input
                type="text"
                name="registrationNumber"
                placeholder="Registration Number"
                required
                value={form.registrationNumber}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Contact Person">
              <input
                type="text"
                name="contactPerson"
                placeholder="Contact Person"
                required
                value={form.contactPerson}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Phone Number">
              <input
                type="text"
                name="phone"
                placeholder="+91 XXXXX XXXXX"
                required
                value={form.phone}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Email">
              <input
                type="email"
                name="email"
                placeholder="Organization email"
                required
                value={form.email}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Password">
              <input
                type="password"
                name="password"
                placeholder="Minimum 6 characters"
                required
                minLength="6"
                value={form.password}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Capacity">
              <input
                type="number"
                name="capacity"
                placeholder="People supported"
                required
                value={form.capacity}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <div className="md:col-span-2">
              <Field label="Address">
                <textarea
                  name="address"
                  placeholder="Enter full address"
                  required
                  rows={3}
                  value={form.address}
                  onChange={handleChange}
                  className={inputCls}
                />
              </Field>
            </div>

            <Field label="City">
              <input
                type="text"
                name="city"
                placeholder="City"
                required
                value={form.city}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="State">
              <input
                type="text"
                name="state"
                placeholder="State"
                required
                value={form.state}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Pincode">
              <input
                type="text"
                name="pincode"
                placeholder="Pincode"
                required
                value={form.pincode}
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Latitude">
              <input
                type="number"
                step="any"
                name="latitude"
                value={form.latitude}
                placeholder="Latitude"
                required
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            <Field label="Longitude">
              <input
                type="number"
                step="any"
                name="longitude"
                value={form.longitude}
                placeholder="Longitude"
                required
                onChange={handleChange}
                className={inputCls}
              />
            </Field>

            {/* LOCATION BUTTON */}

            <div className="md:col-span-2">

              <button
                type="button"
                onClick={fetchLocation}
                className="inline-flex items-center gap-2 rounded-xl border border-[#198754] bg-[#198754]/10 px-5 py-3 font-semibold text-[#14532d] hover:bg-[#198754]/20 transition"
              >
                <Crosshair size={18} />
                Fetch Current Location
              </button>

              {locationMessage && (

                <p className="mt-2 text-sm text-gray-600">
                  {locationMessage}
                </p>
              )}
            </div>

            {/* DOCUMENTS */}

            <div className="md:col-span-2 mt-2">

              <div className="rounded-3xl border border-green-100 bg-green-50/50 p-6">

                <div className="mb-5">

                  <h3 className="text-xl font-bold text-[#14532d]">
                    Verification Documents
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Upload NGO verification documents
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-5">

                  {/* REGISTRATION CERTIFICATE */}

                  <div className="rounded-2xl border border-green-100 bg-white p-4">

                    <label className="block text-sm font-semibold text-[#14532d] mb-2">
                      Registration Certificate
                    </label>

                    <label
                      className={`
                        flex flex-col items-center justify-center
                        border-2 border-dashed rounded-2xl
                        p-6 cursor-pointer transition
                        ${
                          form.registrationCert
                            ? "border-[#198754] bg-green-50"
                            : "border-green-200 hover:border-[#198754]"
                        }
                      `}
                    >

                      <input
                        type="file"
                        name="registrationCert"
                        accept=".pdf,.jpg,.jpeg,.png"
                        required
                        onChange={handleChange}
                        className="hidden"
                      />

                      <div className="text-center">

                        <div className="text-4xl mb-2">
                          📄
                        </div>

                        <p className="font-semibold text-[#14532d]">
                          Click to upload
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          PDF, JPG, PNG
                        </p>

                        {form.registrationCert && (

                          <div className="mt-4 rounded-lg bg-green-100 px-3 py-2 text-sm text-green-700">
                            ✅ {form.registrationCert.name}
                          </div>
                        )}
                      </div>
                    </label>
                  </div>

                  {/* 12A CERTIFICATE */}

                  <div className="rounded-2xl border border-green-100 bg-white p-4">

                    <label className="block text-sm font-semibold text-[#14532d] mb-2">
                      12A Certificate
                    </label>

                    <label
                      className={`
                        flex flex-col items-center justify-center
                        border-2 border-dashed rounded-2xl
                        p-6 cursor-pointer transition
                        ${
                          form.certificate12A
                            ? "border-[rgba(23,35,28,0.08)] bg-[rgba(23,35,28,0.08)]"
                            : "border-green-200 hover:border-[rgba(23,35,28,0.08)]"
                        }
                      `}
                    >

                      <input
                        type="file"
                        name="certificate12A"
                        accept=".pdf,.jpg,.jpeg,.png"
                        required
                        onChange={handleChange}
                        className="hidden"
                      />

                      <div className="text-center">

                        <div className="text-4xl mb-2">
                          🏛️
                        </div>

                        <p className="font-semibold text-[#14532d]">
                          Click to upload
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          PDF, JPG, PNG
                        </p>

                        {form.certificate12A && (

                          <div className="mt-4 rounded-lg bg-[rgba(23,35,28,0.08)] px-3 py-2 text-sm text-[#17231c]">
                            ✅ {form.certificate12A.name}
                          </div>
                        )}
                      </div>
                    </label>
                  </div>
                </div>

                {/* NOTE */}

                <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-4">

                  <p className="text-sm text-amber-700">
                    Your NGO account will remain pending until admin approval.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ERROR */}

        {error && (

          <p className="text-red-500 text-sm mt-5">
            {error}
          </p>
        )}

        {/* BUTTON */}

        <button
          type="submit"
          className="w-full bg-[#198754] hover:bg-[#157347] text-white py-3 rounded-2xl mt-8 font-bold transition shadow-lg shadow-green-200"
        >
          Sign Up
        </button>

        {/* LOGIN */}

        <p className="text-center mt-5 text-sm text-gray-600">

          Already registered?{" "}

          <Link
            to="/login"
            className="text-[#198754] font-semibold hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;