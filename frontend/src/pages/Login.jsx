import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth }
  from "../context/AuthContext.jsx";

const Login = () => {
  const { login } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  // ======================================================
  // SUBMIT
  // ======================================================

  const submit = async (e) => {
    e.preventDefault();

    try {
      const { user } = await login(form.email, form.password);

      // ==============================================
      // ROLE BASED REDIRECT
      // ==============================================

      // NGO / RECEIVER
      if (user.role === "receiver") {
        navigate("/ngo/dashboard");
      }

      // ADMIN
      else if (user.role === "admin") {
        navigate("/admin/dashboard");
      }

      // DONOR
      else {
        navigate(
          user.profileSetupCompleted
            ? "/dashboard"
            : "/profile-setup"
        );
      }
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message || "Login failed"
      );
    }
  };

  // ======================================================
  // UI
  // ======================================================

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <form
        className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md"
        onSubmit={submit}
      >
        <h1 className="text-3xl font-bold text-center mb-6">
          Login
        </h1>

        {/* EMAIL */}
        <div className="mb-4">
          <label className="block mb-2 font-medium">
            Email
          </label>

          <input
            type="email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            className="w-full border rounded-lg p-3"
          />
        </div>

        {/* PASSWORD */}
        <div className="mb-4">
          <label className="block mb-2 font-medium">
            Password
          </label>

          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              required
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
              className="w-full border rounded-lg p-3"
              style={{ paddingRight: "48px" }}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              style={{
                position: "absolute",
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "20px",
                lineHeight: 1,
                padding: "2px",
                userSelect: "none",
              }}
              title={showPassword ? "Hide password" : "Show password"}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "🔒" : "👁️"}
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <p className="text-red-500 mb-4">{error}</p>
        )}

        {/* BUTTON */}
        <button
          type="submit"
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold"
        >
          Login
        </button>

        {/* SIGNUP */}
        <p className="text-center mt-4">
          Don't have an account?{" "}
          <Link to="/signup" className="text-green-600 font-medium">
            Create account
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;