import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Signup from '../pages/Signup.jsx'
import Login from '../pages/Login.jsx'
import { AuthDataContext } from '../context/AuthContext.jsx'
import { UserDataContext } from '../context/UserContext.jsx'
import FeaturedGiveawayCard from './FeaturedGiveawayCard.jsx';

import { GoStar } from 'react-icons/go';
import { FaPlus } from "react-icons/fa6";

const FeaturedGiveaways = ({ addGiveawayModal, setAddGiveawayModal }) => {

  const { UserData, setUserData } = React.useContext(UserDataContext);
  const { serverUrl } = React.useContext(AuthDataContext);

  const [giveaways, setGiveaways] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const scrollContainerRef = React.useRef(null);
  const navigate = useNavigate();


  React.useEffect(() => {
    async function fetchActiveGiveaways() {
      try {
        setLoading(true);
        const response = await axios.get(`${serverUrl}/api/giveaway/active`, { withCredentials: true });
        console.log("Fetched active giveaways:", response.data);
        if (response.data.success) {
          setGiveaways(response.data.giveaways);
        }
      } catch (err) {
        console.error('Error fetching active giveaways:', err.response?.data?.message || err.message);
        setError('Could not load active giveaways at this time.');
      } finally {
        setLoading(false);
      }
    }

    fetchActiveGiveaways();
  }, [serverUrl]);



  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollLeft = scrollContainerRef.current.scrollLeft;
      const clientWidth = scrollContainerRef.current.clientWidth;
      const scrollAmount = clientWidth * 0.75;
      scrollContainerRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  }
  return (

    <div className="w-full h-full bg-[#0b0a1a] border border-purple-900/50 rounded-2xl p-4 md:p-6 shadow-2xl">

      {/* Section Header */}
      <div className=" w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <GoStar className="w-5 h-5 text-amber-400 fill-amber-400" />
            <h2 className="text-purple-100 text-lg md:text-xl font-bold">Featured Giveaways</h2>
          </div>
          <p className="text-slate-400 text-xs mt-0.5">
            Participate in our handpicked giveaways and win exciting rewards.
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* View All Button */}
          {UserData?.role === 'ADMIN' && (
            <button
              onClick={() => setAddGiveawayModal(true)}
              className="flex items-center gap-2 text-xs font-semibold text-purple-300 hover:text-white bg-purple-900/30 hover:bg-purple-800/40 border border-purple-800/50 px-3.5 py-2 rounded-xl transition-all"
            >
              <span>Add New Giveaway</span>
              <FaPlus className="w-3 h-3" />
            </button>
          )
          }
        </div>
      </div>
      {loading && (
        <p className="text-slate-100 flex justify-center items-center text-sm">Loading active giveaways...</p>
      )}
      {giveaways.length === 0 && (
        <p className="text-slate-100 text-sm flex justify-center items-center">No active giveaways available at the moment. Please check back later!</p>
      )}

      {/* Carousel Container */}
      {giveaways.length > 0 && (
      <div
        ref={scrollContainerRef}
        className="flex gap-4 justify-start overflow-x-auto scroll-smooth scrollbar-none snap-x snap-mandatory py-1 flex-nowrap"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {giveaways.map((item, index) => (
          <div
            key={item.id || item._id}
            className="snap-start shrink-0 h-full basis-[72%] xs:basis-[68%] sm:basis-[45%] md:basis-[31%] lg:basis-[23%] "
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/giveaway/${item._id || item.id}`);
            }}
          >
            <FeaturedGiveawayCard {...item} index={index} />
          </div>
        ))}

      </div>
      )}
    </div>

  );
};

export default FeaturedGiveaways;