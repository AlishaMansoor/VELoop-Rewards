import React, { useContext, useEffect, useRef, useState } from 'react';
import { FaUser } from 'react-icons/fa';
import { PiCoinsFill } from 'react-icons/pi';
import { IoChevronDown, IoLogOutOutline, IoPersonOutline } from 'react-icons/io5';
import { VscSparkleFilled } from 'react-icons/vsc';
import { useNavigate } from 'react-router-dom';
import LogoutModal from '../components/LogoutModal.jsx';

import { UserDataContext } from '../context/UserContext.jsx';
import { AuthDataContext } from '../context/AuthContext.jsx';

const Navbar = () => {
    const navigate = useNavigate();

    const { UserData, setUserData } = useContext(UserDataContext);
  

    const [profileOpen, setProfileOpen] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const profileRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

  
               
    return (
        <>
            
            <nav className="bg-[#0b0a1a] shadow-lg shadow-purple-900/40  fixed top-0 z-50 left-0 right-0 w-full h-18 flex items-center justify-between px-4 md:px-6 lg:px-8 ">

                {/* Logo */}
                <div className="text-purple-100 text-lg flex flex-col gap-0">
                    <div className="text-purple-100 font-bold text-lg">
                        VELoop
                    </div>

                    <div className="text-purple-100 text-sm pl-2">
                        Rewards
                    </div>
                </div>

                
                {UserData && (
                    <div
                        ref={profileRef}
                        className="relative"
                    >
                        {/* Profile Button */}
                        <button
                            type="button"
                            onClick={() => setProfileOpen((prev) => !prev)}
                            className={`flex items-center gap-2 p-1.5 rounded-full transition-all cursor-pointer ${
                                profileOpen
                                    ? 'bg-purple-500/20 ring-1 ring-purple-500/50'
                                    : 'hover:bg-purple-500/10'
                            }`}
                            aria-label="Open profile menu"
                        >
                            {/* Profile circle */}
                            <div className="w-7 h-7 md:w-8 md:h-8 lg:w-9 lg:h-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center border border-purple-300/30 shadow-lg shadow-purple-900/30">
                                <FaUser className='text-white' />
                            </div>

                            
                        </button>

                        {/* ================= DROPDOWN ================= */}
                        {profileOpen && (
                            <div className="absolute right-0 top-13 w-72 bg-[#0b0a1a] border border-purple-900/60 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden">

                                {/* User Information */}
                                <div className="px-4 py-4 border-b border-purple-900/40">

                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 shrink-0 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center border border-purple-300/30">
                                            <FaUser className="text-white text-sm" />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-purple-100 truncate">
                                                {UserData?.name ||
                                                    UserData?.username ||
                                                    'User'}
                                            </p>

                                            <p className="text-xs text-slate-400 truncate">
                                                {UserData?.email}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Currency balances */}
                                    <div className="mt-4 bg-[#121124] border border-purple-900/40 rounded-xl p-3">

                                        <div className="flex items-center gap-2 mb-2">
                                            <PiCoinsFill className="w-4 h-4 text-amber-400" />

                                            <span className="text-xs font-semibold text-slate-300">
                                                Your Balance
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2">

                                            {/* VE */}
                                            <div className="bg-purple-500/10 border border-purple-500/10 rounded-lg px-2 py-2 text-center">
                                                <p className="text-[10px] text-slate-500">
                                                    VE
                                                </p>

                                                <p className="text-xs font-semibold text-purple-200 mt-0.5 truncate">
                                                    {UserData?.balances?.VE ?? 0}
                                                </p>
                                            </div>

                                            {/* SVE */}
                                            <div className="bg-purple-500/10 border border-purple-500/10 rounded-lg px-2 py-2 text-center">
                                                <p className="text-[10px] text-slate-500">
                                                    SVE
                                                </p>

                                                <p className="text-xs font-semibold text-purple-200 mt-0.5 truncate">
                                                    {UserData?.balances?.SVE ?? 0}
                                                </p>
                                            </div>

                                            {/* TOKEN */}
                                            <div className="bg-purple-500/10 border border-purple-500/10 rounded-lg px-2 py-2 text-center">
                                                <p className="text-[10px] text-slate-500">
                                                    TOKEN
                                                </p>

                                                <p className="text-xs font-semibold text-purple-200 mt-0.5 truncate">
                                                    {UserData?.balances?.TOKEN ?? 0}
                                                </p>
                                            </div>

                                        </div>
                                    </div>
                                </div>

                                {/* Menu Items */}
                                <div className="p-1.5">

                                    {/* Profile */}
                                    {/* <button
                                        type="button"
                                        onClick={() => {
                                            setProfileOpen(false);
                                            navigate('/profile');
                                        }}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-purple-500/10 transition-colors cursor-pointer"
                                    >
                                        <IoPersonOutline className="w-4 h-4 text-purple-400" />

                                        <span>
                                            Profile
                                        </span>
                                    </button> */}

                                    {/* Logout */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setProfileOpen(false);
                                            setShowLogoutModal(true);
                                        }}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer"
                                    >
                                        <IoLogOutOutline className="w-4 h-4" />

                                        <span>
                                            Logout
                                        </span>
                                    </button>

                                </div>
                            </div>
                        )}
                    </div>
                )}
            </nav>

            {showLogoutModal && <LogoutModal setShowLogoutModal={setShowLogoutModal}/>}
        </>
    );
};

export default Navbar;
