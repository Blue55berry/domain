import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const ScoreAnalytics = () => {
    const [rankings, setRankings] = useState([]);
    const [domainStats, setDomainStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortOrder, setSortOrder] = useState('desc');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [rankingsRes, statsRes] = await Promise.all([
                api.get('/admin/rankings'),
                api.get('/admin/domain-stats')
            ]);
            setRankings(rankingsRes.data.rankings || []);
            setDomainStats(statsRes.data.stats || []);
        } catch (error) {
            toast.error('Failed to load analytics');
        } finally {
            setLoading(false);
        }
    };

    const chartData = {
        labels: domainStats.map(d => d.name),
        datasets: [
            {
                label: 'Average Score (%)',
                data: domainStats.map(d => parseFloat(d.averageScore)),
                backgroundColor: '#667eea'
            },
            {
                label: 'Pass Rate (%)',
                data: domainStats.map(d => d.totalTests > 0 ? (d.passedTests / d.totalTests * 100).toFixed(1) : 0),
                backgroundColor: '#10b981'
            }
        ]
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
                    <h1 className="text-4xl font-bold text-white mb-8 animate-fade-in">Score Analytics</h1>

                    {/* Leaderboard */}
                    <div className="glass-card p-6 mb-8 animate-slide-up">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-white">Student Rankings</h2>
                            <div className="flex items-center space-x-2">
                                <span className="text-slate-400 text-sm">Sort by Score:</span>
                                <select
                                    value={sortOrder}
                                    onChange={(e) => setSortOrder(e.target.value)}
                                    className="bg-slate-800 border border-slate-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none"
                                >
                                    <option value="desc">Highest to Lowest</option>
                                    <option value="asc">Lowest to Highest</option>
                                </select>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr className="border-b border-slate-700/50">
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Rank</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Name</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Tests</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Score</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Passed</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700/50">
                                    {[...rankings]
                                        .sort((a, b) => {
                                            return sortOrder === 'desc'
                                                ? parseFloat(b.averageScore) - parseFloat(a.averageScore)
                                                : parseFloat(a.averageScore) - parseFloat(b.averageScore);
                                        })
                                        .map((student, index) => (
                                            <tr key={student.studentId} className="hover:bg-slate-800/30 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className={`text-sm font-bold ${student.rank <= 3 ? 'text-amber-400' : 'text-white'}`}>
                                                        #{sortOrder === 'desc' ? student.rank : rankings.length - index}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-white">{student.name}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-slate-400">{student.email}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-white">{student.testsCompleted}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-bold text-blue-400">{student.averageScore}%</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-emerald-400">{student.totalDomainsPassed}</div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Domain Statistics Chart */}
                    <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
                        <h2 className="text-2xl font-bold text-white mb-6">Domain Performance</h2>
                        <div style={{ height: '400px' }}>
                            <Bar
                                data={chartData}
                                options={{
                                    maintainAspectRatio: false,
                                    responsive: true,
                                    plugins: {
                                        legend: { labels: { color: '#e2e8f0' } },
                                        title: { color: '#e2e8f0' }
                                    },
                                    scales: {
                                        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } },
                                        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } }
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ScoreAnalytics;
