import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import EventAnnouncementManagement from '../components/EventAnnouncementManagement';
import { Users, GraduationCap, Building2, Plus, Edit, Trash2, Calendar } from 'lucide-react';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState('students');
    const [faculty, setFaculty] = useState([]);
    const [students, setStudents] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [hods, setHods] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState(null);
    const [departmentView, setDepartmentView] = useState('faculty'); // 'faculty' or 'students'
    const [selectedBatchYear, setSelectedBatchYear] = useState('');
    const [selectedSection, setSelectedSection] = useState('');

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState(''); // 'add_faculty', 'edit_faculty', 'add_student', 'edit_student', 'add_hod', 'edit_hod', 'add_admin', 'add_department'
    const [currentRecord, setCurrentRecord] = useState(null);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        fetchDepartments();
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tab = params.get('tab');
        if (tab && ['faculty', 'students', 'departments', 'admins', 'event-announcements', 'hods'].includes(tab)) {
            setActiveTab(tab);
        }
    }, [location.search]);

    useEffect(() => {
        if (activeTab === 'faculty' || activeTab === 'departments') fetchFaculty();
        if (activeTab === 'students' || activeTab === 'departments') fetchStudents();
        if (activeTab === 'admins') fetchAdmins();
        if (activeTab === 'hods') fetchHods();
    }, [activeTab]);

    const fetchDepartments = async () => {
        try {
            const { data } = await api.get('/admin/departments');
            setDepartments(data);
        } catch (e) { console.error('Error fetching departments'); }
    };

    const fetchFaculty = async () => {
        try {
            const { data } = await api.get('/admin/faculty');
            setFaculty(data);
        } catch (e) { console.error('Error fetching faculty'); }
    };

    const fetchStudents = async () => {
        try {
            const { data } = await api.get('/admin/students');
            setStudents(data);
        } catch (e) { console.error('Error fetching students'); }
    };

    const fetchAdmins = async () => {
        try {
            const { data } = await api.get('/admin');
            setAdmins(data);
        } catch (e) { console.error('Error fetching admins'); }
    };

    const fetchHods = async () => {
        try {
            const { data } = await api.get('/admin/hods');
            setHods(data);
        } catch (e) { console.error('Error fetching HODs'); }
    };

    const openAddModal = (type) => {
        setModalType(type);
        setCurrentRecord(null);
        setFormData({});
        setIsModalOpen(true);
    };

    const openEditModal = (type, record) => {
        setModalType(type);
        setCurrentRecord(record);
        if (type === 'edit_faculty') {
            setFormData({ name: record.name, subject: record.subject, address: record.address, contact: record.contact, departmentId: record.departmentId || '', qualification: record.qualification || '', designation: record.designation || '', attendance_percentage: record.attendance_percentage || '' });
        } else if (type === 'edit_student') {
            setFormData({ name: record.name, regNumber: record.regNumber, dob: record.dob, mobile: record.mobile, address: record.address, departmentId: record.departmentId || '', examResults: record.examResults || '', batchYear: record.batchYear || '', section: record.section || '' });
        } else if (type === 'edit_hod') {
            setFormData({ name: record.name, departmentId: record.departmentId || '', contact: record.contact || '', address: record.address || '' });
        }
        setIsModalOpen(true);
    };

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalType === 'add_faculty') {
                await api.post('/admin/faculty', formData);
                fetchFaculty();
            } else if (modalType === 'edit_faculty') {
                await api.put(`/admin/faculty/${currentRecord.id}`, formData);
                fetchFaculty();
            } else if (modalType === 'add_student') {
                await api.post('/admin/students', formData);
                fetchStudents();
            } else if (modalType === 'edit_student') {
                await api.put(`/admin/students/${currentRecord.id}`, formData);
                fetchStudents();
            } else if (modalType === 'add_admin') {
                await api.post('/admin', formData);
                fetchAdmins();
            } else if (modalType === 'add_hod') {
                await api.post('/admin/hods', formData);
                fetchHods();
            } else if (modalType === 'edit_hod') {
                await api.put(`/admin/hods/${currentRecord.id}`, formData);
                fetchHods();
            } else if (modalType === 'add_department') {
                await api.post('/admin/departments', formData);
                fetchDepartments();
            }
            setIsModalOpen(false);
        } catch (error) {
            alert(error.response?.data?.message || 'Error saving record');
        }
    };

    const handleDeleteAdmin = async (id) => {
        if (!window.confirm("Are you sure you want to remove this administrator?")) return;
        try {
            await api.delete(`/admin/${id}`);
            fetchAdmins();
        } catch (error) {
            alert(error.response?.data?.message || 'Error deleting admin');
        }
    };

    const handleDeleteHod = async (id) => {
        if (!window.confirm("Are you sure you want to remove this HOD?")) return;
        try {
            await api.delete(`/admin/hods/${id}`);
            fetchHods();
        } catch (error) {
            alert(error.response?.data?.message || 'Error deleting HOD');
        }
    };

    const handleDeleteDepartment = async (id) => {
        if (!window.confirm("Are you sure you want to delete this department? This will set all associated students and faculty to 'No Department'.")) return;
        try {
            console.log('Attempting to delete department with ID:', id);
            const response = await api.delete(`/admin/departments/${id}`);
            console.log('Delete response:', response.data);
            fetchDepartments();
        } catch (error) {
            console.error('Error deleting department:', error);
            const errorMsg = error.response?.data?.message || error.message || 'Error deleting department';
            alert(`Delete failed: ${errorMsg}`);
        }
    };

    const renderTabs = () => (
        <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                {[
                    { id: 'hods', name: 'HODs', icon: Users },
                    { id: 'faculty', name: 'Faculty', icon: Users },
                    { id: 'students', name: 'Students', icon: GraduationCap },
                    { id: 'departments', name: 'Departments', icon: Building2 },
                    { id: 'admins', name: 'Admins', icon: Users },
                    { id: 'event-announcements', name: 'Event Announcements', icon: Calendar },
                ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id);
                                if (tab.id === 'departments') setSelectedDepartment(null);
                            }}
                            className={`
                group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm
                ${activeTab === tab.id
                                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300'
                                }
              `}
                        >
                            <Icon className={`-ml-0.5 mr-2 h-5 w-5 ${activeTab === tab.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:text-gray-300'}`} />
                            {tab.name}
                        </button>
                    );
                })}
            </nav>
        </div>
    );

    const renderContent = () => {
        if (activeTab === 'faculty') {
            return (
                <div className="mt-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Faculty Directory</h3>
                        <button onClick={() => openAddModal('add_faculty')} className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md transition-colors">
                            <Plus className="h-4 w-4 mr-2" /> Add Faculty
                        </button>
                    </div>
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-900">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Designation</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Qualification</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {faculty.map((f) => (
                                    <tr key={f.id} className="hover:bg-gray-100 dark:bg-gray-750">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button onClick={() => navigate(`/admin/faculty/${f.id}`)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 hover:underline">
                                                {f.name}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{f.designation || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{f.Department?.name || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{f.qualification || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => navigate(`/admin/faculty/${f.id}`)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 mr-3 px-2 py-1 bg-indigo-600/20 rounded">Open</button>
                                            <button onClick={() => openEditModal('edit_faculty', f)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300"><Edit className="h-4 w-4 inline" /></button>
                                        </td>
                                    </tr>
                                ))}
                                {faculty.length === 0 && (
                                    <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No faculty found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        }

        if (activeTab === 'students') {
            return (
                <div className="mt-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Student Directory</h3>
                        <button onClick={() => openAddModal('add_student')} className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md transition-colors">
                            <Plus className="h-4 w-4 mr-2" /> Add Student
                        </button>
                    </div>
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-900">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Reg No.</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Section</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Batch</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Attendance</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {students.map((s) => (
                                    <tr key={s.id} className="hover:bg-gray-100 dark:bg-gray-750">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{s.regNumber}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button onClick={() => navigate(`/admin/student/${s.id}`)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 hover:underline">
                                                {s.name}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{s.Department?.name || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                            {s.section ? <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded font-medium">{s.section}</span> : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{s.batchYear || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{s.attendance_percentage}%</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => navigate(`/admin/student/${s.id}`)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 mr-3 px-2 py-1 bg-indigo-600/20 rounded">Open</button>
                                            <button onClick={() => openEditModal('edit_student', s)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300"><Edit className="h-4 w-4 inline" /></button>
                                        </td>
                                    </tr>
                                ))}
                                {students.length === 0 && (
                                    <tr><td colSpan="7" className="px-6 py-4 text-center text-gray-500">No students found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        }

        if (activeTab === 'departments') {
            if (selectedDepartment) {
                const deptFaculty = faculty.filter(f => f.departmentId === selectedDepartment.id);
                let deptStudents = students.filter(s => s.departmentId === selectedDepartment.id);

                // Get unique batch years for the dropdown filter
                const batchYears = [...new Set(students.filter(s => s.departmentId === selectedDepartment.id && s.batchYear).map(s => s.batchYear))].sort((a, b) => b - a);
                // Get unique sections for the dropdown filter
                const sections = [...new Set(students.filter(s => s.departmentId === selectedDepartment.id && s.section).map(s => s.section))].sort();

                if (departmentView === 'students' && selectedBatchYear) {
                    deptStudents = deptStudents.filter(s => s.batchYear === parseInt(selectedBatchYear));
                }
                if (departmentView === 'students' && selectedSection) {
                    deptStudents = deptStudents.filter(s => s.section === selectedSection);
                }

                return (
                    <div className="mt-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center">
                                <button onClick={() => setSelectedDepartment(null)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 mr-4 font-medium">← Back to Departments</button>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {selectedDepartment.name} Department - {departmentView === 'faculty' ? 'Faculty' : 'Students'}
                                </h3>
                            </div>
                            {departmentView === 'students' && (
                                <div className="flex gap-3">
                                    <select
                                        value={selectedBatchYear}
                                        onChange={(e) => setSelectedBatchYear(e.target.value)}
                                        className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 px-3 text-gray-900 dark:text-white text-sm"
                                    >
                                        <option value="">All Batches</option>
                                        {batchYears.map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                    <select
                                        value={selectedSection}
                                        onChange={(e) => setSelectedSection(e.target.value)}
                                        className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 px-3 text-gray-900 dark:text-white text-sm"
                                    >
                                        <option value="">All Sections</option>
                                        {sections.map(sec => (
                                            <option key={sec} value={sec}>Section {sec}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 p-4">
                            {departmentView === 'faculty' && (
                                <ul className="divide-y divide-gray-700">
                                    {deptFaculty.map(f => (
                                        <li key={f.id} className="py-3 flex justify-between items-center text-gray-900 dark:text-white">
                                            <div>
                                                <button onClick={() => navigate(`/admin/faculty/${f.id}`)} className="font-medium text-lg text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 hover:underline text-left">
                                                    {f.name} {f.designation ? `(${f.designation})` : ''}
                                                </button>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">{f.subject || 'No Subject'} | Contact: {f.contact || 'N/A'}</p>
                                            </div>
                                            <button onClick={() => navigate(`/admin/faculty/${f.id}`)} className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded transition-colors">Open</button>
                                        </li>
                                    ))}
                                    {deptFaculty.length === 0 && <p className="text-gray-500 text-center py-4">No faculty members found in this department.</p>}
                                </ul>
                            )}
                            {departmentView === 'students' && (
                                <ul className="divide-y divide-gray-700">
                                    {deptStudents.map(s => (
                                        <li key={s.id} className="py-3 flex justify-between items-center text-gray-900 dark:text-white">
                                            <div>
                                                <button onClick={() => navigate(`/admin/student/${s.id}`)} className="font-medium text-lg text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 hover:underline text-left">
                                                    {s.name}
                                                </button>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    Reg: {s.regNumber} | Batch: {s.batchYear || 'N/A'} | Section: {s.section || 'N/A'} | Mobile: {s.mobile || 'N/A'}
                                                </p>
                                            </div>
                                            <button onClick={() => navigate(`/admin/student/${s.id}`)} className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded transition-colors">Open</button>
                                        </li>
                                    ))}
                                    {deptStudents.length === 0 && <p className="text-gray-500 text-center py-4">No students found in this department.</p>}
                                </ul>
                            )}
                        </div>
                    </div>
                );
            }

            return (
                <div className="mt-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Departments List</h3>
                        <button onClick={() => openAddModal('add_department')} className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md transition-colors">
                            <Plus className="h-4 w-4 mr-2" /> Add Department
                        </button>
                    </div>
                    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {departments.map((d) => (
                            <li key={d.id} className="col-span-1 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-700 hover:border-indigo-500 transition-colors">
                                <div className="w-full flex items-center justify-between p-6 space-x-6">
                                    <div className="flex-1 truncate">
                                        <div className="flex items-center justify-between space-x-3">
                                            <h3 className="text-gray-900 dark:text-white text-lg font-medium truncate">{d.name}</h3>
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteDepartment(d.id);
                                                }}
                                                className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-500/10 transition-colors"
                                                title="Delete Department"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 bg-gray-50 dark:bg-gray-900 bg-opacity-50">
                                    <button
                                        onClick={() => { setSelectedDepartment(d); setDepartmentView('students'); }}
                                        className="py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-700 flex justify-center items-center transition-colors"
                                    >
                                        <GraduationCap className="w-4 h-4 mr-2" /> Students
                                    </button>
                                    <button
                                        onClick={() => { setSelectedDepartment(d); setDepartmentView('faculty'); }}
                                        className="py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:text-white flex justify-center items-center transition-colors"
                                    >
                                        <Users className="w-4 h-4 mr-2" /> Faculty
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            );
        }

        if (activeTab === 'admins') {
            return (
                <div className="mt-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Administrators</h3>
                        <button onClick={() => openAddModal('add_admin')} className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md transition-colors">
                            <Plus className="h-4 w-4 mr-2" /> Add Admin
                        </button>
                    </div>
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-900">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Email</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created At</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {admins.map((admin) => (
                                    <tr key={admin.id} className="hover:bg-gray-100 dark:bg-gray-750">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{admin.name || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{admin.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 capitalize">{admin.role}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{new Date(admin.createdAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => handleDeleteAdmin(admin.id)} className="text-red-400 hover:text-red-300"><Trash2 className="h-4 w-4" /></button>
                                        </td>
                                    </tr>
                                ))}
                                {admins.length === 0 && (
                                    <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No administrators found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        }

        if (activeTab === 'hods') {
            return (
                <div className="mt-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Head of Departments</h3>
                        <button onClick={() => openAddModal('add_hod')} className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md transition-colors">
                            <Plus className="h-4 w-4 mr-2" /> Add HOD
                        </button>
                    </div>
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-900">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Email</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Contact</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {hods.map((hod) => (
                                    <tr key={hod.id} className="hover:bg-gray-100 dark:bg-gray-750">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{hod.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{hod.Department?.name || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{hod.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{hod.contact || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => navigate(`/admin/faculty/${hod.id}`)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 mr-3 px-2 py-1 bg-indigo-600/20 rounded">Open</button>
                                            <button onClick={() => openEditModal('edit_hod', hod)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 mr-3"><Edit className="h-4 w-4 inline" /></button>
                                            <button onClick={() => handleDeleteHod(hod.id)} className="text-red-400 hover:text-red-300"><Trash2 className="h-4 w-4" /></button>
                                        </td>
                                    </tr>
                                ))}
                                {hods.length === 0 && (
                                    <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No HODs found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        }

        if (activeTab === 'event-announcements') {
            return (
                <EventAnnouncementManagement departments={departments} />
            );
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 page-transition">
            <Navbar title="Administrator Dashboard" />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    {renderTabs()}
                    {renderContent()}
                </div>
            </main>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={modalType.includes('faculty') ? (modalType === 'add_faculty' ? 'Add Faculty' : 'Edit Faculty') : modalType.includes('student') ? (modalType === 'add_student' ? 'Add Student' : 'Edit Student') : modalType.includes('hod') ? (modalType === 'add_hod' ? 'Add HOD' : 'Edit HOD') : modalType === 'add_department' ? 'Add Department' : 'Add Admin'}
            >
                <form onSubmit={handleFormSubmit} className="space-y-4">

                    {modalType === 'add_department' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department Name</label>
                            <input required type="text" name="name" value={formData.name || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                        </div>
                    )}

                    {(modalType === 'add_faculty' || modalType === 'add_student' || modalType === 'add_admin' || modalType === 'add_hod') && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email (for login)</label>
                                <input required type="email" name="email" value={formData.email || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                                <input required type="password" name="password" value={formData.password || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                        </>
                    )}

                    {(!modalType.includes('admin') && modalType !== 'add_department') || modalType === 'add_admin' ? (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                            <input required type="text" name="name" value={formData.name || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                        </div>
                    ) : null}

                    {!modalType.includes('admin') && modalType !== 'add_department' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                            <select name="departmentId" value={formData.departmentId || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white">
                                <option value="">Select Department</option>
                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                        </div>
                    )}

                    {modalType.includes('faculty') && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Designation</label>
                                <input type="text" name="designation" value={formData.designation || ''} onChange={handleInputChange} placeholder="e.g. Professor, Assistant Professor" className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Qualification</label>
                                <input type="text" name="qualification" value={formData.qualification || ''} onChange={handleInputChange} placeholder="e.g. Ph.D. in Computer Science" className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                                <input type="text" name="subject" value={formData.subject || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact</label>
                                <input type="text" name="contact" value={formData.contact || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                            {modalType === 'edit_faculty' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Attendance Percentage (%)</label>
                                    <input type="number" step="0.01" max="100" min="0" name="attendance_percentage" value={formData.attendance_percentage || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                                </div>
                            )}
                        </>
                    )}

                    {modalType.includes('hod') && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact</label>
                                <input type="text" name="contact" value={formData.contact || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                        </>
                    )}

                    {modalType.includes('student') && (
                        <>
                            {(modalType === 'add_student' || modalType === 'edit_student') && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Registration Number</label>
                                    <input required type="text" name="regNumber" value={formData.regNumber || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                                </div>
                            )}
                            {modalType === 'edit_student' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Exam Results</label>
                                    <textarea name="examResults" value={formData.examResults || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white h-24" />
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mobile</label>
                                <input type="text" name="mobile" value={formData.mobile || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Batch Year</label>
                                <input required type="number" name="batchYear" value={formData.batchYear || ''} onChange={handleInputChange} placeholder="e.g. 2024" className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Section</label>
                                <input type="text" name="section" value={formData.section || ''} onChange={handleInputChange} placeholder="e.g. A, B, C" className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
                                <input type="date" name="dob" value={formData.dob || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                            </div>
                        </>
                    )}

                    {!modalType.includes('admin') && modalType !== 'add_department' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                            <input type="text" name="address" value={formData.address || ''} onChange={handleInputChange} className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white" />
                        </div>
                    )}

                    <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
                        <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-gray-900 dark:text-white hover:bg-indigo-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm">
                            Save Record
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

export default AdminDashboard;
