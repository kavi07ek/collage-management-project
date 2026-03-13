import { useState, useEffect } from 'react';
import { Trash2, Upload, FileImage } from 'lucide-react';
import api from '../api/axios';

const EventAnnouncementManagement = ({ departments }) => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    
    // Form state
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState('');
    const [departmentId, setDepartmentId] = useState('');

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/event-announcement');
            setAnnouncements(data);
        } catch (error) {
            console.error('Error fetching event announcements:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            alert('Please select an image file to upload.');
            return;
        }

        const formData = new FormData();
        formData.append('image', file);
        formData.append('title', title);
        if (departmentId) {
            formData.append('departmentId', departmentId);
        }

        try {
            setUploading(true);
            await api.post('/event-announcement', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            // Reset form
            setFile(null);
            setTitle('');
            setDepartmentId('');
            // Refresh list
            fetchAnnouncements();
        } catch (error) {
            console.error('Upload failed:', error);
            alert(error.response?.data?.message || 'Error uploading event announcement');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event announcement?')) return;
        
        try {
            await api.delete(`/event-announcement/${id}`);
            fetchAnnouncements();
        } catch (error) {
            console.error('Delete failed:', error);
            alert('Error deleting event announcement');
        }
    };

    const getBaseUrl = () => {
        const url = api.defaults.baseURL || '';
        return url.replace('/api', '');
    };

    return (
        <div className="mt-6 space-y-6">
            {/* Upload Area */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <Upload className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400" /> Upload New Event Announcement
                </h3>
                
                <form onSubmit={handleUpload} className="space-y-4 max-w-2xl">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title (Optional)</label>
                            <input 
                                type="text" 
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Annual Sports Meet 2026"
                                className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Department</label>
                            <select 
                                value={departmentId}
                                onChange={(e) => setDepartmentId(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white"
                            >
                                <option value="">Global (All Departments)</option>
                                {departments?.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Image File</label>
                        <div className="flex items-center space-x-4">
                            <input 
                                type="file" 
                                accept="image/*"
                                onChange={(e) => setFile(e.target.files[0])}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-gray-700 dark:file:text-gray-300"
                            />
                            <button 
                                type="submit" 
                                disabled={uploading || !file}
                                className={`px-4 py-2 flex items-center shrink-0 rounded-md text-sm font-medium text-white transition-colors ${uploading || !file ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                            >
                                {uploading ? 'Uploading...' : 'Save Announcement'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* List Area */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <FileImage className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400" /> Manage Event Announcements
                </h3>

                {loading ? (
                    <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto"></div>
                    </div>
                ) : announcements.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8 bg-gray-50 dark:bg-gray-750/50 rounded-lg">No event announcements have been uploaded yet.</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {announcements.map(a => (
                            <div key={a.id} className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                                <div className="aspect-[4/3] bg-gray-200 dark:bg-gray-800">
                                    <img 
                                        src={`${getBaseUrl()}${a.imageUrl}`} 
                                        alt={a.title} 
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300?text=Image+Unavailable' }}
                                    />
                                </div>
                                <div className="p-4">
                                    <h4 className="font-semibold text-gray-900 dark:text-white truncate">{a.title}</h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        Dept: <span className="font-medium text-gray-700 dark:text-gray-300">{a.Department ? a.Department.name : 'Global'}</span>
                                    </p>
                                    <p className="text-xs text-gray-400 mt-2">
                                        Uploaded {new Date(a.createdAt).toLocaleDateString()} by {a.User?.name || 'Unknown'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDelete(a.id)}
                                    className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-700"
                                    title="Delete this announcement"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default EventAnnouncementManagement;
