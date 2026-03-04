const axios = require('axios');

// Language ID mapping for JDoodle API
const languageIds = {
    javascript: { language: 'nodejs', versionIndex: '4' },  // Node.js 18.15.0
    python: { language: 'python3', versionIndex: '4' },      // Python 3.9.1
    java: { language: 'java', versionIndex: '4' },           // JDK 17.0.1
    cpp: { language: 'cpp17', versionIndex: '1' },           // GCC 11.1.0
    c: { language: 'c', versionIndex: '5' },                 // GCC 11.1.0
    csharp: { language: 'csharp', versionIndex: '4' }        // Mono 6.12.0
};

/**
 * Execute code using JDoodle API
 * @param {string} code - Source code to execute
 * @param {string} language - Programming language
 * @param {string} input - Standard input for the program
 * @returns {Promise<object>} Execution result
 */
// Piston API configuration
const pistonRuntimes = {
    javascript: { language: 'javascript', version: '18.15.0' },
    python: { language: 'python', version: '3.10.0' },
    java: { language: 'java', version: '15.0.2' },
    cpp: { language: 'c++', version: '10.2.0' },
    c: { language: 'c', version: '10.2.0' },
    csharp: { language: 'csharp', version: '6.12.0' }
};

/**
 * Execute code using Piston API (Working Fallback - api.piston.run)
 */
const executeWithPiston = async (code, language, input) => {
    try {
        const langConfig = pistonRuntimes[language.toLowerCase()];
        if (!langConfig) throw new Error(`Unsupported language: ${language}`);

        const response = await axios.post(
            'https://api.piston.run/execute',
            {
                language: langConfig.language,
                version: langConfig.version,
                files: [{ name: 'main', content: code }],
                stdin: input || ''
            },
            {
                headers: { 'Content-Type': 'application/json' },
                timeout: 15000
            }
        );

        const { run, compile } = response.data;

        return {
            stdout: (run && run.stdout) || '',
            stderr: (run && run.stderr) || (compile && compile.stderr) || '',
            status: (run && run.code === 0) ? 'Accepted' : 'Error',
            time: run ? `${run.time || 0}s` : 'N/A',
            memory: 'N/A',
            compile_output: (compile && compile.output) || ''
        };
    } catch (error) {
        console.error('Piston execution failed:', error.message);
        throw error;
    }
};

/**
 * Execute code using Ideone API (Fallback 2)
 */
const executeWithIdeone = async (code, language, input) => {
    try {
        const langMap = {
            python: 'python3',
            javascript: 'nodejs',
            java: 'java8',
            cpp: 'cpp17',
            c: 'c99',
            csharp: 'csharp'
        };

        const lang = langMap[language.toLowerCase()];
        if (!lang) throw new Error(`Unsupported language on Ideone: ${language}`);

        const response = await axios.get('https://ideone.com/api/v1/execute', {
            params: {
                source_code: code,
                language: lang,
                input: input || '',
                output: '2'
            },
            headers: { 'User-Agent': 'SkillAssessmentPlatform/1.0' },
            timeout: 15000
        });

        const result = response.data;

        return {
            stdout: result.output || '',
            stderr: result.errors || '',
            status: result.errors ? 'Error' : 'Accepted',
            time: 'N/A',
            memory: 'N/A',
            compile_output: ''
        };
    } catch (error) {
        console.error('Ideone execution failed:', error.message);
        throw error;
    }
};

exports.executeCode = async (code, language, input = '') => {
    const executors = [
        {
            name: 'JDoodle',
            fn: async () => {
                if (!process.env.JDOODLE_CLIENT_ID || !process.env.JDOODLE_CLIENT_SECRET) {
                    throw new Error('Missing credentials - set JDOODLE_CLIENT_ID and JDOODLE_CLIENT_SECRET in .env');
                }

                const langConfig = languageIds[language.toLowerCase()];
                if (!langConfig) throw new Error(`Unsupported language: ${language}`);

                const response = await axios.post(
                    'https://api.jdoodle.com/v1/execute',
                    {
                        clientId: process.env.JDOODLE_CLIENT_ID,
                        clientSecret: process.env.JDOODLE_CLIENT_SECRET,
                        script: code,
                        language: langConfig.language,
                        versionIndex: langConfig.versionIndex,
                        stdin: input
                    },
                    { headers: { 'Content-Type': 'application/json' }, timeout: 15000 }
                );

                const result = response.data;
                if (result.error) throw new Error(result.error);

                return {
                    stdout: result.output || '',
                    stderr: '',
                    status: result.statusCode === 200 ? 'Accepted' : 'Error',
                    time: result.cpuTime || 'N/A',
                    memory: result.memory || 'N/A',
                    compile_output: ''
                };
            }
        },
        {
            name: 'Piston (api.piston.run)',
            fn: () => executeWithPiston(code, language, input)
        },
        {
            name: 'Ideone',
            fn: () => executeWithIdeone(code, language, input)
        }
    ];

    let lastError = null;

    for (const executor of executors) {
        try {
            console.log(`⏳ Attempting execution with ${executor.name}...`);
            const result = await executor.fn();
            console.log(`✅ ${executor.name} executed successfully`);
            return result;
        } catch (error) {
            lastError = error;
            console.warn(`❌ ${executor.name} failed: ${error.message}`);
        }
    }

    throw new Error(`All code execution services failed. Error: ${lastError?.message || 'Unknown error'}`);
};

/**
 * Run test cases for programming question
 * @param {string} code - Source code
 * @param {string} language - Programming language
 * @param {Array} testCases - Array of test cases with input and expectedOutput
 * @returns {Promise<object>} Test results
 */
exports.runTestCases = async (code, language, testCases) => {
    try {
        const results = [];
        let passedCount = 0;

        for (const testCase of testCases) {
            try {
                const execution = await exports.executeCode(code, language, testCase.input);

                const actualOutput = execution.stdout.replace(/\r\n/g, '\n').trim();
                const expectedOutput = testCase.expectedOutput.replace(/\r\n/g, '\n').trim();
                const passed = actualOutput === expectedOutput && execution.status === 'Accepted';

                if (passed) passedCount++;

                results.push({
                    input: testCase.input,
                    expectedOutput: expectedOutput,
                    actualOutput: actualOutput,
                    passed: passed,
                    status: execution.status,
                    error: execution.stderr || execution.compile_output || null
                });
            } catch (error) {
                results.push({
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: '',
                    passed: false,
                    status: 'Error',
                    error: error.message
                });
            }
        }

        return {
            results,
            passedCount,
            totalCount: testCases.length,
            allPassed: passedCount === testCases.length
        };
    } catch (error) {
        console.error('Test cases execution error:', error);
        throw error;
    }
};
