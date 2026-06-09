import {Toaster} from 'react-hot-toast'
import {Routes,Route,Navigate} from 'react-router-dom'
import LoginLanding from './Pages/LoginLanding'
import LoginForm from './components/LoginForm'
import Attendance from './Pages/Attendance'
import Employees from './Pages/Employees'
import Settings from './Pages/Settings'
import Leave from './Pages/Leave'
import PaySlip from './Pages/PaySlips'
import Layout from './Pages/LayOut'
import DashBoard from './Pages/DashBoard'
import PrintPaySlip from './Pages/PrintPaySlip'
const App = () => {
  return (
    <>
    <Toaster />
    <Routes>
      <Route path='/login' element={<LoginLanding/>}/>
      <Route path='/login/admin' element={<LoginForm roll="admin" title="Admin Portal" subtitle="Complete access to manage the workforce, oversee leave requests, and handle payroll operations"/>}/>
      <Route path='/login/employee' element={<LoginForm roll="employee" title="Employee Portal" subtitle="Access your personal dashboard to mark daily attendance, request time off, and view payslips"/>}/>

      <Route element={<Layout/>}>
        <Route path='/dashboard' element={<DashBoard/>}/>
        <Route path='/attendance' element={<Attendance/>}/>
        <Route path='/employees' element={<Employees/>}/> 
        <Route path='/leave' element={<Leave/>}/>
        <Route path='/payslip' element={<PaySlip/>}/>
        <Route path='/settings' element={<Settings/>}/>
      </Route>
      <Route path='/print/payslips/:id' element={<PrintPaySlip/>}/>
      <Route path='*' element={<Navigate to="/dashboard" replace/>}/>
    </Routes>
    </>
  )
}

export default App