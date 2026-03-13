import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import { User, Calendar, MapPin, Phone, BookOpen, Clock, Edit, FileImage } from 'lucide-react';

const StudentDashboard = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({});
    const [announcements, setAnnouncements] = useState([]);
    const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        if (id) {
            fetchStudentById(id);
        } else {
            fetchProfile();
        }
    }, [id]);

    useEffect(() => {
        if (!id && user?.role === 'student' && profile) {
            fetchAnnouncements();
        }
    }, [id, user, profile]);

    const fetchAnnouncements = async () => {
        try {
            setLoadingAnnouncements(true);
            const { data } = await api.get('/event-announcement');
            setAnnouncements(data);
        } catch (e) {
            console.error('Error fetching event announcements:', e);
        } finally {
            setLoadingAnnouncements(false);
        }
    };

    const getBaseUrl = () => {
        const url = api.defaults.baseURL || '';
        return url.replace('/api', '');
    };

    const fetchStudentById = async (studentId) => {
        try {
            const { data } = await api.get(`/search/Student/${studentId}`);
            if (data.success && data.data) {
                setProfile(data.data);
            } else {
                console.error('Student not found');
                navigate('/home');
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

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            if (id) {
                // Admin or Faculty updating student
                const updateUrl = user?.role === 'admin'
                    ? `/admin/students/${id}`
                    : `/faculty/students/${id}`;
                await api.put(updateUrl, formData);
                fetchStudentById(id);
            } else {
                // Student updating own profile
                const data = new FormData();
                data.append('name', formData.name);
                if (selectedFile) {
                    data.append('profilePhoto', selectedFile);
                }
                
                // Important: Also include other fields if student can update them
                // But usually name/photo are global. Other fields like address/mobile
                // might still be updated via the specific student profile update endpoint
                // or I can centralize it in /api/profile.
                
                await api.put('/profile', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                
                // Also update other student-specific fields if needed
                await api.put('/faculty/students/me', {
                    address: formData.address,
                    mobile: formData.mobile,
                    dob: formData.dob
                    // section/attendance are usually read-only for students
                });

                fetchProfile();
            }
            setIsModalOpen(false);
            setSelectedFile(null);
            setPreviewUrl(null);
        } catch (error) {
            alert(error.response?.data?.message || 'Error updating profile');
        }
    };

    const openEditModal = () => {
        setFormData({
            name: profile.name || '',
            address: profile.address || '',
            mobile: profile.mobile || '',
            dob: profile.dob || '',
            section: profile.section || '',
            attendance_percentage: profile.attendance_percentage || 0
        });
        setPreviewUrl(profile.profilePhoto ? `${getBaseUrl()}${profile.profilePhoto}` : null);
        setIsModalOpen(true);
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 page-transition">
            <Navbar title={id ? "Student Portal View (Admin)" : "Student Profile"} />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {id && (
                    <div className="px-4 mb-4">
                        <button onClick={() => navigate(-1)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 font-medium">
                            ← Back
                        </button>
                    </div>
                )}
                {profile && (
                    <div className="px-4 py-6 sm:px-0">

                        {/* Header info */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700 mb-6">
                            <div className="bg-indigo-600 h-24 sm:h-32"></div>
                            <div className="px-4 sm:px-6 lg:px-8 pb-8 relative">
                                <div className="-mt-12 sm:-mt-16 sm:flex sm:items-end sm:space-x-5">
                                    <div className="flex">
                                        <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-full ring-4 ring-gray-900 bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg overflow-hidden relative group">
                                            {profile.profilePhoto ? (
                                                <img src={`${getBaseUrl()}${profile.profilePhoto}`} alt={profile.name} className="h-full w-full object-cover" />
                                            ) : (
                                                <User className="h-12 w-12 text-gray-500 dark:text-gray-400" />
                                            )}
                                            {!id && (
                                                <button 
                                                    onClick={openEditModal}
                                                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <Edit className="h-6 w-6 text-white" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mt-6 sm:flex-1 sm:min-w-0 sm:flex sm:items-center sm:justify-end sm:space-x-6 sm:pb-1">
                                        <div className="sm:hidden md:block mt-6 min-w-0 flex-1">
                                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white truncate">{profile.name}</h1>
                                            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{profile.regNumber}</p>
                                        </div>
                                        {((user?.role === 'faculty' || user?.role === 'admin') && id || !id) && (
                                            <div className="mt-6 flex flex-col justify-stretch space-y-3 sm:flex-row sm:space-y-0 sm:space-x-4">
                                                <button onClick={openEditModal} className="inline-flex justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors">
                                                    <Edit className="-ml-1 mr-2 h-5 w-5 text-gray-400 dark:text-gray-400" />
                                                    Update Profile
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="hidden sm:block md:hidden mt-6 min-w-0 flex-1">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white truncate">{profile.name}</h1>
                                    <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{profile.regNumber}</p>
                                </div>
                            </div>
                        </div>

                        {/* Content Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            {/* Personal Details */}
                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-6">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center border-b border-gray-200 dark:border-gray-700 pb-2">
                                    <User className="h-5 w-5 mr-2 text-indigo-600 dark:text-indigo-400" /> Personal Details
                                </h3>
                                <dl className="space-y-4">
                                    <div><dt className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><User className="h-4 w-4 mr-2" /> Account ID</dt><dd className="mt-1 text-sm text-gray-900 dark:text-white">{profile.userId}</dd></div>
                                    <div><dt className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><Calendar className="h-4 w-4 mr-2" /> DOB</dt><dd className="mt-1 text-sm text-gray-900 dark:text-white">{profile.dob || 'Not provided'}</dd></div>
                                    <div><dt className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><Phone className="h-4 w-4 mr-2" /> Contact</dt><dd className="mt-1 text-sm text-gray-900 dark:text-white">{profile.mobile || 'Not provided'}</dd></div>
                                    <div><dt className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><MapPin className="h-4 w-4 mr-2" /> Address</dt><dd className="mt-1 text-sm text-gray-900 dark:text-white">{profile.address || 'Not provided'}</dd></div>
                                    <div><dt className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center">Department</dt><dd className="mt-1 text-sm text-gray-900 dark:text-white">{profile.Department?.name || 'Not provided'}</dd></div>
                                    <div><dt className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center">Section</dt><dd className="mt-1 text-sm text-gray-900 dark:text-white">{profile.section ? <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded font-medium">{profile.section}</span> : 'Not provided'}</dd></div>
                                </dl>
                            </div>

                            {/* Attendance */}
                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-6 flex flex-col items-center justify-center">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6 w-full flex items-center border-b border-gray-200 dark:border-gray-700 pb-2">
                                    <Clock className="h-5 w-5 mr-2 text-indigo-600 dark:text-indigo-400" /> Attendance
                                </h3>
                                <div className="relative h-32 w-32">
                                    <svg className="w-full h-full" viewBox="0 0 36 36">
                                        <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                        <path className={profile.attendance_percentage > 75 ? "text-green-500" : "text-red-500"} strokeDasharray={`${profile.attendance_percentage}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                    </svg>
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                        <span className="text-2xl font-bold text-gray-900 dark:text-white">{profile.attendance_percentage}%</span>
                                    </div>
                                </div>
                                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">Overall Attendance Record</p>
                            </div>

                            {/* Exam Results */}
                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-6">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center border-b border-gray-200 dark:border-gray-700 pb-2">
                                    <BookOpen className="h-5 w-5 mr-2 text-indigo-600 dark:text-indigo-400" /> Latest Results
                                </h3>
                                <div className="mt-4 p-4 rounded-md bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                                    <p className="text-sm text-gray-700 dark:text-gray-300 font-mono whitespace-pre-wrap">
                                        {profile.examResults || 'No results published yet.'}
                                    </p>
                                </div>
                            </div>

                        </div>

                        {/* Event Announcements Section (Only for the student themselves, not when accessed via Admin/Faculty /:id route) */}
                        {!id && (
                            <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-6">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6 flex items-center border-b border-gray-200 dark:border-gray-700 pb-2">
                                    <FileImage className="h-5 w-5 mr-2 text-indigo-600 dark:text-indigo-400" /> Event Announcements
                                </h3>

                                {loadingAnnouncements ? (
                                    <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto"></div>
                                    </div>
                                ) : announcements.length === 0 ? (
                                    <p className="text-gray-500 dark:text-gray-400 text-center py-8 bg-gray-50 dark:bg-gray-750/50 rounded-lg border border-gray-200 dark:border-gray-700 border-dashed">No event announcements available for your department.</p>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {announcements.map(t => (
                                            <div key={t.id} className="relative rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 shadow hover:shadow-md transition-shadow">
                                                <div className="aspect-[4/3] bg-gray-200 dark:bg-gray-800">
                                                    <img 
                                                        src={`${getBaseUrl()}${t.imageUrl}`} 
                                                        alt={t.title} 
                                                        className="w-full h-full object-contain bg-white dark:bg-gray-800"
                                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/800x600?text=Image+Unavailable' }}
                                                    />
                                                </div>
                                                <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                                                    <h4 className="font-semibold text-gray-900 dark:text-white text-lg">{t.title}</h4>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex justify-between">
                                                        <span>{t.Department ? t.Department.name : 'Global Schedule'}</span>
                                                        <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                        
                    </div>
                )}
            </main>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={id ? `Update Student: ${profile?.name}` : "Update My Profile"}
            >
                <form onSubmit={handleFormSubmit} className="space-y-4">
                    {!id && (
                        <div className="flex flex-col items-center mb-6">
                            <div className="relative h-24 w-24 rounded-full overflow-hidden ring-2 ring-indigo-500 mb-2">
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-400">
                                        <User className="h-10 w-10" />
                                    </div>
                                )}
                                <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                                    <Edit className="h-5 w-5 text-white" />
                                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                                </label>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Click to change photo</p>
                        </div>
                    )}
                    {!id && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                            <input required type="text" name="name" value={formData.name || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                        <input type="text" name="address" value={formData.address || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mobile</label>
                        <input type="text" name="mobile" value={formData.mobile || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
                        <input type="date" name="dob" value={formData.dob || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Section</label>
                        <input type="text" name="section" value={formData.section || ''} onChange={handleInputChange} placeholder="e.g. A, B, C" className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Attendance Percentage</label>
                        <input type="number" step="0.01" max="100" min="0" name="attendance_percentage" value={formData.attendance_percentage || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                    </div>

                    <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
                        <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-gray-900 dark:text-white hover:bg-indigo-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm">
                            Update Student
                        </button>
                        <button type="button" onClick={() => setIsModalOpen(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-gray-100 dark:bg-gray-700 text-base font-medium text-gray-900 dark:text-white hover:bg-gray-600 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm">
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default StudentDashboard;
