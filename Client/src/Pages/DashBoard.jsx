import { useState, useEffect } from "react";
import Loading from "../components/Loading";
import EmployeeData from "../components/EmployeeData";
import DashBoardData from "../components/AdminData";
import api from "../api/axios";

const DashBoard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    api.get("/dashboard")
      .then((res) => {
        if (!cancelled) setData(res.data);
      })
      .catch((err) => {
        // err.response is undefined for network-level failures, so reading
        // err.response.data.error here used to throw inside the handler.
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load your dashboard. Please check your connection and try again.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true };
  }, []);

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] gap-4 text-center">
        <p className="text-lg text-slate-700 dark:text-slate-300 max-w-md">{error}</p>
        <button onClick={() => window.location.reload()} className="btn-primary">
          Try again
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <p className="flex items-center justify-center h-full min-h-[400px] text-xl text-slate-700 dark:text-slate-300">
        No data found
      </p>
    );
  }

  return data.role === "ADMIN"
    ? <DashBoardData data={data} />
    : <EmployeeData data={data} />;
}

export default DashBoard
