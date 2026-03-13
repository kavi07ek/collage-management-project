import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Search as SearchIcon, User as UserIcon, BookOpen, Briefcase, Eye, ExternalLink } from 'lucide-react';

const SearchResults = () => {
    const { user } = useContext(AuthContext);
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    const navigate = useNavigate();

    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (query) {
            handleSearch(query);
        }
    }, [query]);

    const handleSearch = async (searchQuery) => {
        setLoading(true);
        try {
            const res = await api.get(`/search?q=${encodeURIComponent(searchQuery)}`);
            if (res.data.success) {
                setResults(res.data.data);
            }
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleResultClick = (item) => {
        if (!user) return;

        // Route everyone using the shared profile routes
        if (item.type === 'Student') {
            navigate(`/profile/student/${item.id}`);
        } else if (item.type === 'Faculty') {
            navigate(`/profile/faculty/${item.id}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
            <Navbar title="Search Results" />

            <main className="max-w-5xl mx-auto px-4 py-8">
                <div className="mb-8 p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                        <span className="bg-indigo-100 dark:bg-indigo-900/50 p-2 rounded-lg mr-3">
                            <SearchIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        </span>
                        Results for "{query}"
                    </h1>
                </div>

                {loading ? (
                    <div className="flex justify-center my-12">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                    </div>
                ) : results.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow text-center border border-gray-200 dark:border-gray-700">
                        <p className="text-gray-500 dark:text-gray-400 text-lg">No students or faculty found matching your query.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {results.map((item, idx) => (
                            <div
                                key={`${item.type}-${item.id}-${idx}`}
                                className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow cursor-default flex flex-col justify-between"
                            >
                                <div className="flex items-start">
                                    <div className={`p-3 rounded-full mr-4 shrink-0 ${item.type === 'Student' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300' : 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300'}`}>
                                        <UserIcon className="w-6 h-6" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white capitalize truncate">{item.name}</h3>
                                        <div className="flex items-center text-sm font-medium mt-1 mb-2">
                                            <span className={`px-2 py-0.5 rounded-full text-xs ${item.type === 'Student' ? 'bg-blue-50 text-blue-700 dark:bg-blue-800 dark:text-blue-200' : 'bg-purple-50 text-purple-700 dark:bg-purple-800 dark:text-purple-200'}`}>
                                                {item.type}
                                            </span>
                                        </div>
                                        <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                                            <p className="flex items-center truncate">
                                                {item.type === 'Student' ? <BookOpen className="w-4 h-4 mr-2 shrink-0 text-gray-400" /> : <Briefcase className="w-4 h-4 mr-2 shrink-0 text-gray-400" />}
                                                {item.type === 'Student' ? 'Reg No: ' : 'Desig: '}
                                                {item.identifier || 'N/A'}
                                            </p>
                                            <p className="truncate block w-full" title={item.email}>Email: {item.email}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                                    <button
                                        onClick={() => handleResultClick(item)}
                                        className="inline-flex items-center px-4 py-2 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors text-sm font-medium border border-indigo-200 dark:border-indigo-800/50 shadow-sm"
                                    >
                                        View Profile
                                        <ExternalLink className="w-4 h-4 ml-2" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default SearchResults;
