import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { FiSearch, FiDownload, FiEye, FiX, FiCheckCircle, FiXCircle, FiCalendar, FiTarget, FiTrash2 } from 'react-icons/fi';

const StudentDetailsModal = ({ student, onClose }) => {
    if (!student) return null;

    // Group test results by domain
    const testsByDomain = student.testResults?.reduce((acc, test) => {
        if (!acc[test.domain]) {
            acc[test.domain] = [];
        }
        acc[test.domain].push(test);
        return acc;
    }, {}) || {};

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-slide-up">
                {/* Header */}
                <div className="p-6 border-b border-slate-700 flex justify-between items-start bg-slate-800/50">
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-1">{student.name}</h2>
                        <div className="flex items-center space-x-3 text-sm text-slate-400">
                            <span>{student.email}</span>
                            <span>•</span>
                            <span className="capitalize">{student.role}</span>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
                    >
                        <FiX size={24} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                            <div className="text-sm text-slate-400 mb-1">Domains Passed</div>
                            <div className="text-2xl font-bold text-emerald-400">{student.domains?.length || 0}</div>
                        </div>
                        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                            <div className="text-sm text-slate-400 mb-1">Total Tests Taken</div>
                            <div className="text-2xl font-bold text-blue-400">{student.testResults?.length || 0}</div>
                        </div>
                        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                            <div className="text-sm text-slate-400 mb-1">Certificates Earned</div>
                            <div className="text-2xl font-bold text-amber-400">{student.certificates?.length || 0}</div>
                        </div>
                    </div>

                    {/* Domain Breakdown */}
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                        <FiTarget className="mr-2 text-blue-400" />
                        Domain Performance History
                    </h3>

                    <div className="space-y-4">
                        {Object.keys(testsByDomain).length === 0 ? (
                            <div className="text-center py-8 text-slate-500 bg-slate-800/20 rounded-lg border border-slate-700/50">
                                No test attempts recorded yet.
                            </div>
                        ) : (
                            Object.entries(testsByDomain).map(([domain, tests]) => (
                                <div key={domain} className="bg-slate-800/30 rounded-lg border border-slate-700 overflow-hidden">
                                    <div className="px-4 py-3 bg-slate-800/80 border-b border-slate-700 flex justify-between items-center">
                                        <h4 className="font-semibold text-white">{domain}</h4>
                                        <span className="text-xs font-medium px-2 py-1 rounded bg-slate-700 text-slate-300">
                                            {tests.length} Attempt{tests.length !== 1 && 's'}
                                        </span>
                                    </div>
                                    <div className="divide-y divide-slate-700/50">
                                        {tests.sort((a, b) => new Date(b.dateCompleted) - new Date(a.dateCompleted)).map((test, idx) => (
                                            <div key={idx} className="px-4 py-3 flex items-center justify-between hover:bg-slate-800/50 transition-colors">
                                                <div className="flex items-center space-x-4">
                                                    {test.passed ? (
                                                        <FiCheckCircle className="text-emerald-500" size={18} title="Passed" />
                                                    ) : (
                                                        <FiXCircle className="text-red-500" size={18} title="Failed" />
                                                    )}
                                                    <div>
                                                        <div className="text-sm font-medium text-slate-200">
                                                            Score: {Math.round((test.score / test.totalQuestions) * 100)}%
                                                        </div>
                                                        <div className="text-xs text-slate-500 flex items-center mt-0.5">
                                                            <FiCalendar size={12} className="mr-1" />
                                                            {new Date(test.dateCompleted).toLocaleDateString()} at {new Date(test.dateCompleted).toLocaleTimeString()}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className={`text-xs px-2 py-1 rounded border ${test.passed
                                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                                                    }`}>
                                                    {test.passed ? 'PASSED' : 'FAILED'}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Certificates Section */}
                    {student.certificates?.length > 0 && (
                        <div className="mt-8">
                            <h3 className="text-lg font-bold text-white mb-4">Certificates</h3>
                            <div className="grid gap-3">
                                {student.certificates.map((cert) => (
                                    <div key={cert._id} className="bg-slate-800/30 p-3 rounded-lg border border-slate-700 flex justify-between items-center">
                                        <div>
                                            <div className="text-sm font-medium text-white">{cert.domain}</div>
                                            <div className="text-xs text-slate-500">
                                                Issued: {new Date(cert.dateIssued).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <span className="text-xs bg-amber-500/10 text-amber-500 px-2 py-1 rounded border border-amber-500/20">
                                            {cert.type === 'generated' ? 'Platform' : 'Uploaded'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const StudentManagement = () => {
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedStudent, setSelectedStudent] = useState(null);

    useEffect(() => {
        fetchStudents();
    }, []);

    const [activeTab, setActiveTab] = useState('students');
    const [certificates, setCertificates] = useState([]);
    const [certificateSearch, setCertificateSearch] = useState('');

    useEffect(() => {
        fetchStudents();
        fetchCertificates();
    }, []);

    const fetchCertificates = async () => {
        try {
            const response = await api.get('/admin/certificates');
            setCertificates(response.data.certificates || []);
        } catch (error) {
            toast.error('Failed to load certificates');
        }
    };

    const fetchStudents = async () => {
        try {
            const response = await api.get(`/admin/students?search=${search}`);
            setStudents(response.data.students || []);
        } catch (error) {
            toast.error('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchStudents();
    };

    const [selectedStartDomain, setSelectedStartDomain] = useState('');
    const [selectedDifficulty, setSelectedDifficulty] = useState(''); // 'Easy', 'Medium', 'Hard'
    const [selectedType, setSelectedType] = useState(''); // 'generated', 'uploaded'

    // Get unique domains from certificates for filter
    const uniqueDomains = [...new Set(certificates.map(c => c.domain).filter(Boolean))].sort();

    const getFilteredCertificates = () => {
        let filtered = certificates;

        // Search Filter
        if (certificateSearch.trim()) {
            const query = certificateSearch.toLowerCase();
            filtered = filtered.filter(cert =>
                cert.studentName.toLowerCase().includes(query) ||
                cert.studentEmail.toLowerCase().includes(query) ||
                cert.domain.toLowerCase().includes(query)
            );
        }

        // Domain Filter
        if (selectedStartDomain) {
            filtered = filtered.filter(cert => cert.domain === selectedStartDomain);
        }

        // Difficulty Filter
        if (selectedDifficulty) {
            filtered = filtered.filter(cert => {
                const diff = cert.difficulty || 'medium';
                return diff.toLowerCase() === selectedDifficulty.toLowerCase();
            });
        }

        // Type Filter
        if (selectedType) {
            filtered = filtered.filter(cert => cert.type === selectedType);
        }

        return filtered;
    };

    const handleDownload = async (studentId, certId, view = false) => {
        try {
            const response = await api.get(`/admin/certificates/download/${studentId}/${certId}${view ? '?view=true' : ''}`, {
                responseType: 'blob'
            });

            // Create a blob URL
            const file = new Blob([response.data], { type: 'application/pdf' });
            const fileURL = URL.createObjectURL(file);

            if (view) {
                // Open in new tab
                window.open(fileURL, '_blank');
            } else {
                // Download
                const link = document.createElement('a');
                link.href = fileURL;
                link.setAttribute('download', `certificate-${certId}.pdf`);
                document.body.appendChild(link);
                link.click();
                link.remove();
            }
        } catch (error) {
            console.error('Download error:', error);
            toast.error('Failed to download certificate. ' + (error.response?.data?.message || ''));
        }
    };

    const handleDeleteCertificate = async (studentId, certId) => {
        if (!window.confirm('Are you sure you want to delete this certificate? This action cannot be undone.')) {
            return;
        }

        try {
            await api.delete(`/admin/certificates/${studentId}/${certId}`);
            toast.success('Certificate deleted successfully');
            fetchCertificates(); // Refresh the list
            fetchStudents(); // Also refresh students to update counts
        } catch (error) {
            console.error('Delete error:', error);
            toast.error('Failed to delete certificate: ' + (error.response?.data?.message || 'Server error'));
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="min-h-screen flex items-center justify-center">
                    <div className="spinner"></div>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="py-8 pt-12">
                <div className="max-w-7xl mx-auto px-4">
                    <h1 className="text-4xl font-bold text-white mb-8 animate-fade-in">Student Management</h1>

                    {/* Tabs */}
                    <div className="flex space-x-4 mb-8">
                        <button
                            onClick={() => setActiveTab('students')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'students'
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            Students
                        </button>
                        <button
                            onClick={() => setActiveTab('progress')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'progress'
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            Student Levels
                        </button>
                        <button
                            onClick={() => setActiveTab('certificates')}
                            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'certificates'
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            All Certificates
                        </button>
                    </div>

                    {activeTab === 'students' ? (
                        <>
                            {/* Search */}
                            <div className="glass-card p-6 mb-8 animate-slide-up">
                                <form onSubmit={handleSearch} className="flex space-x-4">
                                    <div className="flex-1 relative">
                                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder="Search by name or email..."
                                            className="w-full bg-slate-800/50 pl-10 pr-4 py-3 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                        />
                                    </div>
                                    <button type="submit" className="btn-primary">Search</button>
                                </form>
                            </div>

                            {/* Students Table */}
                            <div className="glass-card overflow-hidden animate-slide-up" style={{ animationDelay: '100ms' }}>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full">
                                        <thead>
                                            <tr className="border-b border-slate-700/50 bg-slate-800/20">
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Name</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Tests Completed</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Domains Passed</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Certificates</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-700/50">
                                            {students.map((student) => (
                                                <tr
                                                    key={student._id}
                                                    onClick={() => setSelectedStudent(student)}
                                                    className="hover:bg-slate-800/30 transition-colors cursor-pointer group"
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">{student.name}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-slate-400">{student.email}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-white">{student.testResults?.length || 0}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-white">{student.domains?.length || 0}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-emerald-400 font-medium">{student.certificates?.length || 0}</div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    ) : activeTab === 'progress' ? (
                        /* Student Levels Tab */
                        <div className="glass-card overflow-hidden animate-slide-up">
                            <div className="p-6 border-b border-slate-700/50">
                                <h3 className="text-lg font-bold text-white mb-2">Student Progress Levels</h3>
                                <p className="text-sm text-slate-400">Current standing of students across all domains based on passed tests.</p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full">
                                    <thead>
                                        <tr className="border-b border-slate-700/50 bg-slate-800/20">
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Student Name</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Domain</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Level</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Last Activity</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-700/50">
                                        {(() => {
                                            const progressData = [];
                                            students.forEach(student => {
                                                if (!student.testResults) return;

                                                // Group passed tests by domain
                                                const passedByDomain = {};
                                                student.testResults.filter(t => t.passed).forEach(test => {
                                                    if (!passedByDomain[test.domain]) passedByDomain[test.domain] = new Set();
                                                    passedByDomain[test.domain].add(test.difficulty || 'medium');
                                                });

                                                // Determine level for each domain
                                                Object.keys(passedByDomain).forEach(domain => {
                                                    const levels = passedByDomain[domain];
                                                    let currentLevel = 'Beginner';
                                                    let colorClass = 'text-slate-400';
                                                    let bgClass = 'bg-slate-500/10 border-slate-500/20';

                                                    if (levels.has('hard')) {
                                                        currentLevel = 'Mastery / Hard';
                                                        colorClass = 'text-rose-400';
                                                        bgClass = 'bg-rose-500/10 border-rose-500/20';
                                                    } else if (levels.has('medium')) {
                                                        currentLevel = 'Intermediate / Medium';
                                                        colorClass = 'text-amber-400';
                                                        bgClass = 'bg-amber-500/10 border-amber-500/20';
                                                    } else if (levels.has('easy')) {
                                                        currentLevel = 'Novice / Easy';
                                                        colorClass = 'text-emerald-400';
                                                        bgClass = 'bg-emerald-500/10 border-emerald-500/20';
                                                    }

                                                    // Use the latest date from all tests in this domain
                                                    const lastActivity = student.testResults
                                                        .filter(t => t.domain === domain)
                                                        .sort((a, b) => new Date(b.dateCompleted) - new Date(a.dateCompleted))[0]?.dateCompleted;

                                                    progressData.push({
                                                        id: `${student._id}-${domain}`,
                                                        name: student.name,
                                                        domain: domain,
                                                        level: currentLevel,
                                                        colorClass,
                                                        bgClass,
                                                        lastActivity
                                                    });
                                                });
                                            });

                                            return progressData.length > 0 ? progressData.map((item) => (
                                                <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-white">{item.name}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-white">{item.domain}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 py-1 text-xs rounded border ${item.bgClass} ${item.colorClass}`}>
                                                            {item.level}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-slate-400">
                                                            {item.lastActivity ? new Date(item.lastActivity).toLocaleDateString() : 'N/A'}
                                                        </div>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                                                        No student progress data available.
                                                    </td>
                                                </tr>
                                            );
                                        })()}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        /* Certificates Table */
                        <>
                            <div className="glass-card p-6 mb-8 animate-slide-up">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                                    {/* Domain Filter */}
                                    <select
                                        value={selectedStartDomain}
                                        onChange={(e) => setSelectedStartDomain(e.target.value)}
                                        className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all appearance-none"
                                    >
                                        <option value="">All Domains</option>
                                        {uniqueDomains.map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>

                                    {/* Difficulty Filter */}
                                    <select
                                        value={selectedDifficulty}
                                        onChange={(e) => setSelectedDifficulty(e.target.value)}
                                        className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all appearance-none"
                                    >
                                        <option value="">All Difficulties</option>
                                        <option value="easy">Easy</option>
                                        <option value="medium">Medium</option>
                                        <option value="hard">Hard</option>
                                    </select>

                                    {/* Type Filter */}
                                    <select
                                        value={selectedType}
                                        onChange={(e) => setSelectedType(e.target.value)}
                                        className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all appearance-none"
                                    >
                                        <option value="">All Types</option>
                                        <option value="generated">Platform</option>
                                        <option value="uploaded">Uploaded</option>
                                    </select>
                                </div>

                                <div className="relative">
                                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        value={certificateSearch}
                                        onChange={(e) => setCertificateSearch(e.target.value)}
                                        placeholder="Search certificates by name, email, or domain..."
                                        className="w-full bg-slate-800/50 pl-10 pr-4 py-3 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="glass-card overflow-hidden animate-slide-up">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full">
                                        <thead>
                                            <tr className="border-b border-slate-700/50 bg-slate-800/20">
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Student Name</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Domain</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Type</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Date Issued</th>
                                                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-700/50">
                                            {getFilteredCertificates().map((cert) => (
                                                <tr key={cert.certificateId} className="hover:bg-slate-800/30 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-white">{cert.studentName}</div>
                                                        <div className="text-xs text-slate-500">{cert.studentEmail}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-white">{cert.domain}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 py-1 text-xs rounded-full border ${cert.type === 'generated'
                                                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                                                            : 'border-blue-500/30 bg-blue-500/10 text-blue-400'
                                                            }`}>
                                                            {cert.type === 'generated' ? 'Platform Certificate' : 'External/Uploaded'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-slate-400">
                                                            {new Date(cert.dateIssued).toLocaleDateString()}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <div className="flex justify-end space-x-2">
                                                            <button
                                                                onClick={() => handleDownload(cert.studentId, cert.certificateId, true)}
                                                                className="text-blue-400 hover:text-blue-300 transition-colors p-2"
                                                                title="View Certificate"
                                                            >
                                                                <FiEye size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDownload(cert.studentId, cert.certificateId, false)}
                                                                className="text-emerald-400 hover:text-emerald-300 transition-colors p-2"
                                                                title="Download Certificate"
                                                            >
                                                                <FiDownload size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteCertificate(cert.studentId, cert.certificateId)}
                                                                className="text-rose-400 hover:text-rose-300 transition-colors p-2"
                                                                title="Delete Certificate"
                                                            >
                                                                <FiTrash2 size={18} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {getFilteredCertificates().length === 0 && (
                                                <tr>
                                                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                                                        No certificates found matching "{certificateSearch}"
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Student Details Modal */}
            {selectedStudent && (
                <StudentDetailsModal
                    student={selectedStudent}
                    onClose={() => setSelectedStudent(null)}
                />
            )}
        </>
    );
};

export default StudentManagement;
