import { useState,useEffect } from "react";
import {dummyAdminDashboardData, dummyEmployeeDashboardData } from "../assets/assets";
import Loading from "../components/Loading";
import EmployeeData from "../components/EmployeeData";
import DashBoardData from "../components/AdminData";

// Temporary placeholder components to prevent crash
const Employee = () => <div className="p-6 text-xl font-bold text-slate-700">Employee Dashboard View</div>;

const DashBoard = () => {


  const [data,setData] = useState(null);
  const[loading,setLoading] = useState(true);
  const[error,setError] = useState(false);

  useEffect(()=>{
    // Simulating an API call with 1 second delay 
    setTimeout(()=>{
      setData(dummyEmployeeDashboardData);
      setLoading(false);
    }, 1000);
  },[]);

  if(loading) return <Loading />;
  if(!data) return <p className="flex items-center justify-center h-screen text-xl text-slate-700">No Data Found</p>  

  if(data.role === "EMPLOYEE"){
    return <EmployeeData data={data} />
  }else{
    return <DashBoardData data={data} />
  }
}

export default DashBoard