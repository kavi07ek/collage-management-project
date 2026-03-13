import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';

import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';

// Placeholder components
import FacultyDashboard from './pages/FacultyDashboard';
import FacultyProfile from './pages/FacultyProfile';
import StudentDashboard from './pages/StudentDashboard';
import HodDashboard from './pages/HodDashboard';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/student/:id" element={<StudentDashboard />} />
          <Route path="/admin/faculty/:id" element={<FacultyProfile />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['faculty']} />}>
          <Route path="/faculty" element={<FacultyDashboard />} />
          <Route path="/faculty/profile" element={<FacultyProfile />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route path="/student" element={<StudentDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['hod']} />}>
          <Route path="/hod" element={<HodDashboard />} />
          <Route path="/hod/profile" element={<FacultyProfile />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin', 'faculty', 'student', 'hod']} />}>
          <Route path="/home" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          {/* Shared Profile Views */}
          <Route path="/profile/student/:id" element={<StudentDashboard />} />
          <Route path="/profile/faculty/:id" element={<FacultyProfile />} />
        </Route>

        {/* Default route redirects to logic or home based on what we want. Redirecting to home and let protected route bounce back to login if unauth */}
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </div>
  );
}

export default App;
