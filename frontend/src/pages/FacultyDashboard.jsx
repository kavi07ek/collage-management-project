import { useState, useEffect } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import { Users, Edit, GraduationCap } from 'lucide-react';

const FacultyDashboard = () => {
    const [students, setStudents] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentStudent, setCurrentStudent] = useState(null);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const { data } = await api.get('/faculty/students');
            setStudents(data);
        } catch (e) { console.error('Error fetching students'); }
    };

    const openEditModal = (student) => {
        setCurrentStudent(student);
        setFormData({
            address: student.address || '',
            mobile: student.mobile || '',
            attendance_percentage: student.attendance_percentage || 0
        });
        setIsModalOpen(true);
    };

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/faculty/students/${currentStudent.id}`, formData);
            fetchStudents();
            setIsModalOpen(false);
        } catch (error) {
            alert(error.response?.data?.message || 'Error updating student');
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 page-transition">
            <Navbar title="Faculty Dashboard" />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">

                    <div className="mt-2">
                        <div className="flex items-center mb-6">
                            <Users className="h-6 w-6 text-indigo-400 mr-2" />
                            <h3 className="text-xl font-medium text-white">Student Directory</h3>
                        </div>

                        <div className="bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-700">
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-900">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Reg No.</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Department</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Attendance</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Edit Access</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700">
                                    {students.map((s) => (
                                        <tr key={s.id} className="hover:bg-gray-750 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{s.regNumber}</td>
                                            <td className="px-6 py-4 whitespace-nowrap border-l border-transparent hover:border-indigo-500">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
                                                        <GraduationCap className="h-4 w-4 text-indigo-400" />
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-white">{s.name}</div>
                                                        <div className="text-xs text-gray-400">{s.mobile}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{s.Department?.name || 'N/A'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${s.attendance_percentage > 75 ? 'bg-green-100/10 text-green-400' : 'bg-red-100/10 text-red-400'}`}>
                                                    {s.attendance_percentage}%
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => openEditModal(s)} className="text-indigo-400 hover:text-indigo-300 inline-flex items-center transition-colors">
                                                    <Edit className="h-4 w-4 mr-1" /> Update Profile
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {students.length === 0 && (
                                        <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-400">No students assigned</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                    </div>
                </div>
            </main>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={`Update Student: ${currentStudent?.name}`}
            >
                <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                        <input type="text" name="address" value={formData.address || ''} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Mobile</label>
                        <input type="text" name="mobile" value={formData.mobile || ''} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Attendance Percentage</label>
                        <input type="number" step="0.01" max="100" min="0" name="attendance_percentage" value={formData.attendance_percentage || ''} onChange={handleInputChange} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white" />
                    </div>

                    <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
                        <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm">
                            Update Student
                        </button>
                        <button type="button" onClick={() => setIsModalOpen(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-600 shadow-sm px-4 py-2 bg-gray-700 text-base font-medium text-white hover:bg-gray-600 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm">
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>

        </div>
    );
};

export default FacultyDashboard;
