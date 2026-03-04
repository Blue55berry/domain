import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiLogOut, FiMenu, FiX } from 'react-icons/fi';

const Navbar = () => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const [showMenu, setShowMenu] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const dashboardLink = isAdmin ? '/admin/dashboard' : '/student/dashboard';

    return (
        <nav className="glass sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to={dashboardLink} className="flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-xl">
                                S
                            </div>
                            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-violet-400">SkillAssess</span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-1">
                        <Link
                            to={dashboardLink}
                            className="text-slate-300 hover:text-white hover:bg-white/10 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                        >
                            Dashboard
                        </Link>

                        {!isAdmin && (
                            <>
                                <Link
                                    to="/student/domains"
                                    className="text-slate-300 hover:text-white hover:bg-white/10 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                                >
                                    Domains
                                </Link>
                                <Link
                                    to="/student/results"
                                    className="text-slate-300 hover:text-white hover:bg-white/10 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                                >
                                    Results
                                </Link>
                                <Link
                                    to="/student/certificates"
                                    className="text-slate-300 hover:text-white hover:bg-white/10 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                                >
                                    Certificates
                                </Link>
                            </>
                        )}

                        {isAdmin && (
                            <>
                                <Link
                                    to="/admin/students"
                                    className="text-slate-300 hover:text-white hover:bg-white/10 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                                >
                                    Students
                                </Link>
                                <Link
                                    to="/admin/analytics"
                                    className="text-slate-300 hover:text-white hover:bg-white/10 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                                >
                                    Analytics
                                </Link>
                                <Link
                                    to="/admin/domains"
                                    className="text-slate-300 hover:text-white hover:bg-white/10 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                                >
                                    Manage Domains
                                </Link>
                            </>
                        )}

                        <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-slate-700">
                            <div className="flex items-center space-x-2">
                                <div className="p-1.5 rounded-full bg-slate-800 text-slate-300">
                                    <FiUser size={16} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium text-slate-200 leading-none">{user?.name}</span>
                                    <span className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">{user?.role}</span>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center space-x-1 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                            >
                                <FiLogOut />
                            </button>
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="text-slate-300 hover:text-white p-2 rounded-lg hover:bg-white/10"
                        >
                            {showMenu ? <FiX size={24} /> : <FiMenu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {showMenu && (
                <div className="md:hidden glass border-t border-slate-700/50 absolute w-full">
                    <div className="px-2 pt-2 pb-3 space-y-1">
                        <Link
                            to={dashboardLink}
                            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:text-white hover:bg-white/10"
                            onClick={() => setShowMenu(false)}
                        >
                            Dashboard
                        </Link>

                        {!isAdmin && (
                            <>
                                <Link
                                    to="/student/domains"
                                    className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:text-white hover:bg-white/10"
                                    onClick={() => setShowMenu(false)}
                                >
                                    Domains
                                </Link>
                                <Link
                                    to="/student/results"
                                    className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:text-white hover:bg-white/10"
                                    onClick={() => setShowMenu(false)}
                                >
                                    Results
                                </Link>
                                <Link
                                    to="/student/certificates"
                                    className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:text-white hover:bg-white/10"
                                    onClick={() => setShowMenu(false)}
                                >
                                    Certificates
                                </Link>
                            </>
                        )}

                        {isAdmin && (
                            <>
                                <Link
                                    to="/admin/students"
                                    className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:text-white hover:bg-white/10"
                                    onClick={() => setShowMenu(false)}
                                >
                                    Students
                                </Link>
                                <Link
                                    to="/admin/analytics"
                                    className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:text-white hover:bg-white/10"
                                    onClick={() => setShowMenu(false)}
                                >
                                    Analytics
                                </Link>
                                <Link
                                    to="/admin/domains"
                                    className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:text-white hover:bg-white/10"
                                    onClick={() => setShowMenu(false)}
                                >
                                    Manage Domains
                                </Link>
                            </>
                        )}

                        <div className="border-t border-slate-700 mt-2 pt-2 px-3">
                            <div className="flex items-center py-2 mb-2">
                                <div className="p-2 rounded-full bg-slate-800 text-slate-300 mr-3">
                                    <FiUser size={16} />
                                </div>
                                <div>
                                    <div className="font-medium text-slate-200">{user?.name}</div>
                                    <div className="text-xs text-slate-400 uppercase">{user?.role}</div>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    handleLogout();
                                    setShowMenu(false);
                                }}
                                className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-lg text-base font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20"
                            >
                                <FiLogOut />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
