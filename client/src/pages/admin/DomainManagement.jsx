import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit, FiTrash, FiUpload, FiDownload, FiSearch } from 'react-icons/fi';
import DomainModal from '../../components/admin/DomainModal';

const DomainManagement = () => {
    const [domains, setDomains] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingDomain, setEditingDomain] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredDomains = domains.filter(domain =>
        domain.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    useEffect(() => {
        fetchDomains();
    }, []);

    const fetchDomains = async () => {
        try {
            const response = await api.get('/admin/domains');
            setDomains(response.data.domains || []);
        } catch (error) {
            toast.error('Failed to load domains');
        } finally {
            setLoading(false);
        }
    };

    const fileInputRef = React.useRef(null);
    const [importDomainId, setImportDomainId] = useState(null);

    const handleImportClick = (domainId) => {
        setImportDomainId(domainId);
        fileInputRef.current.click();
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            setLoading(true);
            const response = await api.post(`/admin/domains/${importDomainId}/import`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success(response.data.message);
            fetchDomains();
        } catch (error) {
            console.error('Import error:', error);
            toast.error(error.response?.data?.message || 'Failed to import questions');
        } finally {
            setLoading(false);
            e.target.value = null; // Reset input
            setImportDomainId(null);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this domain?')) return;

        try {
            await api.delete(`/admin/domains/${id}`);
            toast.success('Domain deleted successfully');
            fetchDomains();
        } catch (error) {
            toast.error('Failed to delete domain');
        }
    };

    const handleDownloadTemplate = () => {
        const templateContent = `[MCQ]
Question: What is 2 + 2?
Option A: 3
Option B: 4
Option C: 5
Option D: 6
Answer: B

[CODE]
Title: Sum of Two Numbers
Description: Write a function that takes two numbers (a and b) and returns their sum.
Difficulty: Easy
Input: 5 10
Output: 15
Input: -2 2
Output: 0

[DS]
Title: Reverse Linked List
Description: Given the head of a singly linked list, reverse the list, and return the reversed list.
Difficulty: Medium
Input: 1 2 3 4 5
Output: 5 4 3 2 1

[OOP]
Title: Shape Area
Description: Create a class Shape with a method area(). Create subclass Circle and Rectangle.
Difficulty: Medium
Input: Circle 5
Output: 78.5
`;
        const blob = new Blob([templateContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'question_import_with_ds_oop_template.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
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
                    <div className="flex justify-between items-center mb-8 animate-fade-in">
                        <h1 className="text-4xl font-bold text-white">Domain Management</h1>
                        <div className="flex space-x-4">
                            <button
                                onClick={handleDownloadTemplate}
                                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center space-x-2 transition-colors"
                            >
                                <FiDownload />
                                <span>Download Template</span>
                            </button>
                            <button
                                onClick={() => setShowModal(true)}
                                className="btn-primary inline-flex items-center space-x-2"
                            >
                                <FiPlus />
                                <span>Add Domain</span>
                            </button>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="glass-card p-6 mb-8 animate-slide-up">
                        <div className="relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search domains..."
                                className="w-full bg-slate-800/50 pl-10 pr-4 py-3 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Domains Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredDomains.map((domain, index) => {
                            const dsCount = domain.programmingQuestions?.filter(q => q.category === 'DS').length || 0;
                            const oopCount = domain.programmingQuestions?.filter(q => q.category === 'OOP').length || 0;

                            return (
                                <div
                                    key={domain._id}
                                    className="glass-card p-6 card-hover group animate-slide-up"
                                    style={{ animationDelay: `${index * 100}ms` }}
                                >
                                    <div className="flex justify-end items-start mb-6">
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleImportClick(domain._id)}
                                                className="p-2 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors"
                                                title="Import Questions (Word/PDF/Text)"
                                            >
                                                <FiUpload size={18} />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setEditingDomain(domain);
                                                    setShowModal(true);
                                                }}
                                                className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors"
                                            >
                                                <FiEdit size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(domain._id)}
                                                className="p-2 text-rose-400 hover:bg-rose-500/20 rounded-lg transition-colors"
                                            >
                                                <FiTrash size={18} />
                                            </button>
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{domain.name}</h3>
                                    <p className="text-slate-400 text-sm mb-6 h-10 line-clamp-2">{domain.description}</p>
                                    <div className="flex justify-between text-sm py-3 border-t border-slate-700/50">
                                        <span className="text-slate-400">
                                            <span className="text-white font-medium">{domain.mcqQuestions?.length || 0}</span> MCQs
                                        </span>
                                        <div className="flex flex-col items-end">
                                            <span className="text-slate-400">
                                                <span className="text-white font-medium">{domain.programmingQuestions?.length || 0}</span> Code
                                            </span>
                                            {(dsCount > 0 || oopCount > 0) && (
                                                <span className="text-[10px] text-slate-500 mt-1">
                                                    {dsCount > 0 && <span>DS: {dsCount}</span>}
                                                    {dsCount > 0 && oopCount > 0 && <span className="mx-1">|</span>}
                                                    {oopCount > 0 && <span>OOP: {oopCount}</span>}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mt-2 text-right">
                                        <span className="text-xs text-slate-500">Popularity: <span className="text-blue-400">{domain.popularity || 0}</span></span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {domains.length === 0 && (
                        <div className="glass-card p-12 text-center animate-fade-in">
                            <p className="text-slate-500 text-lg">No domains yet. Click "Add Domain" to create one.</p>
                        </div>
                    )}
                </div>
            </div >
            <DomainModal
                show={showModal}
                onClose={() => {
                    setShowModal(false);
                    setEditingDomain(null);
                }}
                domain={editingDomain}
                onSave={fetchDomains}
            />
            <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept=".docx,.doc,.pdf,.txt"
                onChange={handleFileUpload}
            />
        </>
    );
};

export default DomainManagement;
