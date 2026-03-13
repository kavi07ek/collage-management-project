import { useContext, useState, useEffect, useRef } from 'react';
import { LogOut, User as UserIcon, KeyRound, Menu, X, Settings as SettingsIcon, ChevronDown, ChevronRight, Sun, Moon, Search as SearchIcon, Home as HomeIcon, ArrowLeft, ArrowRight, Users, GraduationCap, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import ThemeContext from '../context/ThemeContext';
import ChangePasswordModal from './ChangePasswordModal';
import NotificationDropdown from './NotificationDropdown';
import api from '../api/axios';

const Navbar = ({ title }) => {
    const { user, logout } = useContext(AuthContext);
    const { theme, toggleTheme } = useContext(ThemeContext);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const searchRef = useRef(null);
    const mobileSearchRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target) &&
                mobileSearchRef.current && !mobileSearchRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (user) {
            fetchNavbarProfile();
        }
    }, [user]);

    const fetchNavbarProfile = async () => {
        try {
            const { data } = await api.get('/profile');
            setProfileData({
                ...data.user,
                specificId: data.details?.regNumber || `ID: ${data.user.id}`
            });
        } catch (error) {
            console.error('Error fetching navbar profile:', error);
        }
    };

    const getBaseUrl = () => {
        const url = api.defaults.baseURL || '';
        return url.replace('/api', '');
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.trim().length > 1) {
                setIsSearching(true);
                try {
                    const res = await api.get(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                    if (res.data.success) {
                        setSuggestions(res.data.data.slice(0, 5));
                        setShowSuggestions(true);
                    }
                } catch (error) {
                    console.error('Search error:', error);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setSuggestions([]);
                setShowSuggestions(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const handleSuggestionClick = (item) => {
        setShowSuggestions(false);
        setSearchQuery('');

        if (item.type === 'Student') {
            navigate(`/profile/student/${item.id}`);
        } else if (item.type === 'Faculty') {
            navigate(`/profile/faculty/${item.id}`);
        }

        if (isSidebarOpen) {
            toggleSidebar();
        }
    };

    const getHomeRoute = () => {
        if (!user) return '/login';
        if (user.role === 'admin') return '/admin';
        if (user.role === 'faculty') return '/faculty';
        if (user.role === 'student') return '/student';
        if (user.role === 'hod') return '/hod';
        return '/home';
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const toggleSettings = () => {
        setIsSettingsOpen(!isSettingsOpen);
    };

    const renderSuggestionsDropdown = () => {
        if (!showSuggestions) return null;
        if (!isSearching && suggestions.length === 0 && searchQuery.trim().length > 1) {
            return (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-[60]">
                    <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">No results found</div>
                </div>
            );
        }
        if (!isSearching && suggestions.length === 0) return null;

        return (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-[60]">
                {isSearching ? (
                    <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">Searching...</div>
                ) : (
                    <ul className="max-h-60 overflow-y-auto">
                        {suggestions.map((item, idx) => (
                            <li key={idx} className="border-b border-gray-100 dark:border-gray-700 last:border-0">
                                <button
                                    type="button"
                                    onClick={() => handleSuggestionClick(item)}
                                    className="w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between transition-colors focus:outline-none focus:bg-gray-50 dark:focus:bg-gray-700"
                                >
                                    <div className="flex flex-col min-w-0 flex-1 mr-4">
                                        <span className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.name}</span>
                                        <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{item.email}</span>
                                    </div>
                                    <span className={`px-2 py-0.5 text-[10px] rounded-full shrink-0 ${item.type === 'Student' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'}`}>
                                        {item.type}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        );
    };

    return (
        <>
            <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 relative z-40 transition-colors">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center space-x-2 sm:space-x-4">
                            <button
                                onClick={toggleSidebar}
                                className="text-gray-300 hover:text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 rounded-md p-2 mr-1 sm:mr-2"
                            >
                                <Menu className="h-6 w-6" />
                            </button>

                            {/* Navigation Controls */}
                            <div className="hidden sm:flex items-center space-x-1 border-r border-gray-200 dark:border-gray-700 pr-4 mr-2">
                                <button onClick={() => navigate(-1)} className="p-1.5 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700 transition-colors" title="Go Back">
                                    <ArrowLeft className="h-5 w-5" />
                                </button>
                                <button onClick={() => navigate(1)} className="p-1.5 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700 transition-colors" title="Go Forward">
                                    <ArrowRight className="h-5 w-5" />
                                </button>
                                <button onClick={() => navigate(getHomeRoute())} className="p-1.5 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700 transition-colors" title="Home">
                                    <HomeIcon className="h-5 w-5" />
                                </button>
                            </div>

                            <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white transition-colors cursor-pointer" onClick={() => navigate(getHomeRoute())}>{title}</h1>
                        </div>

                        {user && (
                            <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-2xl mx-6 items-center justify-center">
                                <div className="relative w-full" ref={searchRef}>
                                    <input
                                        type="text"
                                        className="block w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-gray-50 dark:bg-gray-700 placeholder-gray-500 text-gray-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-gray-800 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                                        placeholder="Search students or faculty..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onFocus={() => { if (searchQuery.trim().length > 1) setShowSuggestions(true); }}
                                    />
                                    <button
                                        type="submit"
                                        className="absolute inset-y-0 left-0 pl-3 pr-3 flex items-center text-gray-400 hover:text-indigo-500 focus:outline-none focus:text-indigo-500 transition-colors"
                                    >
                                        <SearchIcon className="h-5 w-5" />
                                    </button>
                                    {renderSuggestionsDropdown()}
                                </div>
                            </form>
                        )}

                        <div className="flex items-center space-x-4">
                            {user && <NotificationDropdown />}
                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-md text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                aria-label="Toggle Dark Mode"
                            >
                                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-gray-50 dark:bg-gray-900 bg-opacity-50 z-40 transition-opacity"
                    onClick={toggleSidebar}
                ></div>
            )}

            {/* Sidebar Panel */}
            <div
                className={`fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Sidebar Header */}
                <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 transition-colors">
                    <span className="text-xl font-bold text-indigo-400">CMS Logo</span>
                    <button
                        onClick={toggleSidebar}
                        className="text-gray-400 hover:text-gray-900 dark:text-white focus:outline-none rounded-md p-2"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Sidebar Content */}
                <div className="flex-1 overflow-y-auto py-4">
                    {/* Login Profile Section */}
                    <div className="px-4 mb-6">
                        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Login Profile</h2>
                        <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 transition-colors">
                            <div className="h-10 w-10 shrink-0 rounded-full overflow-hidden ring-2 ring-indigo-500 mr-3 flex items-center justify-center bg-indigo-600">
                                {profileData?.profilePhoto ? (
                                    <img src={`${getBaseUrl()}${profileData.profilePhoto}`} alt={profileData.name} className="h-full w-full object-cover" />
                                ) : (
                                    <UserIcon className="h-5 w-5 text-gray-900 dark:text-white" />
                                )}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">{profileData?.name || `${user?.role} User`}</p>
                                <p className="text-xs text-indigo-500 font-semibold">{profileData?.specificId}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate w-32" title={user?.email || 'user@example.com'}>{user?.email || 'Logged In'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Items */}
                    <nav className="px-2 space-y-1">

                        <button
                            onClick={() => { navigate(getHomeRoute()); toggleSidebar(); }}
                            className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-300 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-gray-700 rounded-md transition-colors"
                        >
                            <HomeIcon className="h-5 w-5 mr-3 text-gray-400" />
                            Dashboard
                        </button>

                        {user?.role === 'admin' && (
                            <>
                                <button
                                    onClick={() => { navigate('/admin?tab=faculty'); toggleSidebar(); }}
                                    className="w-full flex items-center px-3 py-2 mt-1 text-sm font-medium text-gray-300 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-gray-700 rounded-md transition-colors"
                                >
                                    <Users className="h-5 w-5 mr-3 text-gray-400" />
                                    Faculty
                                </button>
                                <button
                                    onClick={() => { navigate('/admin?tab=students'); toggleSidebar(); }}
                                    className="w-full flex items-center px-3 py-2 mt-1 text-sm font-medium text-gray-300 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-gray-700 rounded-md transition-colors"
                                >
                                    <GraduationCap className="h-5 w-5 mr-3 text-gray-400" />
                                    Students
                                </button>
                                <button
                                    onClick={() => { navigate('/admin?tab=departments'); toggleSidebar(); }}
                                    className="w-full flex items-center px-3 py-2 mt-1 text-sm font-medium text-gray-300 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-gray-700 rounded-md transition-colors"
                                >
                                    <Building2 className="h-5 w-5 mr-3 text-gray-400" />
                                    Departments
                                </button>
                            </>
                        )}

                        {user?.role === 'hod' && (
                            <>
                                <button
                                    onClick={() => { navigate('/hod?tab=faculty'); toggleSidebar(); }}
                                    className="w-full flex items-center px-3 py-2 mt-1 text-sm font-medium text-gray-300 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-gray-700 rounded-md transition-colors"
                                >
                                    <Users className="h-5 w-5 mr-3 text-gray-400" />
                                    Dept Faculty
                                </button>
                                <button
                                    onClick={() => { navigate('/hod?tab=students'); toggleSidebar(); }}
                                    className="w-full flex items-center px-3 py-2 mt-1 text-sm font-medium text-gray-300 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-gray-700 rounded-md transition-colors"
                                >
                                    <GraduationCap className="h-5 w-5 mr-3 text-gray-400" />
                                    Dept Students
                                </button>
                            </>
                        )}

                        <div className="md:hidden px-3 py-2">
                            <form onSubmit={(e) => { handleSearchSubmit(e); toggleSidebar(); }}>
                                <div className="relative" ref={mobileSearchRef}>
                                    <input
                                        type="text"
                                        className="block w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-gray-50 dark:bg-gray-700 placeholder-gray-500 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                                        placeholder="Search..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onFocus={() => { if (searchQuery.trim().length > 1) setShowSuggestions(true); }}
                                    />
                                    <button
                                        type="submit"
                                        className="absolute inset-y-0 left-0 pl-3 pr-3 flex items-center text-gray-400 hover:text-indigo-500 focus:outline-none focus:text-indigo-500 transition-colors"
                                    >
                                        <SearchIcon className="h-5 w-5" />
                                    </button>
                                    {renderSuggestionsDropdown()}
                                </div>
                            </form>
                        </div>

                        {/* Settings Dropdown */}
                        <div>
                            <button
                                onClick={toggleSettings}
                                className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors ${isSettingsOpen
                                    ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                                    : 'text-gray-300 hover:bg-gray-100 dark:bg-gray-700 hover:text-gray-900 dark:text-white'
                                    }`}
                            >
                                <div className="flex items-center">
                                    <SettingsIcon className="h-5 w-5 mr-3 text-gray-400" />
                                    Settings
                                </div>
                                {isSettingsOpen ? (
                                    <ChevronDown className="h-4 w-4 text-gray-400" />
                                ) : (
                                    <ChevronRight className="h-4 w-4 text-gray-400" />
                                )}
                            </button>

                            {/* Settings Sub-menu */}
                            {isSettingsOpen && (
                                <div className="mt-1 pl-11 pr-3 space-y-1">
                                    <button
                                        onClick={() => {
                                            setIsPasswordModalOpen(true);
                                            toggleSidebar(); // Close sidebar when opening modal
                                        }}
                                        className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-400 hover:text-gray-900 dark:text-white hover:bg-gray-100 dark:bg-gray-700 rounded-md transition-colors"
                                    >
                                        <KeyRound className="h-4 w-4 mr-2" />
                                        Change Password
                                    </button>
                                </div>
                            )}
                        </div>

                    </nav>
                </div>

                {/* Sidebar Footer */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-700 transition-colors">
                    <button
                        onClick={logout}
                        className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-gray-900 dark:text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors focus:ring-offset-gray-800"
                    >
                        <LogOut className="h-4 w-4 mr-2" />
                        Log Out
                    </button>
                </div>
            </div>

            <ChangePasswordModal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
            />
        </>
    );
};

export default Navbar;
