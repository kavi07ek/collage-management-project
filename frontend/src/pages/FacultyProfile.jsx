import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { User, MapPin, Phone, BookOpen, Clock, Briefcase, GraduationCap } from 'lucide-react';

const FacultyProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchFacultyById(id);
        } else {
            fetchProfile();
        }
    }, [id]);

    const fetchFacultyById = async (facultyId) => {
        try {
            const { data } = await api.get('/admin/faculty');
            const faculty = data.find(f => f.id === parseInt(facultyId));
            if (faculty) {
                setProfile(faculty);
            } else {
                console.error('Faculty not found');
                navigate('/admin');
            }
        } catch (e) {
            console.error('Error fetching faculty');
        } finally {
            setLoading(false);
        }
    };

    const fetchProfile = async () => {
        try {
            const { data } = await api.get('/faculty/profile');
            setProfile(data);
        } catch (e) {
            console.error('Error fetching profile');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-900 flex justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-900 page-transition">
            <Navbar title={id ? "Faculty Portal View (Admin)" : "Faculty Profile"} />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {id && (
                    <div className="px-4 mb-4">
                        <button onClick={() => navigate('/admin')} className="text-indigo-400 hover:text-indigo-300 font-medium">
                            ← Back to Admin Dashboard
                        </button>
                    </div>
                )}
                {profile && (
                    <div className="px-4 py-6 sm:px-0">

                        {/* Header info */}
                        <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden border border-gray-700 mb-6">
                            <div className="bg-indigo-600 h-24 sm:h-32"></div>
                            <div className="px-4 sm:px-6 lg:px-8 pb-8 relative">
                                <div className="-mt-12 sm:-mt-16 sm:flex sm:items-end sm:space-x-5">
                                    <div className="flex">
                                        <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-full ring-4 ring-gray-900 bg-gray-800 flex items-center justify-center shadow-lg">
                                            <User className="h-12 w-12 text-gray-400" />
                                        </div>
                                    </div>
                                    <div className="mt-6 sm:flex-1 sm:min-w-0 sm:flex sm:items-center sm:justify-end sm:space-x-6 sm:pb-1">
                                        <div className="sm:hidden md:block mt-6 min-w-0 flex-1">
                                            <h1 className="text-2xl font-bold text-white truncate">{profile.name}</h1>
                                            <p className="text-sm font-medium text-indigo-400">{profile.designation || 'Faculty Member'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="hidden sm:block md:hidden mt-6 min-w-0 flex-1">
                                    <h1 className="text-2xl font-bold text-white truncate">{profile.name}</h1>
                                    <p className="text-sm font-medium text-indigo-400">{profile.designation || 'Faculty Member'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Content Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            {/* Personal Details */}
                            <div className="bg-gray-800 rounded-lg shadow-xl border border-gray-700 p-6 md:col-span-2">
                                <h3 className="text-lg font-medium text-white mb-4 flex items-center border-b border-gray-700 pb-2">
                                    <User className="h-5 w-5 mr-2 text-indigo-400" /> Professional Details
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div><p className="text-sm font-medium text-gray-400 flex items-center"><Briefcase className="h-4 w-4 mr-2" /> Department</p><p className="mt-1 text-sm text-white">{profile.Department?.name || 'Not provided'}</p></div>
                                    <div><p className="text-sm font-medium text-gray-400 flex items-center"><BookOpen className="h-4 w-4 mr-2" /> Subject</p><p className="mt-1 text-sm text-white">{profile.subject || 'Not provided'}</p></div>
                                    <div className="col-span-1 sm:col-span-2"><p className="text-sm font-medium text-gray-400 flex items-center"><GraduationCap className="h-4 w-4 mr-2" /> Qualification</p><p className="mt-1 text-sm text-white">{profile.qualification || 'Not provided'}</p></div>
                                    <div><p className="text-sm font-medium text-gray-400 flex items-center"><Phone className="h-4 w-4 mr-2" /> Contact</p><p className="mt-1 text-sm text-white">{profile.contact || 'Not provided'}</p></div>
                                    <div><p className="text-sm font-medium text-gray-400 flex items-center"><MapPin className="h-4 w-4 mr-2" /> Address</p><p className="mt-1 text-sm text-white">{profile.address || 'Not provided'}</p></div>
                                </div>
                            </div>

                            {/* Attendance */}
                            <div className="bg-gray-800 rounded-lg shadow-xl border border-gray-700 p-6 flex flex-col items-center justify-center">
                                <h3 className="text-lg font-medium text-white mb-6 w-full flex items-center border-b border-gray-700 pb-2">
                                    <Clock className="h-5 w-5 mr-2 text-indigo-400" /> Attendance
                                </h3>
                                <div className="relative h-32 w-32">
                                    <svg className="w-full h-full" viewBox="0 0 36 36">
                                        <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                        <path className={profile.attendance_percentage > 75 ? "text-green-500" : profile.attendance_percentage > 50 ? "text-yellow-500" : "text-red-500"} strokeDasharray={`${profile.attendance_percentage || 0}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                    </svg>
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                        <span className="text-2xl font-bold text-white">{profile.attendance_percentage || 0}%</span>
                                    </div>
                                </div>
                                <p className="mt-4 text-sm text-gray-400 text-center">Overall Attendance Record</p>
                            </div>

                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default FacultyProfile;
