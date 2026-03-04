import React, { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const DomainModal = ({ show, onClose, domain, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        difficulty: 'Beginner',
        timeLimit: 30, // Default 30 mins
        passThresholds: {
            easy: 70,
            medium: 70,
            hard: 70
        },
        mcqCount: 10,
        programmingCount: 2
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (domain) {
            setFormData({
                name: domain.name || '',
                description: domain.description || '',
                difficulty: domain.difficulty || 'Beginner',
                timeLimit: domain.timeLimit || 30,
                passThresholds: domain.passThresholds || {
                    easy: 70,
                    medium: 70,
                    hard: 70
                },
                mcqCount: domain.mcqQuestions?.length || 0,
                programmingCount: domain.programmingQuestions?.length || 0
            });
        } else {
            // Reset form for new domain
            setFormData({
                name: '',
                description: '',
                difficulty: 'Beginner',
                timeLimit: 30,
                passThresholds: {
                    easy: 70,
                    medium: 70,
                    hard: 70
                },
                mcqCount: 0,
                programmingCount: 0
            });
        }
    }, [domain, show]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (domain) {
                // Update existing domain
                await api.put(`/admin/domains/${domain._id}`, formData);
                toast.success('Domain updated successfully');
            } else {
                // Create new domain
                await api.post('/admin/domains', formData);
                toast.success('Domain created successfully');
            }
            onSave();
            onClose();
        } catch (error) {
            console.error('Save domain error:', error);
            toast.error(error.response?.data?.message || 'Failed to save domain');
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
            <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
                <div className="flex justify-between items-center p-6 border-b border-white/10">
                    <h2 className="text-2xl font-bold text-white">
                        {domain ? 'Edit Domain' : 'Add New Domain'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition-colors"
                    >
                        <FiX size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Domain Name</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                placeholder="e.g. JavaScript"
                            />
                        </div>

                        {/* Description */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                            <textarea
                                required
                                rows="3"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                placeholder="Brief description of the assessment domain..."
                            ></textarea>
                        </div>

                        {/* Difficulty */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Difficulty</label>
                            <select
                                value={formData.difficulty}
                                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all appearance-none"
                            >
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                            </select>
                        </div>

                        {/* Time Limit */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Time Limit (mins)</label>
                            <input
                                type="number"
                                required
                                min="10"
                                max="180"
                                value={formData.timeLimit}
                                onChange={(e) => setFormData({ ...formData, timeLimit: parseInt(e.target.value) })}
                                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>

                        {/* Passing Thresholds */}
                        <div className="md:col-span-2 border-t border-white/10 pt-4 mt-2">
                            <h3 className="text-sm font-bold text-white mb-4">Passing Thresholds (%)</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-2">Easy Level</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        max="100"
                                        value={formData.passThresholds.easy}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            passThresholds: { ...formData.passThresholds, easy: parseInt(e.target.value) }
                                        })}
                                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-2">Medium Level</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        max="100"
                                        value={formData.passThresholds.medium}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            passThresholds: { ...formData.passThresholds, medium: parseInt(e.target.value) }
                                        })}
                                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-2">Hard Level</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        max="100"
                                        value={formData.passThresholds.hard}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            passThresholds: { ...formData.passThresholds, hard: parseInt(e.target.value) }
                                        })}
                                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary px-6 py-2.5 min-w-[120px] flex justify-center items-center"
                        >
                            {loading ? <div className="spinner-sm"></div> : (domain ? 'Update Domain' : 'Create Domain')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DomainModal;
