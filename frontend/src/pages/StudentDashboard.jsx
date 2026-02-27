import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { User, Calendar, MapPin, Phone, BookOpen, Clock } from 'lucide-react';

const StudentDashboard = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchStudentById(id);
        } else {
            fetchProfile();
        }
    }, [id]);

    const fetchStudentById = async (studentId) => {
        try {
            // Re-using the admin route to get all students and find the specific one
            // In a real app, you'd create a specific backend route like /admin/students/:id
            const { data } = await api.get('/admin/students');
            const student = data.find(s => s.id === parseInt(studentId));
            if (student) {
                setProfile(student);
            } else {
                console.error('Student not found');
                navigate('/admin');
            }
        } catch (e) {
            console.error('Error fetching student');
        } finally {
            setLoading(false);
        }
    };

    const fetchProfile = async () => {
        try {
            const { data } = await api.get('/student/profile');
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
            <Navbar title={id ? "Student Portal View (Admin)" : "Student Profile"} />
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
                                            <p className="text-sm font-medium text-indigo-400">{profile.regNumber}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="hidden sm:block md:hidden mt-6 min-w-0 flex-1">
                                    <h1 className="text-2xl font-bold text-white truncate">{profile.name}</h1>
                                    <p className="text-sm font-medium text-indigo-400">{profile.regNumber}</p>
                                </div>
                            </div>
                        </div>

                        {/* Content Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            {/* Personal Details */}
                            <div className="bg-gray-800 rounded-lg shadow-xl border border-gray-700 p-6">
                                <h3 className="text-lg font-medium text-white mb-4 flex items-center border-b border-gray-700 pb-2">
                                    <User className="h-5 w-5 mr-2 text-indigo-400" /> Personal Details
                                </h3>
                                <dl className="space-y-4">
                                    <div><dt className="text-sm font-medium text-gray-400 flex items-center"><Calendar className="h-4 w-4 mr-2" /> DOB</dt><dd className="mt-1 text-sm text-white">{profile.dob || 'Not provided'}</dd></div>
                                    <div><dt className="text-sm font-medium text-gray-400 flex items-center"><Phone className="h-4 w-4 mr-2" /> Contact</dt><dd className="mt-1 text-sm text-white">{profile.mobile || 'Not provided'}</dd></div>
                                    <div><dt className="text-sm font-medium text-gray-400 flex items-center"><MapPin className="h-4 w-4 mr-2" /> Address</dt><dd className="mt-1 text-sm text-white">{profile.address || 'Not provided'}</dd></div>
                                    <div><dt className="text-sm font-medium text-gray-400 flex items-center">Department</dt><dd className="mt-1 text-sm text-white">{profile.Department?.name || 'Not provided'}</dd></div>
                                </dl>
                            </div>

                            {/* Attendance */}
                            <div className="bg-gray-800 rounded-lg shadow-xl border border-gray-700 p-6 flex flex-col items-center justify-center">
                                <h3 className="text-lg font-medium text-white mb-6 w-full flex items-center border-b border-gray-700 pb-2">
                                    <Clock className="h-5 w-5 mr-2 text-indigo-400" /> Attendance
                                </h3>
                                <div className="relative h-32 w-32">
                                    <svg className="w-full h-full" viewBox="0 0 36 36">
                                        <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                        <path className={profile.attendance_percentage > 75 ? "text-green-500" : "text-red-500"} strokeDasharray={`${profile.attendance_percentage}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                    </svg>
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                        <span className="text-2xl font-bold text-white">{profile.attendance_percentage}%</span>
                                    </div>
                                </div>
                                <p className="mt-4 text-sm text-gray-400 text-center">Overall Attendance Record</p>
                            </div>

                            {/* Exam Results */}
                            <div className="bg-gray-800 rounded-lg shadow-xl border border-gray-700 p-6">
                                <h3 className="text-lg font-medium text-white mb-4 flex items-center border-b border-gray-700 pb-2">
                                    <BookOpen className="h-5 w-5 mr-2 text-indigo-400" /> Latest Results
                                </h3>
                                <div className="mt-4 p-4 rounded-md bg-gray-900 border border-gray-700">
                                    <p className="text-sm text-gray-300 font-mono whitespace-pre-wrap">
                                        {profile.examResults || 'No results published yet.'}
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default StudentDashboard;
