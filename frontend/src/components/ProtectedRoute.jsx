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
        const roleRedirects = {
            admin: '/admin',
            faculty: '/faculty',
            student: '/student',
            hod: '/hod'
        };

        return <Navigate to={roleRedirects[user.role] || '/home'} replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
