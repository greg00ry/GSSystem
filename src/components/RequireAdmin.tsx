import React, { useEffect, useState } from "react";

interface RequireAdminProps {
  children: React.ReactNode;
}

const RequireAdmin: React.FC<RequireAdminProps> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    if (typeof window !== "undefined") {
      const user = localStorage.getItem("user");
      if (user) {
        const parsed = JSON.parse(user);
        setIsAdmin(parsed.role === "administrator");
      }
    }
  }, []);
  if (!isAdmin) return null;
  return <>{children}</>;
};

export default RequireAdmin;
