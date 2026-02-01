import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { DataProvider as AppDataProvider } from "./contexts/DataContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import Attendance from "./pages/Attendance";
import Marks from "./pages/Marks";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import StudentManager from "./pages/Admin/StudentManager";
import MarksManager from "./pages/Admin/MarksManager";
import AttendanceManager from "./pages/Admin/AttendanceManager";
import ActivityManager from "./pages/Admin/ActivityManager";
import FeeManager from "./pages/Admin/FeeManager";
import ProtectedRoute from "./components/ProtectedRoute";

import { ThemeProviderWrapper } from "./contexts/ThemeContext";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppDataProvider>
          <ThemeProviderWrapper>
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Student Routes */}
              <Route path="/student" element={
                <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>
              } />
              <Route path="/student/attendance" element={
                <ProtectedRoute role="student"><Attendance /></ProtectedRoute>
              } />
              <Route path="/student/marks" element={
                <ProtectedRoute role="student"><Marks /></ProtectedRoute>
              } />
              <Route path="/student/profile" element={
                <ProtectedRoute role="student"><Profile /></ProtectedRoute>
              } />

              {/* Admin Routes */}
              <Route path="/admin" element={
                <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
              } />
              <Route path="/admin/students" element={
                <ProtectedRoute role="admin"><StudentManager /></ProtectedRoute>
              } />
              <Route path="/admin/marks" element={
                <ProtectedRoute role="admin"><MarksManager /></ProtectedRoute>
              } />
              <Route path="/admin/attendance" element={
                <ProtectedRoute role="admin"><AttendanceManager /></ProtectedRoute>
              } />
              <Route path="/admin/activities" element={
                <ProtectedRoute role="admin"><ActivityManager /></ProtectedRoute>
              } />
              <Route path="/admin/fees" element={
                <ProtectedRoute role="admin"><FeeManager /></ProtectedRoute>
              } />
            </Routes>
          </ThemeProviderWrapper>
        </AppDataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
