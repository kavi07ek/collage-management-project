import { useContext, useState } from 'react';
import { LogOut, User as UserIcon, KeyRound } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import ChangePasswordModal from './ChangePasswordModal';

const Navbar = ({ title }) => {
    const { user, logout } = useContext(AuthContext);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

    return (
        <nav className="bg-gray-800 border-b border-gray-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <h1 className="text-xl font-bold text-white">{title}</h1>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="flex items-center text-gray-300">
                            <UserIcon className="h-5 w-5 mr-2" />
                            <span className="text-sm font-medium capitalize">{user?.role} User</span>
                        </div>
                        <button
                            onClick={() => setIsPasswordModalOpen(true)}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors focus:ring-offset-gray-800"
                        >
                            <KeyRound className="h-4 w-4 mr-2" />
                            Change Password
                        </button>
                        <button
                            onClick={logout}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors focus:ring-offset-gray-800"
                        >
                            <LogOut className="h-4 w-4 mr-2" />
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            <ChangePasswordModal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
            />
        </nav>
    );
};

export default Navbar;
