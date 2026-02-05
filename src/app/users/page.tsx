"use client";

import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { UsersManagement } from "@workos-inc/widgets";
import { useEffect, useState } from "react";

export default function UsersPage() {
  const { user } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchToken() {
      try {
        const response = await fetch("/api/widget-token");
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        setToken(data.token);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load token";
        setError(errorMessage);
        console.error("Token fetch error:", err);
      }
    }

    if (user) {
      fetchToken();
    }
  }, [user]);

  if (!user) {
    return <div>Please sign in to view users.</div>;
  }

  if (error) {
    return (
      <div style={{ padding: "20px" }}>
        <div style={{ color: "red", fontWeight: "bold", marginBottom: "10px" }}>
          Error: {error}
        </div>
        <div style={{ fontSize: "12px", color: "gray" }}>
          Check the browser console (F12) and server logs for more details.
        </div>
      </div>
    );
  }

  if (!token) {
    return <div>Loading...</div>;
  }

  return <UsersManagement authToken={token} />;
}