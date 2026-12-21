import React from 'react';
import { RxPeople } from 'react-icons/rx';
import { GoClock } from 'react-icons/go';
import { FaArrowRight } from 'react-icons/fa6';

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

const buttonStyles = {
  purple: 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500',
  orange: 'bg-gradient-to-r from-orange-400 to-amber-600 hover:from-orange-500 hover:to-amber-500',
  green: 'bg-gradient-to-r from-emerald-400 to-teal-600 hover:from-emerald-500 hover:to-teal-500',
  blue: 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500',
};

const getEffectiveStatus = (status, startAt, endAt) => {
  const now = new Date();
  const start = startAt ? new Date(startAt) : null;
  const end = endAt ? new Date(endAt) : null;

  if (end && !Number.isNaN(end.getTime()) && now > end) return 'ENDED';
  if (start && !Number.isNaN(start.getTime()) && now < start) return 'UPCOMING';
  if (start && end && now >= start && now <= end) return 'ACTIVE';

  return (status || 'DEFAULT').toUpperCase();
};

export const FeaturedGiveawayCard = ({
  status,
  title,
  participantCount,
  description,
  startAt,
  endAt,
  prizes = [],
  prize, // fallback for older single-prize shape
  index = 0,
  onJoin = () => {},
}) => {
  // 1. Pick the "1st" prize from the array, otherwise fall back to prizes[0] or legacy prize prop
  const firstPrize =
    (Array.isArray(prizes) &&
      (prizes.find((p) => p?.prizeno === '1st') || prizes[0])) ||
    prize ||
    null;

  // 2. Dynamic badge status based on startAt / endAt dates (with prop fallback)
  const effectiveStatus = getEffectiveStatus(status, startAt, endAt);
  const currentBadgeStyle = badgeStyles[effectiveStatus] || badgeStyles.DEFAULT;
  const badgeLabel = statusLabels[effectiveStatus] || status || 'Unknown';

  // 3. Dynamic button style rotation based on card index
  const colorKeys = Object.keys(buttonStyles);
  const currentButtonStyle = buttonStyles[colorKeys[index % colorKeys.length]];

  return (
    <div className="w-full h-full flex flex-col bg-[#121124]/90 border border-purple-900/40 rounded-2xl p-4 hover:border-purple-500/60 transition-all duration-300 shadow-lg group">
      {/* Top Badge Row */}
      <div className="flex items-center justify-between gap-2 mb-2">
        {Array.isArray(prizes) && prizes.length > 1 ? (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-purple-900/40 text-purple-200 border border-purple-700/40">
            {prizes.length} Prizes
          </span>
        ) : (
          <span />
        )}
        <span
          className={`text-[10px] font-semibold px-2.5 py-1 rounded-md border ${currentBadgeStyle}`}
        >
          {badgeLabel}
        </span>
      </div>

      {/* First Prize Image */}
      <div className="relative w-full h-36 rounded-xl bg-purple-950/20 flex items-center justify-center p-2 mb-3 overflow-hidden border border-white/5">
        {firstPrize?.image ? (
          <img
            src={firstPrize.image}
            alt={firstPrize.name || title}
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <span className="text-xs text-slate-500">No prize image</span>
        )}
      </div>

      {/* Info Section */}
      <div className="flex flex-col grow">
        <h3 className="text-slate-100 font-bold text-sm mb-0.5 group-hover:text-purple-300 transition-colors">
          {title}
        </h3>
        <p className="text-slate-400 text-xs mb-3 line-clamp-1">
          {firstPrize?.description || description}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 mb-4 bg-slate-900/60 p-2 rounded-lg border border-white/5">
          <div className="flex items-center gap-1.5">
            <RxPeople className="w-4 h-4 text-purple-400 shrink-0" />
            <div className="truncate">
              <span className="block text-[10px] text-slate-400 leading-none">
                Current Participants
              </span>
              <span className="text-slate-100 font-medium text-[11px]">
                {participantCount ?? 0}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <GoClock className="w-4 h-4 text-purple-400 shrink-0" />
            <div className="truncate">
              <span className="block text-[10px] text-slate-400 leading-none">
                {effectiveStatus === 'UPCOMING' ? 'Starts At' : 'Ends At'}
              </span>
              <span className="text-slate-100 font-medium text-[11px]">
                {effectiveStatus === 'UPCOMING' && startAt
                  ? new Date(startAt).toLocaleDateString()
                  : endAt
                  ? new Date(endAt).toLocaleDateString()
                  : 'Soon'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onJoin}
          disabled={effectiveStatus === 'ENDED'}
          className={`w-full mt-auto py-2 px-3 rounded-xl text-white font-medium text-xs flex items-center justify-center gap-2 transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${currentButtonStyle}`}
        >
          <span>
            {effectiveStatus === 'ENDED'
              ? 'Ended'
              : effectiveStatus === 'UPCOMING'
              ? 'View Details'
              : 'Join Now'}
          </span>
          <FaArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

export default FeaturedGiveawayCard;