import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) {
        return <div className="flex justify-center items-center h-screen bg-gray-50"><p className="text-gray-500 font-semibold animate-pulse">Loading...</p></div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect based on their role if they try to access unauthorized pages
        if (user.role === 'admin') return <Navigate to="/admin" replace />;
        if (user.role === 'faculty') return <Navigate to="/faculty" replace />;
        if (user.role === 'student') return <Navigate to="/student" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
