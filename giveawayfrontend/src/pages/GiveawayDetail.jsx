import Navbar from '../layout/Navbar.jsx';
import Footer from '../layout/Footer.jsx'
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { RxPeople } from 'react-icons/rx';
import { GoClock, GoShieldCheck, GoTrophy } from 'react-icons/go';
import { FaArrowLeftLong } from 'react-icons/fa6';
import { PiCoinsFill } from 'react-icons/pi';
import { IoCheckmarkCircle, IoWarning } from 'react-icons/io5';
import { AuthDataContext } from '../context/AuthContext.jsx';
import { UserDataContext } from '../context/UserContext.jsx';

const badgeStyles = {
  ACTIVE: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
  UPCOMING: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
  ENDED: 'bg-red-500/20 text-red-300 border-red-500/50',
  DEFAULT: 'bg-purple-500/20 text-purple-300 border-purple-500/50',
};

const statusLabels = {
  ACTIVE: 'Active',
  UPCOMING: 'Upcoming',
  ENDED: 'Ended',
};

const RANK_ORDER = { '1st': 1, '2nd': 2, '3rd': 3 };

function getEffectiveStatus(status, startAt, endAt) {
  const now = Date.now();
  const start = startAt ? new Date(startAt).getTime() : NaN;
  const end = endAt ? new Date(endAt).getTime() : NaN;

  if (!Number.isNaN(end) && now > end) return 'ENDED';
  if (!Number.isNaN(start) && now < start) return 'UPCOMING';
  if (!Number.isNaN(start) && !Number.isNaN(end) && now >= start && now <= end) return 'ACTIVE';

  return (status || 'DEFAULT').toUpperCase();
}

function getTimeLeft(endAt) {
  if (!endAt) return '--';
  const diff = new Date(endAt).getTime() - Date.now();
  if (diff <= 0) return 'Ended';

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return `${days}d : ${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m`;
}

