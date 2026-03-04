import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { FiDownload, FiUpload, FiEye } from 'react-icons/fi';

const Certificates = () => {
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [uploadData, setUploadData] = useState({ domain: '', file: null });

    useEffect(() => {
        fetchCertificates();
    }, []);

    const fetchCertificates = async () => {
        try {
            const response = await api.get('/student/certificates');
            setCertificates(response.data.certificates || []);
        } catch (error) {
            toast.error('Failed to load certificates');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type !== 'application/pdf') {
            toast.error('Only PDF files are allowed');
            e.target.value = null;
            return;
        }
        setUploadData({ ...uploadData, file });
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!uploadData.file || !uploadData.domain) {
            toast.warning('Please select a file and enter domain name');
            return;
        }

        const formData = new FormData();
        formData.append('certificate', uploadData.file);
        formData.append('domain', uploadData.domain);

        setUploading(true);
        try {
            await api.post('/student/certificates/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Certificate uploaded successfully');
            fetchCertificates();
            setUploadData({ domain: '', file: null });
            e.target.reset();
        } catch (error) {
            toast.error('Failed to upload certificate');
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (certId, view = false) => {
        try {
            const response = await api.get(`/student/certificates/download/${certId}${view ? '?view=true' : ''}`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));

            if (view) {
                window.open(url, '_blank');
            } else {
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `certificate_${certId}.pdf`);
                document.body.appendChild(link);
                link.click();
                link.remove();
            }
        } catch (error) {
            toast.error('Failed to ' + (view ? 'view' : 'download') + ' certificate');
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
                <div className="max-w-6xl mx-auto px-4">
                    <h1 className="text-4xl font-bold text-white mb-8 animate-fade-in">My Certificates</h1>

                    {/* Upload Section */}
                    <div className="glass-card p-8 mb-8 animate-slide-up">
                        <h2 className="text-2xl font-bold text-white mb-6">Upload External Certificate</h2>
                        <form onSubmit={handleUpload} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">
                                        Domain / Skill Name
                                    </label>
                                    <input
                                        type="text"
                                        value={uploadData.domain}
                                        onChange={(e) => setUploadData({ ...uploadData, domain: e.target.value })}
                                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                        placeholder="e.g., JavaScript Advanced"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">
                                        Certificate File (PDF only)
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="file"
                                            onChange={handleFileChange}
                                            accept=".pdf"
                                            className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-slate-300 file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 transition-all cursor-pointer"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg flex items-center space-x-2 shadow-lg shadow-blue-600/20 transition-all transform hover:scale-105"
                                >
                                    <FiUpload />
                                    <span>{uploading ? 'Uploading...' : 'Upload Certificate'}</span>
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Certificates Grid */}
                    {certificates.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
                            {certificates.map((cert) => (
                                <div key={cert._id} className="glass-card p-6 card-hover group relative overflow-hidden">
                                    <div className={`absolute top-0 right-0 p-20 transform translate-x-10 -translate-y-10 rounded-full blur-3xl opacity-20 ${cert.type === 'generated' ? 'bg-emerald-500' : 'bg-blue-500'
                                        }`}></div>

                                    <div className="relative z-10">
                                        <div className="flex items-center justify-between mb-6">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${cert.type === 'generated'
                                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                                : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                                                }`}>
                                                {cert.type === 'generated' ? 'Platform Verified' : 'External Upload'}
                                            </span>
                                            <span className="text-sm text-slate-400">
                                                {new Date(cert.dateIssued).toLocaleDateString()}
                                            </span>
                                        </div>

                                        <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{cert.domain}</h3>
                                        {cert.difficulty && (
                                            <div className="mb-2">
                                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cert.difficulty === 'easy' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                                                    cert.difficulty === 'hard' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' :
                                                        'bg-amber-500/10 border-amber-500/30 text-amber-400'
                                                    }`}>
                                                    {cert.difficulty.charAt(0).toUpperCase() + cert.difficulty.slice(1)} Level
                                                </span>
                                            </div>
                                        )}

                                        {cert.certificateId && (
                                            <p className="text-xs text-slate-500 mb-6 font-mono">ID: {cert.certificateId.substring(0, 8)}...</p>
                                        )}

                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleDownload(cert._id, true)}
                                                className="flex-1 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center justify-center space-x-2 transition-all group-hover:shadow-lg group-hover:bg-blue-600"
                                            >
                                                <FiEye />
                                                <span>View</span>
                                            </button>
                                            <button
                                                onClick={() => handleDownload(cert._id, false)}
                                                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center justify-center space-x-2 transition-all group-hover:shadow-lg border border-slate-700"
                                            >
                                                <FiDownload />
                                                <span>Download</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="glass-card p-12 text-center animate-fade-in">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-700/50 text-slate-400 mb-4">
                                <FiDownload size={32} />
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">No Certificates Yet</h3>
                            <p className="text-slate-400">Complete assessments to earn certificates or upload your existing ones.</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Certificates;
