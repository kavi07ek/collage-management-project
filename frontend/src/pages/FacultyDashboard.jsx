import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import EventAnnouncementManagement from '../components/EventAnnouncementManagement';
import { Users, GraduationCap, Calendar, Save } from 'lucide-react';

const FacultyDashboard = () => {
    const location = useLocation();
    const [students, setStudents] = useState([]);
    const [activeTab, setActiveTab] = useState('directory');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [attendanceRecords, setAttendanceRecords] = useState({}); // { studentId: 'present' | 'absent' }
    const [isSaving, setIsSaving] = useState(false);

    // New states for the Date Filter feature
    const [filterStartDate, setFilterStartDate] = useState('');
    const [filterEndDate, setFilterEndDate] = useState('');
    const [selectedStudentForDailyView, setSelectedStudentForDailyView] = useState(null);
    const [dailyAttendanceDetails, setDailyAttendanceDetails] = useState([]);
    const [isFetchingDetails, setIsFetchingDetails] = useState(false);
    const [selectedSectionFilter, setSelectedSectionFilter] = useState('');

    useEffect(() => {
        fetchStudents();
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tab = params.get('tab');
        if (tab && ['directory', 'attendance', 'event-announcements'].includes(tab)) {
            setActiveTab(tab);
        }
    }, [location.search]);

    useEffect(() => {
        if (activeTab === 'attendance' && students.length > 0) {
            fetchAttendanceForDate(selectedDate);
        }
    }, [activeTab, selectedDate, students]);

    const fetchStudents = async () => {
        try {
            let url = '/faculty/students';
            if (filterStartDate && filterEndDate) {
                url += `?startDate=${filterStartDate}&endDate=${filterEndDate}`;
            }
            const { data } = await api.get(url);
            setStudents(data);
        } catch (e) { console.error('Error fetching students:', e); }
    };

    const fetchStudentDailyDetails = async (studentId) => {
        try {
            setIsFetchingDetails(true);
            let url = `/faculty/student-daily?studentId=${studentId}`;
            if (filterStartDate && filterEndDate) {
                url += `&startDate=${filterStartDate}&endDate=${filterEndDate}`;
            }
            const { data } = await api.get(url);
            setDailyAttendanceDetails(data);
            setSelectedStudentForDailyView(studentId);
        } catch (e) {
            console.error('Error fetching student daily details:', e);
        } finally {
            setIsFetchingDetails(false);
        }
    };

    const fetchAttendanceForDate = async (date) => {
        try {
            const { data } = await api.get(`/faculty/attendance?date=${date}`);
            const recordsMap = {};
            data.forEach(record => {
                recordsMap[record.studentId] = record.status;
            });
            // Auto-fill present for students without a record yet
            students.forEach(s => {
                if (!recordsMap[s.id]) {
                    recordsMap[s.id] = 'present';
                }
            });
            setAttendanceRecords(recordsMap);
        } catch (e) {
            console.error('Error fetching attendance records:', e);
        }
    };

    const handleAttendanceToggle = (studentId) => {
        setAttendanceRecords(prev => ({
            ...prev,
            [studentId]: prev[studentId] === 'present' ? 'absent' : 'present'
        }));
    };

    const saveAttendance = async () => {
        try {
            setIsSaving(true);
            const recordsArray = Object.keys(attendanceRecords).map(studentId => ({
                studentId: parseInt(studentId),
                status: attendanceRecords[studentId]
            }));

            await api.post('/faculty/attendance', {
                date: selectedDate,
                records: recordsArray
            });

            alert('Attendance saved successfully!');
            fetchStudents(); // Refresh overall percentages in the main list
        } catch (e) {
            console.error('Error saving attendance:', e);
            alert('Failed to save attendance');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 page-transition">
            <Navbar title="Faculty Dashboard" />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">

                    <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                            <button
                                onClick={() => setActiveTab('directory')}
                                className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'directory'
                                        ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300'
                                    }`}
                            >
                                <Users className={`-ml-0.5 mr-2 h-5 w-5 ${activeTab === 'directory' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300'}`} />
                                Student Directory
                            </button>
                            <button
                                onClick={() => setActiveTab('attendance')}
                                className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'attendance'
                                        ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300'
                                    }`}
                            >
                                <Calendar className={`-ml-0.5 mr-2 h-5 w-5 ${activeTab === 'attendance' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300'}`} />
                                Mark Attendance
                            </button>
                            <button
                                onClick={() => setActiveTab('event-announcements')}
                                className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'event-announcements'
                                        ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300'
                                    }`}
                            >
                                <Calendar className={`-ml-0.5 mr-2 h-5 w-5 ${activeTab === 'event-announcements' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300'}`} />
                                Event Announcements
                            </button>
                        </nav>
                    </div>

                    {activeTab === 'directory' && (
                        <div className="mt-2 text-content">
                            {/* Date Filter + Section Filter Section */}
                            <div className="mb-6 bg-white dark:bg-gray-800 p-4 rounded-lg shadow border border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-end gap-4">
                                <div className="flex-1 w-full">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                                    <input 
                                        type="date" 
                                        value={filterStartDate} 
                                        onChange={(e) => setFilterStartDate(e.target.value)}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white"
                                    />
                                </div>
                                <div className="flex-1 w-full">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                                    <input 
                                        type="date" 
                                        value={filterEndDate} 
                                        onChange={(e) => setFilterEndDate(e.target.value)}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white"
                                    />
                                </div>
                                <div className="flex-1 w-full">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Section</label>
                                    <select
                                        value={selectedSectionFilter}
                                        onChange={(e) => setSelectedSectionFilter(e.target.value)}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 px-3 text-gray-900 dark:text-white"
                                    >
                                        <option value="">All Sections</option>
                                        {[...new Set(students.filter(s => s.section).map(s => s.section))].sort().map(sec => (
                                            <option key={sec} value={sec}>Section {sec}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex gap-2 w-full sm:w-auto">
                                    <button 
                                        onClick={fetchStudents}
                                        className="w-full sm:w-auto px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
                                    >
                                        Calculate
                                    </button>
                                    <button 
                                        onClick={() => { setFilterStartDate(''); setFilterEndDate(''); setSelectedSectionFilter(''); setTimeout(fetchStudents, 0); }}
                                        className="w-full sm:w-auto px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition"
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>

                            {/* Details Modal */}
                            {selectedStudentForDailyView && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md flex flex-col max-h-[90vh]">
                                        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50 rounded-t-lg">
                                            <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
                                                <Calendar className="w-5 h-5 mr-2 text-indigo-500" />
                                                Daily Attendance Details
                                            </h3>
                                            <button onClick={() => setSelectedStudentForDailyView(null)} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors">
                                                <span className="sr-only">Close</span>
                                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </div>
                                        <div className="px-6 py-4 overflow-y-auto flex-1">
                                            {dailyAttendanceDetails.length === 0 ? (
                                                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No attendance records found for this period.</p>
                                            ) : (
                                                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                                                    {dailyAttendanceDetails.map((log) => (
                                                        <li key={log.id} className="py-3 flex justify-between items-center">
                                                            <span className="text-sm font-medium text-gray-900 dark:text-gray-200">{new Date(log.date).toLocaleDateString()}</span>
                                                            <span className={`px-2 py-1 text-xs rounded-full font-medium ${log.status === 'present' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                                                                {log.status === 'present' ? 'Present' : 'Absent'}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 rounded-b-lg">
                                            <button 
                                                onClick={() => setSelectedStudentForDailyView(null)}
                                                className="w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                                            >
                                                Close
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                                <table className="min-w-full divide-y divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-900">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Reg No.</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Section</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Attendance</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700">
                                        {(selectedSectionFilter ? students.filter(s => s.section === selectedSectionFilter) : students).map((s) => (
                                            <tr key={s.id} className="hover:bg-gray-100 dark:bg-gray-750 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{s.regNumber}</td>
                                                <td className="px-6 py-4 whitespace-nowrap border-l border-transparent hover:border-indigo-500">
                                                    <Link to={`/profile/student/${s.id}`} className="flex items-center group cursor-pointer block">
                                                        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                                                            <GraduationCap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{s.name}</div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">{s.mobile}</div>
                                                        </div>
                                                    </Link>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{s.Department?.name || 'N/A'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                                    {s.section ? <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded font-medium">{s.section}</span> : 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col items-start gap-2">
                                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${s.attendance_percentage > 75 ? 'bg-green-100/10 text-green-400' : 'bg-red-100/10 text-red-400'}`}>
                                                            {s.attendance_percentage}%
                                                        </span>
                                                        <button 
                                                            onClick={() => fetchStudentDailyDetails(s.id)}
                                                            className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 underline transition-colors"
                                                        >
                                                            Daily Details
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {students.length === 0 && (
                                            <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">No students assigned</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'attendance' && (
                        <div className="mt-2 text-content">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
                                <div className="flex items-center">
                                    <label htmlFor="date-picker" className="mr-3 text-sm font-medium text-gray-700 dark:text-gray-300">Select Date:</label>
                                    <input
                                        id="date-picker"
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900 dark:text-white"
                                    />
                                </div>
                                <button
                                    onClick={saveAttendance}
                                    disabled={isSaving || students.length === 0}
                                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
                                >
                                    <Save className="h-4 w-4 mr-2" />
                                    {isSaving ? 'Saving...' : 'Save Attendance'}
                                </button>
                            </div>

                            <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                                <table className="min-w-full divide-y divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-900">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Reg No.</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Section</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700">
                                        {students.map((s) => (
                                            <tr key={s.id} className="hover:bg-gray-100 dark:bg-gray-750 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{s.regNumber}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{s.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                                    {s.section ? <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded font-medium">{s.section}</span> : '—'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                                    <button
                                                        onClick={() => handleAttendanceToggle(s.id)}
                                                        className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${attendanceRecords[s.id] === 'present' ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}
                                                    >
                                                        <span className="sr-only">Toggle Attendance</span>
                                                        <span
                                                            className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${attendanceRecords[s.id] === 'present' ? 'translate-x-5' : 'translate-x-0'}`}
                                                        />
                                                    </button>
                                                    <span className={`ml-3 inline-block w-16 text-left text-sm font-medium ${attendanceRecords[s.id] === 'present' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400'}`}>
                                                        {attendanceRecords[s.id] === 'present' ? 'Present' : 'Absent'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                        {students.length === 0 && (
                                            <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">No students available to mark.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'event-announcements' && (
                        <div className="mt-2 text-content">
                            <EventAnnouncementManagement departments={[]} />
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default FacultyDashboard;
