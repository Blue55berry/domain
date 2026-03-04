import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { FiPlay, FiCode } from 'react-icons/fi';
import api from '../utils/api';
import { toast } from 'react-toastify';

const CodeEditor = ({ onChange, value, language = 'javascript', questionData }) => {
    const [output, setOutput] = useState('');
    const [isRunning, setIsRunning] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState(language);
    const [lastResult, setLastResult] = useState(null);
    const [outputStatus, setOutputStatus] = useState('neutral'); // neutral, success, error

    const languageOptions = [
        { value: 'javascript', label: 'JavaScript (Node.js)' },
        { value: 'python', label: 'Python 3' },
        { value: 'java', label: 'Java' },
        { value: 'cpp', label: 'C++' }
    ];

    // Reset output when switching questions
    React.useEffect(() => {
        setOutput('');
        setLastResult(null);
        setOutputStatus('neutral');
    }, [questionData]);

    const handleRunCode = async () => {
        if (!value || value.trim() === '') {
            toast.warning('Please write some code first');
            return;
        }

        setIsRunning(true);
        setOutput('');
        setLastResult(null);
        setOutputStatus('neutral');

        try {
            // Send all test cases
            const testCases = questionData?.testCases || [];

            const response = await api.post('/student/test/run-code', {
                code: value,
                language: selectedLanguage,
                testCases: testCases
            });

            if (response.data.success) {
                const result = response.data.result;

                if (result.results) {
                    // Multi-test case result
                    setLastResult(result);
                    // For multi-test cases, status is handled inside the detailed view
                    setOutputStatus('neutral');
                } else {
                    // Single result fallback
                    const isSuccess = result.status === 'Accepted' && !result.stderr;
                    setOutputStatus(isSuccess ? 'success' : 'error');

                    setOutput(
                        `Status: ${result.status}\n` +
                        `Output:\n${result.stdout || '(no output)'}\n` +
                        `${result.stderr ? `\nErrors:\n${result.stderr}` : ''}`
                    );
                }
            } else {
                setOutput(`Error: ${response.data.message}`);
                setOutputStatus('error');
            }
        } catch (error) {
            console.error(error);
            setOutput(`Error: ${error.message}\n${error.response?.data?.message || ''}`);
            setOutputStatus('error');
            toast.error('Failed to execute code');
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <FiCode className="text-primary-600" size={20} />
                    <select
                        value={selectedLanguage}
                        onChange={(e) => {
                            setSelectedLanguage(e.target.value);
                            onChange(value, e.target.value);
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    >
                        {languageOptions.map(lang => (
                            <option key={lang.value} value={lang.value}>{lang.label}</option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={handleRunCode}
                    disabled={isRunning}
                    className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                >
                    <FiPlay />
                    <span>{isRunning ? 'Running...' : 'Run Code'}</span>
                </button>
            </div>

            <div className="monaco-editor-wrapper">
                <Editor
                    height="400px"
                    language={selectedLanguage}
                    value={value}
                    onChange={(newValue) => onChange(newValue, selectedLanguage)}
                    theme="vs-dark"
                    options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        lineNumbers: 'on',
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        tabSize: 2,
                    }}
                />
            </div>

            {/* Output Panel / Detailed Results */}
            {(output || (lastResult && lastResult.results)) && (
                <div className={`rounded-lg overflow-hidden border-2 transition-all duration-300 shadow-lg ${outputStatus === 'success'
                    ? 'bg-green-950/30 border-green-500/60 shadow-green-500/20'
                    : outputStatus === 'error'
                        ? 'bg-red-950/30 border-red-500/60 shadow-red-500/20'
                        : 'bg-slate-900 border-slate-700/50'
                    }`}>
                    <div className={`px-4 py-3 border-b-2 flex justify-between items-center ${outputStatus === 'success'
                        ? 'bg-green-900/30 border-green-500/50'
                        : outputStatus === 'error'
                            ? 'bg-red-900/30 border-red-500/50'
                            : 'bg-slate-800/50 border-slate-700/50'
                        }`}>
                        <span className={`font-bold text-sm uppercase tracking-wider ${outputStatus === 'success'
                            ? 'text-green-400'
                            : outputStatus === 'error'
                                ? 'text-red-400'
                                : 'text-slate-300'
                            }`}>
                            {isRunning ? 'Executing...' : 'Execution Result'}
                        </span>
                        {lastResult && lastResult.allPassed !== undefined && (
                            <span className={`text-xs font-bold px-3 py-1.5 rounded ${lastResult.allPassed ? 'bg-green-500/30 text-green-300 border border-green-500/50' : 'bg-red-500/30 text-red-300 border border-red-500/50'}`}>
                                {lastResult.allPassed ? '✓ ALL TEST CASES PASSED' : `✗ ${lastResult.passedCount}/${lastResult.totalCount} PASSED`}
                            </span>
                        )}
                    </div>

                    {/* Single Output (Legacy or Error) */}
                    {typeof output === 'string' && output && (
                        <div className={`p-4 font-mono text-sm whitespace-pre-wrap max-h-60 overflow-y-auto ${outputStatus === 'success' ? 'text-green-300' : outputStatus === 'error' ? 'text-red-300' : 'text-slate-300'
                            }`}>
                            {output}
                        </div>
                    )}

                    {/* Detailed Test Cases */}
                    {lastResult && lastResult.results && (
                        <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
                            {lastResult.results.map((res, idx) => (
                                <div key={idx} className={`rounded-lg border-2 p-3 transition-all ${res.passed ? 'border-green-500/40 bg-green-500/10 shadow-sm shadow-green-500/10' : 'border-red-500/40 bg-red-500/10 shadow-sm shadow-red-500/10'
                                    }`}>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className={`text-xs font-bold uppercase tracking-wider ${res.passed ? 'text-green-400' : 'text-red-400'}`}>
                                            {res.passed ? '✓' : '✗'} Test Case #{idx + 1}: {res.passed ? 'Passed' : 'Failed'}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 text-sm font-mono">
                                        <div>
                                            <div className="text-slate-500 text-xs uppercase mb-1">Input</div>
                                            <div className="bg-slate-950 p-2 rounded text-slate-300 border border-slate-800">{res.input}</div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                            <div>
                                                <div className="text-slate-500 text-xs uppercase mb-1">Expected Output</div>
                                                <div className="bg-slate-950 p-2 rounded text-green-400/80 border border-slate-800">{res.expectedOutput}</div>
                                            </div>
                                            <div>
                                                <div className="text-slate-500 text-xs uppercase mb-1">Actual Output</div>
                                                <div className={`bg-slate-950 p-2 rounded border-2 ${res.passed ? 'text-green-400 border-green-500/30' : 'text-red-400 border-red-500/30'}`}>
                                                    {res.actualOutput || (res.error ? <span className="italic opacity-70">Error: {res.error}</span> : '<no output>')}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Hint / Sample Test Cases (Static view if not run yet) */}
            {!lastResult && questionData?.testCases && questionData.testCases.length > 0 && (
                <div className="bg-blue-500/5 border border-blue-500/20 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-400 text-sm uppercase tracking-wider mb-3">Sample Test Cases</h4>
                    <div className="space-y-2">
                        {questionData.testCases.slice(0, 2).map((testCase, index) => (
                            <div key={index} className="text-sm bg-slate-800/50 p-3 rounded border border-slate-700/50">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-slate-500 text-xs uppercase block mb-1">Input</span>
                                        <code className="text-slate-300">{testCase.input || '(empty)'}</code>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 text-xs uppercase block mb-1">Expected Output</span>
                                        <code className="text-green-400/80">{testCase.expectedOutput}</code>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CodeEditor;
