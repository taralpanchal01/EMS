import { useCallback, useEffect, useState } from "react";
import { dummyAttendanceData } from "../assets/assets";
import Loading from "../components/Loading";
import CheckIn from "../components/CheckIn";
import AttendanceState from "../components/AttendanceState";
import AttendaceHistory from "../components/AttendaceHistory";
import api from "../api/axios";
import { toast } from "react-hot-toast";

const Attendance = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isdeleted, setIsDeleted] = useState(false);

  const fetchData = useCallback(async () => {
    try{
      const res =  await api.get("/attendance")
      const json = res.data 
      setHistory(json.data || [])
      if(json.employee?.isDeleted){
        setIsDeleted(true)
      }
    }
    catch(err){
      toast.error("Failed to fetch attendance data")  
    }finally{
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (loading) return <Loading />

  const todayRecord = history.find((record) => record.date && new Date(record.date).toDateString() === new Date().toDateString());
  const presentCount = history.filter((record) => record.status === "PRESENT" || record.status === "LATE").length;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Attendance</h1>
        <p className="page-subtitle">Track employee attendance and leave</p>
      </div>
      {
        isdeleted ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full">

            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
            <CheckIn todayRecord={todayRecord} onAction={fetchData} />
          </div>
        )
      }

      <AttendanceState history={history}/>
      <AttendaceHistory history={history}/>

    </div>
  )
}

export default Attendance