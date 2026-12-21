import React from 'react'
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoClose, IoLogOutOutline } from 'react-icons/io5';
import { VscSparkleFilled } from 'react-icons/vsc';
import { AuthDataContext } from '../context/AuthContext.jsx';
import { UserDataContext } from '../context/UserContext.jsx';
import axios from 'axios';

const LogoutModal = ({ setShowLogoutModal }) => {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { serverUrl } = useContext(AuthDataContext);
    const { setUserData } = useContext(UserDataContext);



    const handleLogout = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await axios.post(`${serverUrl}/api/auth/logout`, {}, { withCredentials: true });
            if (res.data.success) {
                setUserData(null);
                setShowLogoutModal(false);
                navigate('/login');
            } else {
                setError('Failed to logout. Please try again.');
            }

        } catch (err) {
            setError('Failed to logout. Please try again.');
        } finally {
            setLoading(false);
        }
    }



        return (
            <div
                className="fixed inset-0 z-9999 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4">

                <div
                    className="relative w-full max-w-md bg-[#0b0a1a] border border-purple-900/70 rounded-2xl shadow-2xl shadow-purple-950/50 p-6 md:p-8"
                    onClick={(e) => e.stopPropagation()}>
                    {/* Close button */}
                    <button
                        type="button"
                        onClick={() => setShowLogoutModal(false)}
                        disabled={loading}
                        className="absolute top-4 right-4 text-slate-500 hover:text-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
                        aria-label="Close logout dialog"
                    >
                        <IoClose className="w-5 h-5" />
                    </button>

                   

                    {/* Heading */}
                    <div className="text-center">
                        <h2 className="text-lg md:text-xl font-semibold text-purple-100">
                            Are you sure?
                        </h2>

                        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                            Are you sure you want to logout from your account?
                        </p>

                        <div className="text-purple-400 mt-3 font-medium text-xs flex items-center justify-center">
                            <VscSparkleFilled className="w-4 h-4" />
                            <span className="mx-2">
                                Your session will be securely ended
                            </span>
                            <VscSparkleFilled className="w-4 h-4" />
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-col-reverse sm:flex-row gap-3 mt-7">
                        <button
                            type="button"
                            onClick={() => setShowLogoutModal(false)}
                            disabled={loading}
                            className="flex-1 py-3 rounded-xl border border-purple-900/60 bg-[#121124] hover:bg-purple-950/40 text-slate-300 hover:text-white text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={loading}
                            className="flex-1 py-3 rounded-xl bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold transition-all shadow-lg shadow-purple-600/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
                        >
                            <IoLogOutOutline className="w-4 h-4" />

                            {loading ? 'Logging out...' : 'Logout'}
                        </button>
                    </div>
                </div>
            </div>


        )
    }

    export default LogoutModal


