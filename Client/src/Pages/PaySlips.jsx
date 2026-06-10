import { useCallback, useEffect, useState } from "react";
import Loading from "../components/Loading";
import PaySlipsList from "../components/paySlips/paySlipsList";
import GeneratePayslips from "../components/paySlips/generatePayslips";
import { useAuth } from "../context/auth.context";
import api from "../api/axios";
import { toast } from "react-hot-toast";

const PaySlips = () => {
  const [paySlips,setPaySlips] = useState([]);
  const [loading,setLoading] = useState(true);
  const [employees,setEmployees] = useState([]);
  const {user} = useAuth()

  const isAdmin = user?.role === "ADMIN";

  const fetchPaySlips = useCallback(async ()=>{
      try{
        const res =  await api.get("/payslips")
        setPaySlips(res.data.data || [])
      }
      catch(err){
        toast.error("Failed to fetch payslips data")
      }
      finally{
        setLoading(false)
      }
  },[])

  useEffect(()=>{
    fetchPaySlips()
  },[fetchPaySlips])
  
  useEffect(()=>{
    if(isAdmin) api.get("/employees").then((res)=>{
      setEmployees(res.data.filter((emp) => !emp.isDeleted)  || [])
    }).catch((err)=>{
      toast.error("Failed to fetch employee data")
    })
  },[isAdmin])

  if(loading) return <Loading />
  
  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1>Payslips</h1>
          <p>{isAdmin ? "Generate and Manage employee paylsips" : "Your payslips history "}</p>

        </div>
        {
          isAdmin && <GeneratePayslips employees={employees} onSuccess={fetchPaySlips} />
        }
      </div>
      <PaySlipsList paySlips={paySlips} isAdmin={isAdmin} />
    </div>
  )
}

export default PaySlips