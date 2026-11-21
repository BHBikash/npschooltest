import React from "react";
import { useAuth } from "../../context/authcontext";

const AdminDashboard = () => {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Dashboard</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark">
        Welcome back, {user?.name}. Use the sidebar to manage site content.
      </p>
    </div>
  );
};

export default AdminDashboard;