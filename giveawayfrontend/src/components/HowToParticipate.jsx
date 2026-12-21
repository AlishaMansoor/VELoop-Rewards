import React from 'react';
import { IoRocketOutline } from 'react-icons/io5';
import { FaRegUser, FaTrophy, FaArrowRight } from 'react-icons/fa6';
import { BiTargetLock } from 'react-icons/bi';
import { CiGift } from 'react-icons/ci';

const steps = [
  {
    id: 1,
    title: '1. Sign Up / Login',
    description: 'Create your account or login to get started.',
    icon: FaRegUser,
    iconBg: 'bg-purple-600/30 text-purple-400 border-purple-500/30',
  },
  {
    id: 2,
    title: '2. Complete Tasks',
    description: 'Complete simple tasks and earn more entries.',
    icon: BiTargetLock,
    iconBg: 'bg-blue-600/30 text-blue-400 border-blue-500/30',
  },
  {
    id: 3,
    title: '3. Get Entries',
    description: 'Each task gives you entries for the giveaway.',
    icon: CiGift,
    iconBg: 'bg-emerald-600/30 text-emerald-400 border-emerald-500/30',
  },
  {
    id: 4,
    title: '4. Win Rewards',
    description: 'Winners are selected randomly after the giveaway ends.',
    icon: FaTrophy,
    iconBg: 'bg-amber-600/30 text-amber-400 border-amber-500/30',
  },
];

const HowToParticipate = ({ onViewRules }) => {
  return (
    <div className="w-full h-full bg-[#0b0a1a] border border-purple-900/50 rounded-2xl p-5 shadow-2xl flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <IoRocketOutline className="w-5 h-5 text-purple-400" />
            <h2 className="text-slate-100 text-lg font-bold">How to Participate?</h2>
          </div>
          <p className="text-slate-400 text-xs mt-0.5">
            Follow these simple steps to join and win.
          </p>
        </div>

        {/* Steps List */}
        <div className="space-y-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="flex items-start gap-3.5">
                {/* Step Icon Badge */}
                <div className={`p-2.5 rounded-full border shrink-0 ${step.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>

                {/* Step Content */}
                <div className="flex flex-col pt-0.5">
                  <h3 className="text-slate-100 text-xs font-semibold">
                    {step.title}
                  </h3>
                  <p className="text-slate-400 text-[11px] leading-tight mt-0.5">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rules Button */}
      <button
        onClick={onViewRules}
        className="w-full mt-2 mb-0 py-2.5 px-4 bg-purple-950/40 hover:bg-purple-900/40 border border-purple-800/40 hover:border-purple-600/50 rounded-xl text-purple-300 hover:text-white text-xs font-medium flex items-center justify-center gap-2 transition-all duration-200"
      >
        <span>View Rules & Guidelines</span>
        <FaArrowRight className="w-3 h-3" />
      </button>
    </div>
  );
};

export default HowToParticipate;