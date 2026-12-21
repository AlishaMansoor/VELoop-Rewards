import React, { useEffect, useState } from 'react'

function WinnerCarousel({ recentWinners = [], loadingWinners }) {

  const [displayWinnerIndex, setDisplayWinnerIndex] = useState(0);
  const currentWinner = recentWinners[displayWinnerIndex] || recentWinners[0];

  const [hovering, setHovering] = React.useState(false);
  console.log("logging recent winners in carousel: ", recentWinners);
  
  
 useEffect(() => {
  if (hovering || !recentWinners?.length) return;

  const intervalId = setInterval(() => {
    setDisplayWinnerIndex((prevIndex) => (prevIndex + 1) % recentWinners.length);
  }, 3000);

  return () => clearInterval(intervalId);
}, [hovering, recentWinners?.length]);

  return (
    <div className="w-full h-auto rounded-2xl p-4 bg-[#0b0a1a] flex  ">
      <div className="w-full bg-[#0b0a1a] relative h-auto flex flex-col items-center justify-center">
        <h1 className="bg-[#0b0a1a] text-lg absolute top-1 left-1 font-bold text-slate-100 mb-6">Recent Winners</h1>
        {loadingWinners ? (
          <p className="text-slate-100 bg-[#0b0a1a] mt-6 min-h-[200px] flex items-center justify-center">Loading winners...</p>
        ) : recentWinners.length > 0 ? (
          <div className="w-full h-auto mt-6 bg-[#0b0a1a] overflow-x-auto flex items-center justify-start px-4 py-2" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
            <div className="w-[50%] mx-auto h-full flex justify-end bg-[#0b0a1a] items-center">
              {currentWinner?.prizeId?.image && (
                <img src={currentWinner?.prizeId?.image} alt={currentWinner?.prizeId?.name} className="w-full h-56 md:h-72 rounded-xl bg-purple-950/20 object-contain" />
              )}
            </div>
            <div className="w-[50%] bg-[#0b0a1a] mx-auto h-full flex flex-col pl-3 justify-start items-start text-slate-100">
              <p className="font-bold text-xl mb-3 text-slate-100">Winner Snapshot</p>
              <p className="text-gray-400 text-sm mb-0.5">Winner: <span className="font-semibold text-sm text-slate-100">{currentWinner?.userId?.name}</span></p>
              <p className="text-gray-400 text-sm mb-0.5">Won: <span className="font-semibold text-sm text-slate-100">{currentWinner?.prizeId?.name}, {currentWinner?.prizeId?.description}</span></p>
              <p className="text-gray-400 text-sm mb-0.5">Participating in : <span className="font-semibold text-slate-100">{currentWinner?.giveawayId?.title}, {currentWinner?.giveawayId?.description}</span></p>
            </div>
            <div>  </div>
          </div>
        ) : (
          <p className="text-slate-100 bg-[#0b0a1a] min-h-[200px] flex items-center justify-center">No winners to display.</p>
        )}
      </div>
    </div>
  )
}

export default WinnerCarousel
