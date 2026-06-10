import { useState,useEffect } from "react";
import {dummyAdminDashboardData, dummyEmployeeDashboardData } from "../assets/assets";
import Loading from "../components/Loading";
import EmployeeData from "../components/EmployeeData";
import DashBoardData from "../components/AdminData";
import api from "../api/axios";

// Temporary placeholder components to prevent crash
const Employee = () => <div className="p-6 text-xl font-bold text-slate-700">Employee Dashboard View</div>;

const DashBoard = () => {


  const [data,setData] = useState(null);
  const[loading,setLoading] = useState(true);
  const[error,setError] = useState(false);

  useEffect(()=>{
    
    api.get('/dashboard')
    .then((res)=> {
        setData(res.data)
    })
    .catch((err)=>{
        setError(err.response.data.error)
    }).finally(()=>{
        setLoading(false)
    })
  },[]);

  if(loading) return <Loading />;
  if(!data) return <p className="flex items-center justify-center h-screen text-xl text-slate-700">No Data Found</p>  

  if(data.role === "ADMIN"){
    return <DashBoardData data={data} />
  }else{
    return <EmployeeData data={data} />
  }
}

export default DashBoard