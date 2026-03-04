import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCheck, FiCode, FiZap, FiTarget } from 'react-icons/fi';

const DifficultySelection = ({ domain, onClose, completedLevels = [] }) => {
    const navigate = useNavigate();

    const difficultyLevels = [
        {
            level: 'easy',
            name: 'Easy',
            // ... (rest of static data remains, extracting dynamically if possible or just rewriting relevant parts)
            // Since I have to replace lines, I'll rewrite the array to include the locked logic inside the map
            color: 'emerald',
            icon: <FiCheck size={32} />,
            description: 'Perfect for beginners',
            details: ['5 Multiple Choice Questions', '2 Simple Programming Tasks', 'Estimated Time: 20-30 minutes'],
            bgClass: 'bg-emerald-500/10',
            borderClass: 'border-emerald-500/30',
            hoverClass: 'hover:border-emerald-500',
            textClass: 'text-emerald-400',
            buttonClass: 'bg-emerald-500 hover:bg-emerald-600',
            locked: false // Easy is always open
        },
        {
            level: 'medium',
            name: 'Medium',
            color: 'amber',
            icon: <FiTarget size={32} />,
            description: 'Moderate challenge',
            details: ['3 Multiple Choice Questions', '3 Medium Programming Tasks', 'Estimated Time: 35-45 minutes'],
            bgClass: 'bg-amber-500/10',
            borderClass: 'border-amber-500/30',
            hoverClass: 'hover:border-amber-500',
            textClass: 'text-amber-400',
            buttonClass: 'bg-amber-500 hover:bg-amber-600',
            locked: !completedLevels.includes('easy')
        },
        {
            level: 'hard',
            name: 'Hard',
            color: 'rose',
            icon: <FiZap size={32} />,
            description: 'For advanced learners',
            details: ['No MCQs - Pure Coding', '5 Complex Programming Tasks', 'Estimated Time: 50-60 minutes'],
            bgClass: 'bg-rose-500/10',
            borderClass: 'border-rose-500/30',
            hoverClass: 'hover:border-rose-500',
            textClass: 'text-rose-400',
            buttonClass: 'bg-rose-500 hover:bg-rose-600',
            locked: !completedLevels.includes('medium')
        }
    ];

    const handleSelect = (level, locked) => {
        if (locked) return;
        navigate(`/student/test/${domain._id}?difficulty=${level}`);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
            <div className="relative bg-slate-900 rounded-2xl shadow-2xl max-w-5xl w-full mx-4 p-8 border border-slate-700/50 animate-slide-up">
                {/* ... (Close button and Header) ... */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Header */}
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">{domain.name}</h2>
                    <p className="text-slate-400 text-lg">Choose your difficulty level</p>
                </div>

                {/* Difficulty Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {difficultyLevels.map((difficulty) => (
                        <div
                            key={difficulty.level}
                            className={`${difficulty.locked ? 'opacity-50 cursor-not-allowed bg-slate-800 border-slate-700' : `${difficulty.bgClass} ${difficulty.borderClass} ${difficulty.hoverClass} cursor-pointer hover:scale-105 hover:shadow-xl`} border-2 rounded-xl p-6 transition-all duration-300 transform`}
                            onClick={() => handleSelect(difficulty.level, difficulty.locked)}
                        >
                            <div className={`${difficulty.textClass} mb-4 flex justify-center`}>
                                {difficulty.icon}
                            </div>

                            <h3 className={`text-2xl font-bold ${difficulty.textClass} text-center mb-2`}>
                                {difficulty.name}
                            </h3>

                            <p className="text-slate-400 text-center text-sm mb-4">
                                {difficulty.description}
                            </p>

                            <div className="space-y-2 mb-6">
                                {difficulty.details.map((detail, idx) => (
                                    <div key={idx} className="flex items-start text-slate-300 text-sm">
                                        <FiCode className={`${difficulty.textClass} mr-2 mt-0.5 flex-shrink-0`} size={16} />
                                        <span>{detail}</span>
                                    </div>
                                ))}
                            </div>

                            <button
                                className={`w-full ${difficulty.buttonClass} text-white font-semibold py-3 rounded-lg transition-colors`}
                            >
                                Start Test
                            </button>
                        </div>
                    ))}
                </div>

                {/* Info Footer */}
                <div className="mt-8 text-center">
                    <p className="text-slate-500 text-sm">
                        💡 Choose a level that matches your current skill level for the best learning experience
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DifficultySelection;
