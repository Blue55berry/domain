import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../utils/api';
import { FiCheckCircle, FiXCircle, FiAward, FiDownload, FiClock, FiActivity, FiArrowRight } from 'react-icons/fi';
import { toast } from 'react-toastify';

const Results = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [result, setResult] = useState(location.state?.result || null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(!result);

    useEffect(() => {
        if (!result) {
            fetchHistory();
        }
    }, [result]);

    const fetchHistory = async () => {
        try {
            const response = await api.get('/student/test/results');
            setHistory(response.data.results || []);
        } catch (error) {
            console.error('Error fetching results:', error);
            toast.error('Failed to load result history');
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

    // specific result view (after test submission)
    if (result) {
        const percentage = ((result.score / result.totalQuestions) * 100).toFixed(1);

        return (
            <>
                <Navbar />
                <div className="py-12 pt-16">
                    <div className="max-w-4xl mx-auto px-4">
                        {/* Result Header */}
                        <div className={`glass-card p-8 mb-8 text-center animate-scale-in relative overflow-hidden ${result.passed ? 'shadow-[0_0_50px_-12px_rgba(16,185,129,0.3)]' : 'shadow-[0_0_50px_-12px_rgba(244,63,94,0.3)]'
                            }`}>
                            {result.passed && <div className="absolute inset-0 bg-green-500/5 z-0"></div>}

                            <div className={`relative z-10 inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${result.passed ? 'bg-green-500/20 text-green-400' : 'bg-rose-500/20 text-rose-400'
                                }`}>
                                {result.passed ? (
                                    <FiCheckCircle size={48} />
                                ) : (
                                    <FiXCircle size={48} />
                                )}
                            </div>

                            <h1 className="relative z-10 text-4xl font-bold text-white mb-2">
                                {result.passed ? 'Congratulations!' : 'Keep Practicing!'}
                            </h1>
                            <p className="relative z-10 text-xl text-slate-300 mb-8">
                                {result.passed ? 'You passed the assessment' : 'You can retake the test anytime'}
                            </p>

                            <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 mb-8">
                                <div className="text-center">
                                    <div className={`text-5xl font-bold mb-2 ${result.passed ? 'text-green-400' : 'text-slate-200'}`}>{percentage}%</div>
                                    <div className="text-slate-400 text-sm uppercase tracking-wider font-medium">Your Score</div>
                                </div>
                                <div className="w-px h-16 bg-slate-700"></div>
                                <div className="text-center">
                                    <div className="text-5xl font-bold text-white mb-2">
                                        {result.score}/{result.maxScore || result.totalQuestions}
                                    </div>
                                    <div className="text-slate-400 text-sm uppercase tracking-wider font-medium">Total Score</div>
                                </div>
                                {result.difficulty && (
                                    <>
                                        <div className="w-px h-16 bg-slate-700"></div>
                                        <div className="text-center">
                                            <div className={`text-3xl font-bold mb-2 px-4 py-2 rounded-lg ${result.difficulty === 'easy' ? 'bg-emerald-500/20 text-emerald-400' :
                                                result.difficulty === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                                                    'bg-rose-500/20 text-rose-400'
                                                }`}>
                                                {result.difficulty.toUpperCase()}
                                            </div>
                                            <div className="text-slate-400 text-sm uppercase tracking-wider font-medium">Difficulty</div>
                                        </div>
                                    </>
                                )}
                            </div>

                            {result.passed && result.certificate && (
                                <div className="relative z-10 bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-6 mt-6 animate-slide-up">
                                    <div className="flex items-center justify-center space-x-3 mb-4">
                                        <FiAward className="text-green-400" size={32} />
                                        <h3 className="text-xl font-bold text-white">Certificate Earned!</h3>
                                    </div>
                                    <p className="text-slate-300 mb-6 max-w-lg mx-auto">
                                        Your certificate has been generated and is ready for download. Show off your new skills!
                                    </p>
                                    <button
                                        onClick={() => navigate('/student/certificates')}
                                        className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-all shadow-lg shadow-green-500/25 flex items-center space-x-2 mx-auto"
                                    >
                                        <FiDownload />
                                        <span>View & Download Certificate</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Detailed Results */}
                        <div className="glass-card p-8 mb-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
                            <h2 className="text-2xl font-bold text-white mb-6 border-b border-slate-700/50 pb-4">Detailed Results</h2>

                            {/* MCQ Results */}
                            {result.mcqResults && result.mcqResults.length > 0 && (
                                <div className="mb-8">
                                    <h3 className="text-lg font-semibold text-slate-300 mb-4 flex items-center">
                                        <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                                        Multiple Choice Questions
                                    </h3>
                                    <div className="space-y-3">
                                        {result.mcqResults.map((mcq, index) => (
                                            <div
                                                key={index}
                                                className={`p-4 rounded-xl border ${mcq.isCorrect
                                                    ? 'border-green-500/30 bg-green-500/5'
                                                    : 'border-rose-500/30 bg-rose-500/5'
                                                    } transition-colors`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium text-slate-200">Question #{index + 1}</span>
                                                    {mcq.isCorrect ? (
                                                        <FiCheckCircle className="text-green-400" size={20} />
                                                    ) : (
                                                        <FiXCircle className="text-rose-400" size={20} />
                                                    )}
                                                </div>
                                                {!mcq.isCorrect && (
                                                    <div className="mt-3 text-sm grid grid-cols-1 md:grid-cols-2 gap-2">
                                                        <div className="text-rose-300 bg-rose-500/10 px-3 py-2 rounded">
                                                            <span className="font-semibold block text-xs uppercase opacity-70 mb-1">Your Answer</span>
                                                            Option {mcq.selectedAnswer + 1}
                                                        </div>
                                                        <div className="text-green-300 bg-green-500/10 px-3 py-2 rounded">
                                                            <span className="font-semibold block text-xs uppercase opacity-70 mb-1">Correct Answer</span>
                                                            Option {mcq.correctAnswer + 1}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Programming Results */}
                            {result.programmingResults && result.programmingResults.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-300 mb-4 flex items-center">
                                        <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                                        Programming Questions
                                    </h3>
                                    <div className="space-y-3">
                                        {result.programmingResults.map((prog, index) => (
                                            <div
                                                key={index}
                                                className={`p-4 rounded-xl border ${prog.allTestsPassed
                                                    ? 'border-green-500/30 bg-green-500/5'
                                                    : 'border-rose-500/30 bg-rose-500/5'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="font-medium text-slate-200">Programming #{index + 1}</span>
                                                    {prog.allTestsPassed ? (
                                                        <FiCheckCircle className="text-green-400" size={20} />
                                                    ) : (
                                                        <FiXCircle className="text-rose-400" size={20} />
                                                    )}
                                                </div>
                                                {prog.testResults && prog.testResults.length > 0 && (
                                                    <div className="mt-2 text-sm">
                                                        <div className="text-slate-400">
                                                            Test Cases Passed: <span className={prog.allTestsPassed ? 'text-green-400 font-bold' : 'text-rose-400 font-bold'}>
                                                                {prog.testResults.filter(t => t.passed).length}
                                                            </span> <span className="text-slate-600">/</span> {prog.testResults.length}
                                                        </div>
                                                        {prog.error && (
                                                            <div className="mt-2 text-rose-300 text-xs bg-rose-950/30 p-2 rounded border border-rose-500/20 font-mono whitespace-pre-wrap">
                                                                {prog.error}
                                                            </div>
                                                        )}

                                                        {/* Failed Test Case Details */}
                                                        <div className="mt-3 space-y-3">
                                                            {prog.testResults.filter(t => !t.passed).map((test, tIndex) => (
                                                                <div key={tIndex} className="p-3 bg-slate-900/40 rounded-lg border border-rose-500/10 text-sm font-mono overflow-x-auto">
                                                                    <div className="flex items-center text-rose-400 mb-2 text-xs uppercase tracking-wider font-semibold">
                                                                        <FiXCircle className="mr-1" /> Test Case Failed
                                                                    </div>
                                                                    <div className="grid grid-cols-1 gap-2">
                                                                        <div>
                                                                            <span className="text-slate-500 text-xs uppercase tracking-wider block mb-1">Input</span>
                                                                            <div className="bg-slate-950 p-2 rounded text-slate-300 whitespace-pre-wrap border border-slate-700/50">{test.input}</div>
                                                                        </div>
                                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                                            <div>
                                                                                <span className="text-slate-500 text-xs uppercase tracking-wider block mb-1">Expected Output</span>
                                                                                <div className="bg-slate-950 p-2 rounded text-green-400/90 whitespace-pre-wrap border border-slate-700/50">{test.expectedOutput}</div>
                                                                            </div>
                                                                            <div>
                                                                                <span className="text-rose-400 text-xs uppercase tracking-wider block mb-1 font-bold">Actual Output (Got)</span>
                                                                                <div className="bg-rose-950/20 p-2 rounded text-rose-400 font-mono font-medium whitespace-pre-wrap border border-rose-500/30">
                                                                                    {test.actualOutput || (test.error ? <span className="italic text-rose-500 font-bold">{test.error}</span> : '<no output>')}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>



                        {/* Action Buttons */}
                        <div className="flex justify-center space-x-4 mb-12">
                            <button
                                onClick={() => navigate('/student/dashboard')}
                                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
                            >
                                Back to Dashboard
                            </button>

                            {/* Move to Next Level Button */}
                            {result.passed && result.difficulty !== 'hard' && (
                                <button
                                    onClick={() => {
                                        const nextDifficulty = result.difficulty === 'easy' ? 'medium' : 'hard';
                                        navigate(`/student/test/${result.domainId}?difficulty=${nextDifficulty}`);
                                    }}
                                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 shadow-lg shadow-blue-500/25"
                                >
                                    <span>Move to Next Level ({result.difficulty === 'easy' ? 'Medium' : 'Hard'})</span>
                                    <FiArrowRight />
                                </button>
                            )}

                            {!result.passed && (
                                <button
                                    onClick={() => navigate(-2)}
                                    className="btn-primary px-8 py-3"
                                >
                                    Retake Test
                                </button>
                            )}
                        </div>
                    </div>
                </div >
            </>
        );
    }

    // Default view: Assessment History
    return (
        <>
            <Navbar />
            <div className="py-12 pt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-white mb-2">My Results</h1>
                        <p className="text-slate-400">View your assessment history and progress</p>
                    </div>

                    {history.length > 0 ? (
                        <div className="glass-card overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-700/50">
                                    <thead className="bg-slate-800/50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Domain</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Difficulty</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Score</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Performance</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-700/50">
                                        {history.map((item, index) => {
                                            const percentage = ((item.score / item.totalQuestions) * 100);
                                            return (
                                                <tr key={index} className="hover:bg-white/5 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-bold text-white max-w-xs truncate">{item.domain}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {item.difficulty && (
                                                            <span className={`px-2 py-1 rounded text-xs font-semibold ${item.difficulty === 'easy' ? 'bg-emerald-500/20 text-emerald-400' :
                                                                item.difficulty === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                                                                    'bg-rose-500/20 text-rose-400'
                                                                }`}>
                                                                {item.difficulty.toUpperCase()}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center text-sm text-slate-400">
                                                            <FiClock className="mr-2" />
                                                            {new Date(item.dateCompleted).toLocaleDateString()}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-white">
                                                            {item.score} <span className="text-slate-500">/ {item.totalQuestions}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        <div className="w-full max-w-xs flex items-center">
                                                            <div className="flex-grow bg-slate-700 rounded-full h-2 mr-3 w-24">
                                                                <div
                                                                    className={`h-2 rounded-full ${percentage >= 70 ? 'bg-green-500' : 'bg-rose-500'}`}
                                                                    style={{ width: `${percentage}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className={`font-semibold ${percentage >= 70 ? 'text-green-400' : 'text-rose-400'}`}>
                                                                {percentage.toFixed(0)}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${item.passed
                                                            ? 'bg-green-500/10 border-green-500/20 text-green-400'
                                                            : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                                                            }`}>
                                                            {item.passed ? 'Passed' : 'Failed'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-20 glass-card">
                            <div className="bg-slate-800/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <FiActivity className="text-slate-500" size={40} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">No Results Found</h3>
                            <p className="text-slate-400">
                                You haven't recently completed any assessments.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Results;
