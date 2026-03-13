import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import { User, MapPin, Phone, BookOpen, Clock, Briefcase, GraduationCap, Edit } from 'lucide-react';

const FacultyProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({});
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        if (id) {
            fetchFacultyById(id);
        } else {
            fetchProfile();
        }
    }, [id]);

    const fetchFacultyById = async (facultyId) => {
        try {
            const { data } = await api.get(`/search/Faculty/${facultyId}`);
            if (data.success && data.data) {
                setProfile(data.data);
            } else {
                console.error('Faculty not found');
                navigate('/home');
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

    const getBaseUrl = () => {
        const url = api.defaults.baseURL || '';
        return url.replace('/api', '');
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
            if (!id) {
                // Faculty updating own profile
                const data = new FormData();
                data.append('name', formData.name);
                if (selectedFile) {
                    data.append('profilePhoto', selectedFile);
                }

                // Update global profile info (name, photo)
                await api.put('/profile', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });

                // Update role-specific info
                await api.put('/faculty/profile', {
                    address: formData.address,
                    contact: formData.contact,
                    qualification: formData.qualification
                });
                
                fetchProfile(); // Refresh current user's profile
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
            contact: profile.contact || '',
            qualification: profile.qualification || ''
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
            <Navbar title={id ? "Faculty Portal View (Admin)" : "Faculty Profile"} />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {id && (
                    <div className="px-4 mb-4">
                        <button onClick={() => navigate('/admin')} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 font-medium">
                            ← Back to Admin Dashboard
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
                                            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{profile.designation || 'Faculty Member'}</p>
                                            <p className="text-xs text-gray-500">Account ID: {profile.userId}</p>
                                        </div>
                                        {/* Show update button only if they are viewing their OWN profile */}
                                        {user?.role === 'faculty' && (!id || id === String(user.id)) && (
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
                                    <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{profile.designation || 'Faculty Member'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Content Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                            {/* Personal Details */}
                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-6 md:col-span-2">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center border-b border-gray-200 dark:border-gray-700 pb-2">
                                    <User className="h-5 w-5 mr-2 text-indigo-600 dark:text-indigo-400" /> Professional Details
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div><p className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><User className="h-4 w-4 mr-2" /> Account ID</p><p className="mt-1 text-sm text-gray-900 dark:text-white">{profile.userId}</p></div>
                                    <div><p className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><Briefcase className="h-4 w-4 mr-2" /> Department</p><p className="mt-1 text-sm text-gray-900 dark:text-white">{profile.Department?.name || 'Not provided'}</p></div>
                                    <div><p className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><BookOpen className="h-4 w-4 mr-2" /> Subject</p><p className="mt-1 text-sm text-gray-900 dark:text-white">{profile.subject || 'Not provided'}</p></div>
                                    <div className="col-span-1 sm:col-span-2"><p className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><GraduationCap className="h-4 w-4 mr-2" /> Qualification</p><p className="mt-1 text-sm text-gray-900 dark:text-white">{profile.qualification || 'Not provided'}</p></div>
                                    <div><p className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><Phone className="h-4 w-4 mr-2" /> Contact</p><p className="mt-1 text-sm text-gray-900 dark:text-white">{profile.contact || 'Not provided'}</p></div>
                                    <div><p className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center"><MapPin className="h-4 w-4 mr-2" /> Address</p><p className="mt-1 text-sm text-gray-900 dark:text-white">{profile.address || 'Not provided'}</p></div>
                                </div>
                            </div>

                            {/* Attendance */}
                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-6 flex flex-col items-center justify-center">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6 w-full flex items-center border-b border-gray-200 dark:border-gray-700 pb-2">
                                    <Clock className="h-5 w-5 mr-2 text-indigo-600 dark:text-indigo-400" /> Attendance
                                </h3>
                                <div className="relative h-32 w-32">
                                    <svg className="w-full h-full" viewBox="0 0 36 36">
                                        <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                        <path className={profile.attendance_percentage > 75 ? "text-green-500" : profile.attendance_percentage > 50 ? "text-yellow-500" : "text-red-500"} strokeDasharray={`${profile.attendance_percentage || 0}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                    </svg>
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                        <span className="text-2xl font-bold text-gray-900 dark:text-white">{profile.attendance_percentage || 0}%</span>
                                    </div>
                                </div>
                                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">Overall Attendance Record</p>
                            </div>

                        </div>
                    </div>
                )}
            </main>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={!id ? "Update My Profile" : "Update Personal Details"}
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
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact</label>
                        <input type="text" name="contact" value={formData.contact || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                        <input type="text" name="address" value={formData.address || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Qualification</label>
                        <input type="text" name="qualification" value={formData.qualification || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                    </div>

                    <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
                        <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-gray-900 dark:text-white hover:bg-indigo-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm">
                            Save Changes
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

export default FacultyProfile;
