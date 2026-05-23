import { useEffect, useState } from "react";
import AdminDashboard from "../components/AdminDashboard.jsx";
import DonorDashboard from "../components/DonorDashboard.jsx";
import NgoDashboard from "../components/NgoDashboard.jsx";

const Dashboard = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    setUser(stored ? JSON.parse(stored) : null);
  }, []);

  if (!user) return <p className="center">Loading...</p>;

  switch (user.role) {
    case "admin":
      return <AdminDashboard />;

    case "ngo":
      return <NgoDashboard />;

    case "donor":
      return <DonorDashboard />;

    default:
      return <p className="center">Invalid role</p>;
  }
};

export default Dashboard;