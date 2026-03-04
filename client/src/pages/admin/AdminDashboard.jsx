import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { FiUsers, FiFileText, FiAward, FiTrendingUp } from 'react-icons/fi';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalTests: 0,
        totalCertificates: 0,
        recentActivity: []
    });
    const [domainStats, setDomainStats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const [dashboardRes, domainRes] = await Promise.all([
                api.get('/admin/dashboard'),
                api.get('/admin/domain-stats')
            ]);
            setStats(dashboardRes.data.stats);
            setDomainStats(domainRes.data.stats);
        } catch (error) {
            toast.error('Failed to load dashboard');
        } finally {
            setLoading(false);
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

    // Chart Data
    const pieData = {
        labels: domainStats.map(d => d.name),
        datasets: [{
            data: domainStats.map(d => d.totalTests),
            backgroundColor: ['#0ea5e9', '#a855f7', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
        }]
    };

    const barData = {
        labels: domainStats.map(d => d.name),
        datasets: [{
            label: 'Average Score',
            data: domainStats.map(d => parseFloat(d.averageScore)),
            backgroundColor: '#667eea'
        }]
    };

    return (
        <>
            <Navbar />
            <div className="py-8 pt-12">
                <div className="max-w-7xl mx-auto px-4">
                    <h1 className="text-4xl font-bold text-white mb-8 animate-fade-in">Admin Dashboard</h1>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-slide-up">
                        <div className="glass-card p-6 card-hover group">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-400 text-sm font-medium uppercase tracking-wider">Total Students</p>
                                    <p className="text-4xl font-bold text-white mt-2 group-hover:text-blue-400 transition-colors">{stats.totalStudents}</p>
                                </div>
                                <div className="bg-blue-500/10 p-4 rounded-2xl group-hover:bg-blue-500/20 transition-colors">
                                    <FiUsers className="text-blue-400 group-hover:scale-110 transition-transform" size={28} />
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6 card-hover group">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-400 text-sm font-medium uppercase tracking-wider">Total Tests</p>
                                    <p className="text-4xl font-bold text-white mt-2 group-hover:text-violet-400 transition-colors">{stats.totalTests}</p>
                                </div>
                                <div className="bg-violet-500/10 p-4 rounded-2xl group-hover:bg-violet-500/20 transition-colors">
                                    <FiFileText className="text-violet-400 group-hover:scale-110 transition-transform" size={28} />
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6 card-hover group">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-400 text-sm font-medium uppercase tracking-wider">Certificates Issued</p>
                                    <p className="text-4xl font-bold text-white mt-2 group-hover:text-emerald-400 transition-colors">{stats.totalCertificates}</p>
                                </div>
                                <div className="bg-emerald-500/10 p-4 rounded-2xl group-hover:bg-emerald-500/20 transition-colors">
                                    <FiAward className="text-emerald-400 group-hover:scale-110 transition-transform" size={28} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
                        <div className="glass-card p-6">
                            <h2 className="text-xl font-bold text-white mb-6">Tests by Domain</h2>
                            <div className="chart-container">
                                <Pie
                                    data={pieData}
                                    options={{
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: {
                                                labels: { color: '#94a3b8' }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <h2 className="text-xl font-bold text-white mb-6">Average Scores by Domain</h2>
                            <div className="chart-container">
                                <Bar
                                    data={barData}
                                    options={{
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: {
                                                labels: { color: '#94a3b8' }
                                            }
                                        },
                                        scales: {
                                            x: {
                                                ticks: { color: '#94a3b8' },
                                                grid: { color: 'rgba(148, 163, 184, 0.1)' }
                                            },
                                            y: {
                                                ticks: { color: '#94a3b8' },
                                                grid: { color: 'rgba(148, 163, 184, 0.1)' }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
                        <h2 className="text-xl font-bold text-white mb-6">Recent Activity</h2>
                        {stats.recentActivity && stats.recentActivity.length > 0 ? (
                            <div className="space-y-4">
                                {stats.recentActivity.map((activity, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors border border-slate-700/50">
                                        <div>
                                            <p className="font-medium text-white">{activity.studentName}</p>
                                            <p className="text-sm text-slate-400">Completed {activity.domain}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-white">
                                                {activity.score}/{activity.totalQuestions}
                                            </p>
                                            <span className={`text-xs badge ${activity.passed ? 'badge-success' : 'badge-danger'}`}>
                                                {activity.passed ? 'Passed' : 'Failed'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-500 text-center py-8">No recent activity</p>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminDashboard;
