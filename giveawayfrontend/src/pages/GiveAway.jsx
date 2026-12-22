import React, { useState, useEffect } from 'react'
import axios from 'axios'

import Navbar from '../layout/Navbar.jsx'
import Footer from '../layout/Footer.jsx'
import WinnerCarousel from '../components/WinnerCarousel.jsx'
import { AuthDataContext } from '../context/AuthContext.jsx'
import { UserDataContext } from '../context/UserContext.jsx'
import FeaturedGiveaways from '../components/FeaturedGiveaways.jsx'
import HowToParticipate from '../components/HowToParticipate.jsx'
import AddGiveawayModal from '../components/AddGiveawayModal.jsx'
import { useGiveawayStats } from '../hooks/useGiveawayStats.js'
import giftbox from '../assets/giftbox.png'
import giftbox2 from '../assets/giftbox2.png'

import { CiGift } from 'react-icons/ci'
import { ImGift } from "react-icons/im";
import { VscSparkleFilled } from "react-icons/vsc";
import { GoTrophy } from "react-icons/go";
import { RxPeople } from "react-icons/rx";
import { GoClock } from "react-icons/go";
import { LuShieldCheck } from "react-icons/lu";
import { MdLockOutline } from "react-icons/md";
import { BsPatchCheck } from "react-icons/bs";
import { TfiHeadphoneAlt } from "react-icons/tfi";




