import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

export default function App() {
  return <><NavBar/><Routes>
    <Route path="/" element={<LoginPage/>}/>
    <Route element={<ProtectedRoute roles={['patient']}/> }><Route path="/book" element={<BookAppointmentPage/>}/><Route path="/my-appointments" element={<MyAppointmentsPage/>}/></Route>
    <Route element={<ProtectedRoute roles={['doctor']}/> }><Route path="/doctor" element={<Suspense fallback={<div className="loading-state"><span className="spinner"/>Loading doctor workspace…</div>}><DoctorPanel/></Suspense>}/></Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></>;
}
