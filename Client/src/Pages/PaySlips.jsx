import { useCallback, useEffect, useState } from "react";
import { dummyEmployeeData, dummyPayslipData } from "../assets/assets";
import Loading from "../components/Loading";
import PaySlipsList from "../components/paySlips/paySlipsList";
import GeneratePayslips from "../components/paySlips/generatePayslips";
const PaySlips = () => {
  const [paySlips,setPaySlips] = useState([]);
  const [loading,setLoading] = useState(true);
  const [employee,setEmployee] = useState(null);

  const isAdmin = true;

  const fetchPaySlips = useCallback(async ()=>{
    setPaySlips(dummyPayslipData)
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  },[])

  useEffect(()=>{
    fetchPaySlips()
  },[fetchPaySlips])
  
  useEffect(()=>{
    if(isAdmin) setEmployee(dummyEmployeeData)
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
          isAdmin && <GeneratePayslips onSuccess={fetchPaySlips} />
        }
      </div>
      <PaySlipsList paySlips={paySlips} isAdmin={isAdmin} />
    </div>
  )
}

export default PaySlips