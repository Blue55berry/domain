import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import CodeEditor from '../../components/CodeEditor';
import { toast } from 'react-toastify';
import { FiCheckCircle, FiClock } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const TestInterface = () => {
    const { domainId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    // Get difficulty from URL query params
    const searchParams = new URLSearchParams(location.search);
    const difficulty = searchParams.get('difficulty') || 'medium';

    const [domain, setDomain] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({ mcq: [], programming: [] });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        setLoading(true);
        setDomain(null); // Clear previous domain data
        fetchDomain();
    }, [domainId, difficulty]);

    const fetchDomain = async () => {
        try {
            const response = await api.get(`/student/domains/${domainId}?difficulty=${difficulty}`);
            setDomain(response.data.domain);

            // Initialize answers
            const mcqAnswers = response.data.domain.mcqQuestions.map(q => ({
                questionId: q._id,
                selectedAnswer: null
            }));
            const progAnswers = response.data.domain.programmingQuestions.map(q => {
                // Restore from localStorage with user ID (Disabled for fresh content on every attempt)
                // const saved = user ? localStorage.getItem(`answer_${user.id}_${response.data.domain._id}_${q._id}`) : null;
                // const parsed = saved ? JSON.parse(saved) : null;
                return {
                    questionId: q._id,
                    code: '// Write your code here\n',
                    language: 'javascript'
                };
            });

            setAnswers({ mcq: mcqAnswers, programming: progAnswers });
        } catch (error) {
            toast.error('Failed to load domain');
            navigate('/student/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const totalQuestions = domain ? domain.mcqQuestions.length + domain.programmingQuestions.length : 0;
    const isMCQ = currentQuestion < (domain?.mcqQuestions.length || 0);

    const handleMCQAnswer = (questionId, answerIndex) => {
        setAnswers(prev => ({
            ...prev,
            mcq: prev.mcq.map(a =>
                a.questionId === questionId ? { ...a, selectedAnswer: answerIndex } : a
            )
        }));
    };

    const handleCodeChange = (questionId, code, language) => {
        // Save to localStorage with user ID to prevent code sharing between students
        if (domain && user) {
            localStorage.setItem(`answer_${user.id}_${domain._id}_${questionId}`, JSON.stringify({ code, language }));
        }

        setAnswers(prev => ({
            ...prev,
            programming: prev.programming.map(a =>
                a.questionId === questionId ? { ...a, code, language } : a
            )
        }));
    };

    const handleSubmit = async () => {
        // Validate all questions answered
        const unansweredMCQ = answers.mcq.some(a => a.selectedAnswer === null);
        const emptyCode = answers.programming.some(a => !a.code || a.code.trim() === '' || a.code.trim() === '// Write your code here');

        if (unansweredMCQ || emptyCode) {
            if (!window.confirm('You have unanswered questions. Are you sure you want to submit?')) {
                return;
            }
        }

        setSubmitting(true);
        try {
            const response = await api.post('/student/test/submit', {
                domainId: domain._id,
                difficulty: difficulty, // Include difficulty level
                mcqAnswers: answers.mcq,
                programmingAnswers: answers.programming
            });

            // Clear localStorage for this test after successful submission
            if (user && domain) {
                domain.programmingQuestions.forEach(q => {
                    localStorage.removeItem(`answer_${user.id}_${domain._id}_${q._id}`);
                });
            }

            toast.success(response.data.message);
            navigate('/student/results', { state: { result: response.data.result } });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit test');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <>
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-4xl mx-auto px-4">
                    {/* Header */}
                    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">{domain.name} Assessment</h1>
                                <p className="text-gray-600 mt-1">{domain.description}</p>
                            </div>
                            <div className="text-right space-y-2">
                                <div className="text-sm text-gray-600">Progress</div>
                                <div className="text-2xl font-bold text-primary-600">
                                    {currentQuestion + 1} / {totalQuestions}
                                </div>
                                <div className="flex items-center gap-2 justify-end">
                                    <div className="text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                                        Total: {totalQuestions} Marks
                                    </div>
                                    <div className={`text-xs font-semibold px-3 py-1 rounded-full ${difficulty === 'easy' ? 'bg-emerald-100 text-emerald-700' :
                                        difficulty === 'medium' ? 'bg-amber-100 text-amber-700' :
                                            'bg-rose-100 text-rose-700'
                                        }`}>
                                        {difficulty.toUpperCase()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Question Navigation */}
                    <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
                        <div className="flex flex-wrap gap-2">
                            {Array.from({ length: totalQuestions }).map((_, index) => {
                                const answered = index < domain.mcqQuestions.length
                                    ? answers.mcq[index]?.selectedAnswer !== null
                                    : answers.programming[index - domain.mcqQuestions.length]?.code &&
                                    answers.programming[index - domain.mcqQuestions.length]?.code !== '// Write your code here\n';

                                return (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentQuestion(index)}
                                        className={`w-10 h-10 rounded-lg font-medium transition ${currentQuestion === index
                                            ? 'bg-primary-600 text-white'
                                            : answered
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        {index + 1}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Question Content */}
                    <div className="bg-white rounded-xl shadow-lg p-8">
                        {isMCQ ? (
                            // MCQQuestion
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center space-x-2">
                                        <span className="badge badge-info">MCQ #{currentQuestion + 1}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                                            📝 1 Mark
                                        </span>
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                    {domain.mcqQuestions[currentQuestion].question}
                                </h2>
                                <div className="space-y-3">
                                    {domain.mcqQuestions[currentQuestion].options.map((option, index) => (
                                        <button
                                            key={index}
                                            onClick={() => handleMCQAnswer(domain.mcqQuestions[currentQuestion]._id, index)}
                                            className={`w-full text-left p-4 rounded-lg border-2 transition ${answers.mcq[currentQuestion]?.selectedAnswer === index
                                                ? 'border-primary-600 bg-primary-50'
                                                : 'border-gray-200 hover:border-primary-300'
                                                }`}
                                        >
                                            <div className="flex items-center">
                                                <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${answers.mcq[currentQuestion]?.selectedAnswer === index
                                                    ? 'border-primary-600 bg-primary-600'
                                                    : 'border-gray-300'
                                                    }`}>
                                                    {answers.mcq[currentQuestion]?.selectedAnswer === index && (
                                                        <FiCheckCircle className="text-white" size={16} />
                                                    )}
                                                </div>
                                                <span className="text-gray-900">{option}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            // Programming Question
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center space-x-2">
                                        <span className="badge badge-warning">
                                            Programming #{currentQuestion - domain.mcqQuestions.length + 1}
                                        </span>
                                        {/* Category Badge */}
                                        {domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?.category && (
                                            <span className={`px-2 py-1 rounded text-xs font-semibold
                                                ${domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?.category === 'DS' ? 'bg-purple-100 text-purple-700' :
                                                    domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?.category === 'OOP' ? 'bg-indigo-100 text-indigo-700' :
                                                        'bg-gray-100 text-gray-700'}`}>
                                                {domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?.category}
                                            </span>
                                        )}
                                        <span className={`badge ${domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?.difficulty === 'easy' ? 'badge-success' :
                                            domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?.difficulty === 'medium' ? 'badge-warning' :
                                                'badge-danger'
                                            }`}>
                                            {domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?.difficulty || 'medium'}
                                        </span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                                            💻 1 Mark
                                        </span>
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                    {domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?.question}
                                </h2>
                                <p className="text-gray-600 mb-6">
                                    {domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?.description}
                                </p>
                                <CodeEditor
                                    value={answers.programming[currentQuestion - domain.mcqQuestions.length]?.code || ''}
                                    onChange={(code, lang) => handleCodeChange(
                                        domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length]?._id,
                                        code,
                                        lang
                                    )}
                                    language={answers.programming[currentQuestion - domain.mcqQuestions.length]?.language || 'javascript'}
                                    questionData={domain.programmingQuestions[currentQuestion - domain.mcqQuestions.length] || {}}
                                />
                                <div className="mt-2 bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg text-sm text-blue-300">
                                    <strong>Note:</strong> Your program must read inputs from Standard Input (stdin) and print the result to Standard Output (stdout).
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-between mt-6">
                        <button
                            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                            disabled={currentQuestion === 0}
                            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>

                        <div className="flex space-x-4">
                            {!isMCQ && (
                                <button
                                    onClick={() => setCurrentQuestion(Math.min(totalQuestions - 1, currentQuestion + 1))}
                                    className="px-6 py-3 bg-amber-100 text-amber-700 rounded-lg font-medium hover:bg-amber-200"
                                >
                                    Skip / Fill Later
                                </button>
                            )}

                            {currentQuestion === totalQuestions - 1 ? (
                                <button
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="btn-primary disabled:opacity-50"
                                >
                                    {submitting ? 'Submitting...' : 'Submit Test'}
                                </button>
                            ) : (
                                <button
                                    onClick={() => setCurrentQuestion(Math.min(totalQuestions - 1, currentQuestion + 1))}
                                    className="btn-primary"
                                >
                                    Next
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default TestInterface;