const GiveAway = () => {
    const { UserData, setUserData } = React.useContext(UserDataContext);
    const { serverUrl } = React.useContext(AuthDataContext);
    const { totalGiveaways, totalParticipants, prizeWon, endsIn } = useGiveawayStats();
    const [recentWinners, setRecentWinners] = useState([]);
    const [loadingGiveaways, setLoadingGiveaways] = useState(true);
    const [loadingWinners, setLoadingWinners] = useState(true);

    const [addGiveawayModal, setAddGiveawayModal] = React.useState(false);
    const onClose = () => {
        setAddGiveawayModal(true);
    }

    //fetching recent winners
    useEffect(() => {
        async function fetchRecentWinners() {
            setLoadingWinners(true);
            try {
                const res = await axios.get(`${serverUrl}/api/winner/recent`, { withCredentials: true });
                console.log("Recent winners fetched: ", res.data.winners);
                setRecentWinners(res.data.winners);
            } catch (e) {
                console.error("Error fetching recent winners: ", e.response.data?.message || e.message);
            } finally {
                setLoadingWinners(false);
            }
        }
        fetchRecentWinners();
    }, []);


    return (
        <>


            <div className="bg-[#0b0a1a] px-2 min-h-screen mt-18 w-full  flex flex-col items-start justify-start md:justify-center md:items-center">
                {addGiveawayModal && <AddGiveawayModal
                    isOpen={addGiveawayModal}
                    onClose={() => setAddGiveawayModal(false)}
                />}
                <div className=" lg:max-w-7xl md:max-w-6xl w-full h-auto flex flex-col items-center py-4">

                    <div className="text-purple-100 md:border md:border-purple-900 md:shadow-slate-800 md:shadow-lg md:rounded-2xl font-bold flex justify-between items-center lg:max-w-4xl md:max-w-3xl w-full px-4 md:py-3 lg:py-4 text-align-baseline ">
                        <img src={giftbox2} alt="Gift Box 2" className=" hidden md:block w-52 h-38 md:w-62 md:h-48 lg:w-72 lg:h-58" />

                        <div className=" flex flex-col  justify-start items-center text-align-left">
                            <div className="border-purple-900 border shadow-lg shadow-slate-800 rounded-full px-2 py-1 ">
                                < CiGift className="w-5 h-5 inline text-purple-900 text-shadow-slate-800 " />
                                <span className="inline text-center md:text-sm text-xs text-purple-900 ml-2">
                                    Exclusive Giveaways
                                </span>
                            </div>
                            <h2 className="text-purple-100 mt-2 font-bold text-3xl md:text-3xl lg:text-4xl text-start md:text-center">GIVEAWAY <span className="text-purple-900">Section</span></h2>
                            <p className="text-purple-100 text-sm md:text-medium mt-2 font-medium text-start md:text-center pl-4 pr-2 md:p-0"> Join exciting giveaways, complete simple tasks and win amazing rewards from VELoop Rewards. </p>
                            <div className="text-purple-900 mt-3 font-medium text-xs md:text-medium text-start md:text-center">

                                < VscSparkleFilled className="inline text-medium w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 md:text-center text-start" />
                                <span className="inline " >&nbsp;More participation, more chances to win!&nbsp;</span>
                                < VscSparkleFilled className="inline w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-center" />

                            </div>


                        </div>
                        <img src={giftbox} alt="Gift Box 1" className="w-44 h-38 md:w-54 md:h-48 lg:w-64 lg:h-58" />
                    </div>
                </div>

                <div className="w-full border border-purple-900/50 rounded-xl bg-[#0b0a1a] p-3 lg:max-w-7xl md:max-w-6xl grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">

                    {/* Item 1 */}
                    <div className="w-full flex justify-start items-center p-1">
                        <ImGift className="w-9 h-9 sm:w-10 sm:h-10 p-2 bg-purple-600/30 text-purple-400 border border-purple-500/30 rounded-xl shrink-0" />
                        <div className="flex flex-col text-purple-100 justify-start items-start ml-2.5">
                            <p className="font-semibold text-xs leading-tight">Total Giveaways</p>
                            <p className="text-[11px] text-purple-300">{totalGiveaways}</p>
                        </div>
                    </div>

                    {/* Item 2 */}
                    <div className="w-full flex justify-start items-center p-1">
                        <RxPeople className="w-9 h-9 sm:w-10 sm:h-10 p-2 bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-xl shrink-0" />
                        <div className="flex flex-col text-purple-100 justify-start items-start ml-2.5">
                            <p className="font-semibold text-xs leading-tight">Total Participants</p>
                            <p className="text-[11px] text-purple-300">{totalParticipants}</p>
                        </div>
                    </div>

                    {/* Item 3 */}
                    <div className="w-full flex justify-start items-center p-1">
                        <GoTrophy className="w-9 h-9 sm:w-10 sm:h-10 p-2 bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl shrink-0" />
                        <div className="flex flex-col text-purple-100 justify-start items-start ml-2.5">
                            <p className="font-semibold text-xs leading-tight">Prize Won</p>
                            <p className="text-[11px] text-purple-300">{prizeWon}</p>
                        </div>
                    </div>

                    {/* Item 4 */}
                    <div className="w-full flex justify-start items-center p-1">
                        <GoClock className="w-9 h-9 sm:w-10 sm:h-10 p-2 bg-amber-600/30 text-amber-400 border border-amber-500/30 rounded-xl shrink-0" />
                        <div className="flex flex-col text-purple-100 justify-start items-start ml-2.5">
                            <p className="font-semibold text-xs leading-tight">Ends in</p>
                            <p className="text-[11px] text-amber-300">{endsIn}</p>
                        </div>
                    </div>

                </div>

                {/* Featured Giveaway div */}
                <div className="w-full bg-[#0b0a1a] mt-3 py-2  lg:max-w-7xl md:max-w-6xl flex flex-col md:gap-2 lg:gap-2  ">
                    <div className="w-full flex">
                        <div className="w-full md:w-[72%] lg:w-[76%] flex flex-col">
                            <FeaturedGiveaways setAddGiveawayModal={setAddGiveawayModal} addGiveawayModal={addGiveawayModal} />
                        </div>
                        {/* for medium and large screens */}
                        <div className="md:w-[28%]  lg:w-[24%] hidden md:flex flex-col">
                            <HowToParticipate />
                        </div>
                    </div>

                    <div className="w-full hidden md:flex  border border-purple-900/50 rounded-2xl md:w-[72%] lg:w-[76%] " >
                        <WinnerCarousel recentWinners={recentWinners} loadingWinners={loadingWinners} />
                    </div>
                </div>



                {/* How To Participate div, for mobile screens */}
                <div className="w-full md:hidden  lg:max-w-7xl md:max-w-6xl flex flex-col mt-3">
                    <div className="w-full  border border-purple-900/50 rounded-2xl  flex flex-col">
                        <WinnerCarousel recentWinners={recentWinners} loadingWinners={loadingWinners} />
                    </div>
                    <div className="w-full  flex flex-col mt-3">
                        <HowToParticipate />
                    </div>
                </div>





                <div className="w-full border border-purple-900/50 rounded-xl bg-[#0b0a1a] p-3 lg:max-w-7xl md:max-w-6xl grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">

                    {/* Item 1 */}
                    <div className="w-full flex justify-start items-center p-1">
                        <LuShieldCheck className="w-9 h-9 sm:w-10 sm:h-10 p-2 bg-purple-600/30 text-purple-400 border border-purple-500/30 rounded-xl shrink-0" />
                        <div className="flex flex-col text-purple-100 justify-start items-start ml-2.5">
                            <p className="font-semibold text-xs leading-tight">100% Fair & Transparent</p>
                            <p className="text-[11px] text-slate-400 ">All Giveaways are conducted fairly & transparently</p>
                        </div>
                    </div>

                    {/* Item 2 */}
                    <div className="w-full flex justify-start items-center p-1">
                        <MdLockOutline className="w-9 h-9 sm:w-10 sm:h-10 p-2 bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-xl shrink-0" />
                        <div className="flex flex-col text-purple-100 justify-start items-start ml-2.5">
                            <p className="font-semibold text-xs leading-tight">Secure & safe</p>
                            <p className="text-[11px] text-slate-400 ">Your Data & Privacy is our top priority</p>
                        </div>
                    </div>

                    {/* Item 3 */}
                    <div className="w-full flex justify-start items-center p-1">
                        <BsPatchCheck className="w-9 h-9 sm:w-10 sm:h-10 p-2 bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl shrink-0" />
                        <div className="flex flex-col text-purple-100 justify-start items-start ml-2.5">
                            <p className="font-semibold text-xs leading-tight">Trusted by 10k+ users</p>
                            <p className="text-[11px] text-slate-400 ">Join thousands of users, who trusts VELoop Rewards</p>
                        </div>
                    </div>

                    {/* Item 4 */}
                    <div className="w-full flex justify-start items-center p-1">
                        <TfiHeadphoneAlt className="w-9 h-9 sm:w-10 sm:h-10 p-2 bg-amber-600/30 text-amber-400 border border-amber-500/30 rounded-xl shrink-0" />
                        <div className="flex flex-col text-purple-100 justify-start items-start ml-2.5">
                            <p className="font-semibold text-xs leading-tight">24/7 Customer Support</p>
                            <p className="text-[11px] text-slate-400 ">We're here to help you anytime, anywhere</p>
                        </div>
                    </div>

                </div>


            </div>

            
        </>
    )
}

export default GiveAway