const GiveawayDetails = () => {
  const { serverUrl } = React.useContext(AuthDataContext);
  const { UserData } = React.useContext(UserDataContext);

  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [giveaway, setGiveaway] = useState(null);
  const [selectedPrizeIndex, setSelectedPrizeIndex] = useState(0);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [rules, setRules] = useState([]);
  const [eligibility, setEligibility] = useState('');

  // Participation states
  const [participationStatus, setParticipationStatus] = useState('NOT_JOINED');
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [joinSuccess, setJoinSuccess] = useState('');

  const idempotencyKeyRef = useRef(null);


  // Normalize prizes array (supports new `prizes[]` and legacy `prize`)
  const sortedPrizes = useMemo(() => {
    const rawList = Array.isArray(giveaway?.prizes) && giveaway.prizes.length > 0
      ? giveaway.prizes
      : giveaway?.prize
        ? [giveaway.prize]
        : [];

    return [...rawList].sort((a, b) => {
      const rankA = RANK_ORDER[a?.prizeno] ?? 99;
      const rankB = RANK_ORDER[b?.prizeno] ?? 99;
      return rankA - rankB;
    });
  }, [giveaway]);

  const activePrize = sortedPrizes[selectedPrizeIndex] || sortedPrizes[0] || null;
  const firstPrize = sortedPrizes[0] || null;

  const effectiveStatus = getEffectiveStatus(
    giveaway?.status,
    giveaway?.startAt,
    giveaway?.endAt
  );
  const isEnded = effectiveStatus === 'ENDED';
  const isUpcoming = effectiveStatus === 'UPCOMING';

  const cannotJoin = ['ACTIVE', 'BLOCKED', 'FLAGGED'].includes(participationStatus);

  // Fetch giveaway details + rules
  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      setPageLoading(true);
      setPageError('');
      setSelectedPrizeIndex(0);

      // Reset participation-related states when giveaway changes
      setParticipationStatus('NOT_JOINED');
      setJoinError('');
      setJoinSuccess('');
      idempotencyKeyRef.current = null;

      try {
        const [giveawayRes, rulesRes] = await Promise.all([
          axios.get(`${serverUrl}/api/giveaway/${id}`, { withCredentials: true }),
          axios.get(`${serverUrl}/api/giveaway/rules`, { withCredentials: true }),
        ]);

        if (!isMounted) return;

        const giveawayData = giveawayRes.data?.giveaway;
        setGiveaway(giveawayData);
        console.log('Fetched giveaway for giveaway details page for particular id: ', giveawayData);

        const participation = giveawayData?.myParticipation;
        setParticipationStatus(participation?.status || 'NOT_JOINED');

        setRules(rulesRes.data?.giveawayRules?.rules || []);
        setEligibility(rulesRes.data?.giveawayRules?.eligibility || '');
      } catch (err) {
        if (!isMounted) return;
        console.error('Error fetching giveaway:', err);

        if (err.response?.status === 404) {
          setPageError('This giveaway could not be found.');
        } else {
          setPageError('Unable to load this giveaway. Please try again.');
        }
      } finally {
        if (isMounted) {
          setPageLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [id, serverUrl]);

  const renderJoinButtonLabel = () => {
    if (isJoining) return 'Joining...';

    switch (participationStatus) {
      case 'ACTIVE':
        return 'Joined';
      case 'BLOCKED':
        return 'Blocked';
      case 'FLAGGED':
        return 'Under Review';
      case 'CANCELLED':
      case 'NOT_JOINED':
        if (isEnded) return 'Giveaway Ended';
        if (isUpcoming) return 'Coming Soon';
        return 'Join Now';
      default:
        return 'Join Now';
    }
  };



  {/* Add this helper right above your return() inside GiveawayDetails */}
const winnersByPrize = useMemo(() => {
  if (!Array.isArray(giveaway?.winners) || giveaway.winners.length === 0) {
    return [];
  }

  const grouped = new Map();

  for (const win of giveaway.winners) {
    const prizeKey = win.prize?._id || win.prize?.prizeno || win.prize?.name || 'other';
    if (!grouped.has(prizeKey)) {
      grouped.set(prizeKey, {
        prize: win.prize || {},
        users: [],
      });
    }
    grouped.get(prizeKey).users.push({
      _id: win._id,
      name: win.user?.name || 'Winner****',
    });
  }

  return Array.from(grouped.values()).sort((a, b) => {
    const rankA = RANK_ORDER[a.prize?.prizeno] ?? 99;
    const rankB = RANK_ORDER[b.prize?.prizeno] ?? 99;
    return rankA - rankB;
  });
}, [giveaway?.winners]);



  const handleJoinNow = async () => {
    setJoinError('');
    setJoinSuccess('');

    if (!UserData) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (isEnded) {
      setJoinError('This giveaway has ended. Check the winners list to see who won.');
      return;
    }

    if (isUpcoming) {
      setJoinError('This giveaway hasn’t started yet — check back soon.');
      return;
    }

    if (cannotJoin) return;

    const entryCurrency = giveaway?.entryCurrency || firstPrize?.entryCurrency || 'VE';
    const entryFee = giveaway?.entryFee ?? firstPrize?.entryFee ?? 0;
    const currentBalance = UserData?.balances?.[entryCurrency] ?? 0;

    if (currentBalance < entryFee) {
      const shortBy = entryFee - currentBalance;
      setJoinError(
        `Insufficient ${entryCurrency} balance. You need ${shortBy} more ${entryCurrency}${shortBy === 1 ? '' : 's'} to join.`
      );
      return;
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = crypto.randomUUID();
    }

    setIsJoining(true);

    try {
      const res = await axios.post(
        `${serverUrl}/api/participation/${giveaway._id}/join`,
        {},
        {
          withCredentials: true,
          headers: {
            'Idempotency-Key': idempotencyKeyRef.current,
          },
        }
      );

      idempotencyKeyRef.current = null;
      setParticipationStatus('ACTIVE');
      setJoinSuccess(
        res.data?.message ||
        'You’re in! Good luck — winners are announced after the giveaway ends.'
      );
    } catch (err) {
      const data = err.response?.data;

      if (!data) {
        setJoinError('Network error — please check your connection and try again.');
        return;
      }

      switch (data.error) {
        case 'LOGIN_REQUIRED':
          setJoinError('Please log in to join this giveaway.');
          navigate('/login', { state: { from: location } });
          break;
        case 'ALREADY_PARTICIPATING':
          setParticipationStatus(data.status || 'ACTIVE');
          setJoinError('You’ve already joined this giveaway.');
          break;
        case 'GIVEAWAY_ENDED':
        case 'GIVEAWAY_NOT_ACTIVE':
          setJoinError(data.message || 'This giveaway is no longer accepting entries.');
          break;
        case 'INSUFFICIENT_VE_BALANCE':
        case 'INSUFFICIENT_SVE_BALANCE':
        case 'INSUFFICIENT_TOKEN_BALANCE':
          setJoinError(data.message || 'Insufficient balance.');
          break;
        case 'SUSPICIOUS_ACTIVITY':
          setJoinError(
            'We couldn’t verify this request. Please try again later or contact support.'
          );
          break;
        default:
          setJoinError(data.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setIsJoining(false);
    }
  };

  const isJoinDisabled = isJoining || cannotJoin || isEnded || isUpcoming;

  if (pageLoading) {
    return (
      <>
        <Navbar />
        <div className="bg-[#0b0a1a] min-h-screen flex items-center justify-center">
          <p className="text-slate-400 text-sm">Loading giveaway...</p>
        </div>
      </>
    );
  }

  if (pageError || !giveaway) {
    return (
      <>
        <Navbar />
        <div className="bg-[#0b0a1a] mb-6 min-h-screen flex flex-col items-center justify-center gap-3">
          <p className="text-slate-400 text-sm">{pageError || 'Giveaway not found.'}</p>
          <button
            onClick={() => navigate('/giveaway')}
            className="flex items-center gap-1.5 text-purple-300 hover:text-white text-xs transition-colors"
          >
            <FaArrowLeftLong className="w-3.5 h-3.5" />
            Back to Giveaways
          </button>
        </div>
         <Footer />
      </>
    );
  }

  const timeLeft = getTimeLeft(giveaway.endAt);
  const currentBadgeStyle = badgeStyles[effectiveStatus] || badgeStyles.DEFAULT;
  const entryCurrency = giveaway.entryCurrency || firstPrize?.entryCurrency || 'VE';
  const entryFee = giveaway.entryFee ?? firstPrize?.entryFee ?? 0;

  const uniquePrizeTypes = [
    ...new Set(sortedPrizes.map((p) => p?.prizeType).filter(Boolean)),
  ];
  const prizeTypesSummary =
    uniquePrizeTypes.length > 0 ? uniquePrizeTypes.join(', ') : 'Mixed';

  const claimWindows = sortedPrizes
    .map((p) => p?.claimWindowDays)
    .filter((d) => typeof d === 'number');
  const claimWindowSummary =
    claimWindows.length > 0
      ? claimWindows.every((d) => d === claimWindows[0])
        ? `${claimWindows[0]} days`
        : `${Math.min(...claimWindows)}–${Math.max(...claimWindows)} days`
      : '7 days';

  const tierRangeLabel =
    sortedPrizes.length > 1
      ? `${sortedPrizes[0]?.prizeno || '1st'}–${sortedPrizes[sortedPrizes.length - 1]?.prizeno || `${sortedPrizes.length}th`
      }`
      : sortedPrizes[0]?.prizeno || '1st';

  return (
    <>
  
      <div className="bg-[#0b0a1a] px-2 min-h-screen mt-18 w-full flex flex-col items-start justify-start md:justify-center md:items-center pb-8">
        <div className="lg:max-w-7xl md:max-w-6xl w-full flex flex-col gap-3 py-4">
          {/* Back link */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-purple-300 hover:text-white text-xs md:text-sm mb-1 transition-colors w-fit"
          >
            <FaArrowLeftLong className="w-3.5 h-3.5" />
            Back to Giveaways
          </button>

          <div className="flex flex-col lg:flex-row gap-3 w-full items-start">
            {/* LEFT COLUMN */}
            <div className="w-full lg:w-[68%] flex flex-col gap-3">
              {/* Hero card */}
              <div className="bg-[#0b0a1a] border border-purple-900/50 rounded-2xl p-4 md:p-6 shadow-2xl">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Interactive Prize Switcher */}
                  <div className="flex flex-col gap-2.5">
                    <div className="relative w-full h-56 md:h-72 rounded-xl bg-purple-950/20 flex items-center justify-center p-4 overflow-hidden border border-white/5">
                      <span
                        className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-md border ${currentBadgeStyle}`}
                      >
                        {statusLabels[effectiveStatus] || effectiveStatus}
                      </span>

                      {activePrize?.image ? (
                        <img
                          src={activePrize.image}
                          alt={activePrize.name || giveaway.title}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-xs text-slate-500">No prize image available</span>
                      )}
                    </div>


                  </div>

                  {/* Giveaway info + join */}
                  <div className="flex flex-col">
                    <h1 className="text-purple-100 font-bold text-2xl md:text-3xl">
                      {giveaway.title}
                    </h1>

                    <p className="text-slate-400 text-xs mt-2.5 leading-relaxed">
                      {giveaway.description}
                    </p>

                    {/* Stats row */}
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 my-4 bg-slate-900/60 p-2.5 rounded-lg border border-white/5">
                      <div className="flex items-center gap-1.5">
                        <RxPeople className="w-4 h-4 text-purple-400 shrink-0" />
                        <div className="truncate">
                          <span className="block text-[10px] text-slate-400 leading-none">
                            Participants
                          </span>
                          <span className="text-slate-100 font-medium text-[11px]">
                            {giveaway.participantCount ?? 0}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <GoClock className="w-4 h-4 text-purple-400 shrink-0" />
                        <div className="truncate">
                          <span className="block text-[10px] text-slate-400 leading-none">
                            Left
                          </span>
                          <span className="text-slate-100 font-medium text-[11px]">{timeLeft}</span>
                        </div>
                      </div>
                    </div>

                    {/* Entry fee */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 mb-3">
                      <PiCoinsFill className="w-4 h-4 text-amber-400" />
                      Entry Fee:
                      <span className="text-purple-200 font-semibold">
                        {entryFee} {entryCurrency}
                      </span>
                    </div>

                    {/* Balance */}
                    {UserData && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300 mb-4 bg-slate-900/60 px-3 py-2 rounded-lg border border-white/5">
                        <PiCoinsFill className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="text-slate-400">Your Balance:</span>
                        <span className="text-purple-200 font-semibold">
                          {UserData.balances?.VE ?? 0} VE
                        </span>
                        <span className="text-slate-600">•</span>
                        <span className="text-purple-200 font-semibold">
                          {UserData.balances?.SVE ?? 0} SVE
                        </span>
                        <span className="text-slate-600">•</span>
                        <span className="text-purple-200 font-semibold">
                          {UserData.balances?.TOKEN ?? 0} TOKEN
                        </span>
                      </div>
                    )}

                    {/* Inline feedback */}
                    {joinError && (
                      <div className="flex items-start gap-2 text-[11px] text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2 mb-3">
                        <IoWarning className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>{joinError}</span>
                      </div>
                    )}
                    {joinSuccess && (
                      <div className="flex items-start gap-2 text-[11px] text-emerald-400 bg-emerald-950/30 border border-emerald-900/50 rounded-lg px-3 py-2 mb-3">
                        <IoCheckmarkCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>{joinSuccess}</span>
                      </div>
                    )}

                    {/* Join button */}
                    <button
                      onClick={handleJoinNow}
                      disabled={isJoinDisabled}
                      className="w-full mt-auto py-2.5 px-3 rounded-xl text-white font-medium text-sm flex items-center justify-center gap-2 transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500"
                    >
                      <span>{renderJoinButtonLabel()}</span>
                    </button>
                  </div>
                </div>
              </div>



              {/* --- ENDED GIVEAWAY: PERSONAL RESULT + ALL WINNERS --- */}
              {isEnded && (
                <div className="flex flex-col gap-3">
                  {/* 1. Logged-in user WON */}
                  {giveaway.myWin && (
                    <div className="bg-emerald-950/35 border border-emerald-500/40 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
                      <div>
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 mb-1.5">
                          Congratulations! You Won
                        </span>
                        <h2 className="text-emerald-100 text-lg font-bold">
                          You won {giveaway.myWin.prize?.prizeno} Prize — {giveaway.myWin.prize?.name}
                        </h2>
                        <p className="text-xs text-emerald-200/80 mt-1">
                          Claim window: {giveaway.myWin.prize?.claimWindowDays ?? 7} days from announcement.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsClaimModalOpen(true)}
                        disabled={giveaway.myWin.claimStatus === 'CLAIMED'}
                        className="shrink-0 py-2.5 px-5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {giveaway.myWin.claimStatus === 'CLAIMED' ? 'Claimed' : 'Claim Prize'}
                      </button>
                    </div>
                  )
                  }

                  {/* 2. All Winners for THIS Giveaway */}
                  <div className="bg-[#0b0a1a] border border-purple-900/50 rounded-2xl p-4 md:p-6 shadow-2xl">
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <GoTrophy className="w-5 h-5 text-amber-400" />
                        <h2 className="text-purple-100 text-lg font-bold">Winners</h2>
                      </div>
                      <span className="text-xs text-slate-400">
                        {giveaway.winners?.length || 0} Announced
                      </span>
                    </div>

                    {winnersByPrize.length > 0 ? (
                      <div className="flex w-full  flex-col gap-3">
                        {winnersByPrize.map((group, idx) => {
                          const isFirst = group.prize?.prizeno === '1st' || idx === 0;

                          return (
                            <div
                              key={group.prize?._id || group.prize?.prizeno || idx}
                              className={`flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl p-3.5 border ${isFirst
                                  ? 'bg-[#121124] border-amber-500/40'
                                  : 'bg-[#121124]/80 border-purple-900/40'
                                }`}
                            >
                              {/* Left: Single Prize Info (no duplicate images) */}
                              <div className="flex w-full items-center gap-3 sm:w-64 shrink-0">
                                {group.prize?.image && (
                                  <img
                                    src={group.prize.image}
                                    alt={group.prize.name || 'Prize'}
                                    className="w-14 h-14 rounded-lg object-contain bg-purple-950/30 p-1.5 border border-white/5 shrink-0"
                                  />
                                )}
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isFirst
                                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                          : 'bg-purple-900/50 text-purple-200 border-purple-700/40'
                                        }`}
                                    >
                                      {group.prize?.prizeno || `Tier ${idx + 1}`}
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                      {group.users.length}{' '}
                                      {group.users.length === 1 ? 'Winner' : 'Winners'}
                                    </span>
                                  </div>
                                  <p className="text-sm font-semibold text-slate-100 truncate mt-1">
                                    {group.prize?.name || 'Prize'}
                                  </p>
                                </div>
                              </div>

                              {/* Right: Wrapping Winner Username Pills */}
                              <div className="flex flex-col w-full  md:border-l md:border-white/10 sm:pl-2">
                                <div className="text-xs font-semibold w-full text-slate-200 mb-1">All Winners: </div>
                                <div className="w-full flex flex-wrap items-center gap-2 grow ">
                                {group.users.map((winner, wIdx) => (
                                  <span
                                    key={winner._id || wIdx}
                                    className="text-xs font-medium text-purple-100 bg-purple-950/40 border border-purple-700/40 px-3 py-1.5 rounded-lg"
                                  > 
                                    {winner.name}
                                  </span>
                                ))}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Winners haven&apos;t been announced yet — check back soon!
                      </p>
                    )}
                  </div>
                </div>
              )}


              {/* 3-Card Prize Tiers Strip */}
              <div className="bg-[#0b0a1a] border border-purple-900/50 rounded-2xl p-4 md:p-6 shadow-2xl">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <GoTrophy className="w-5 h-5 text-amber-400" />
                    <h2 className="text-purple-100 text-lg font-bold">Prizes & Tiers</h2>
                  </div>
                  <span className="text-xs text-slate-400">
                    {sortedPrizes.length} {sortedPrizes.length === 1 ? 'Prize' : 'Prizes'}
                  </span>
                </div>

                {sortedPrizes.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {sortedPrizes.map((prizeItem, idx) => {
                      const isFirst = prizeItem.prizeno === '1st' || idx === 0;
                      const isSelected = idx === selectedPrizeIndex;

                      return (
                        <button
                          key={prizeItem._id || prizeItem.prizeno || idx}
                          type="button"
                          onClick={() => setSelectedPrizeIndex(idx)}
                          className={`text-left flex flex-col rounded-xl p-3.5 border transition-all ${isSelected
                            ? 'bg-purple-950/35 border-purple-400 shadow-md'
                            : isFirst
                              ? 'bg-[#121124] border-amber-500/40 hover:border-amber-400/70'
                              : 'bg-[#121124]/80 border-purple-900/40 hover:border-purple-500/50'
                            }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isFirst
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : 'bg-purple-900/50 text-purple-200 border-purple-700/40'
                                }`}
                            >
                              {prizeItem.prizeno || `Tier ${idx + 1}`}
                            </span>
                            {/* <span className="text-[10px] text-slate-400">
                              {prizeItem.winnerCount ?? 1}{' '}
                              {(prizeItem.winnerCount ?? 1) === 1 ? 'Winner' : 'Winners'}
                            </span> */}
                          </div>

                          <div className="w-full h-24 rounded-lg bg-purple-950/20 flex items-center justify-center p-2 mb-2.5 border border-white/5">
                            {prizeItem.image ? (
                              <img
                                src={prizeItem.image}
                                alt={prizeItem.name}
                                className="max-h-full max-w-full object-contain"
                              />
                            ) : (
                              <span className="text-[11px] text-slate-500">No image</span>
                            )}
                          </div>

                          <p className="text-sm font-semibold text-slate-100 truncate">
                            {prizeItem.name}
                          </p>
                          <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">
                            {prizeItem.description}
                          </p>

                          <div className="mt-auto pt-3 flex items-center justify-between text-[10px] text-purple-300/90 border-t border-white/5">
                            <span>{prizeItem.prizeType || 'PRIZE'}</span>
                            <span>Claim: {prizeItem.claimWindowDays ?? 7}d</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No prize details available.</p>
                )}
              </div>

              {/* Rules & Terms card */}
              <div className="bg-[#0b0a1a] border border-purple-900/50 rounded-2xl p-4 md:p-6 shadow-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <GoShieldCheck className="w-5 h-5 text-purple-400" />
                  <h2 className="text-purple-100 text-lg font-bold">Rules & Terms</h2>
                </div>

                {eligibility && (
                  <div className="mb-3 px-3 py-2 rounded-lg bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200 leading-relaxed">
                    <span className="font-semibold">Eligibility: </span>
                    {eligibility}
                  </div>
                )}

                {rules.length > 0 ? (
                  <ul className="space-y-2.5">
                    {rules.map((rule, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                        {rule}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">No rules have been published yet.</p>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="w-full lg:w-[32%] flex flex-col gap-3">
              <div className="bg-[#0b0a1a] border border-purple-900/50 rounded-2xl p-4 md:p-5 shadow-2xl">
                <h3 className="text-purple-100 text-sm font-bold mb-3">Giveaway Snapshot</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <GoTrophy className="w-8 h-8 p-1.5 bg-amber-600/30 text-amber-400 border border-amber-500/30 rounded-lg shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 leading-none">Prize Tiers</p>
                      <p className="text-slate-100 text-xs font-medium mt-0.5">
                        {sortedPrizes.length} Tiers ({tierRangeLabel})
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <PiCoinsFill className="w-8 h-8 p-1.5 bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-lg shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 leading-none">Prize Types & Claim</p>
                      <p className="text-slate-100 text-xs font-medium mt-0.5">
                        {prizeTypesSummary} • {claimWindowSummary}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <RxPeople className="w-8 h-8 p-1.5 bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-lg shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 leading-none">Participants</p>
                      <p className="text-slate-100 text-xs font-medium mt-0.5">
                        {giveaway.participantCount ?? 0}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <GoClock className="w-8 h-8 p-1.5 bg-purple-600/30 text-purple-400 border border-purple-500/30 rounded-lg shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 leading-none">Time Left</p>
                      <p className="text-slate-100 text-xs font-medium mt-0.5">{timeLeft}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>


          </div>
          {/* Logged-in user DID NOT WIN (either participated and lost, or just viewing.) */}
          {isEnded && !giveaway.myWin && (
            <div className="bg-[#121124] border border-purple-900/50 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
              <div>
                <h2 className="text-purple-100 text-base font-bold">
                  Didn&apos;t win this time? Don&apos;t give up!
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Keep participating in active giveaways for more chances to win amazing rewards.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/giveaway')}
                className="shrink-0 py-2 px-4 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all"
              >
                Explore Giveaways
              </button>
            </div>
          )}
        </div>
      </div>

    </>
  );
};

export default GiveawayDetails;

