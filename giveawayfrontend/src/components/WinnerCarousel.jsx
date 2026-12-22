
import React, { useEffect, useState } from 'react';

function WinnerCarousel({ recentWinners = [], loadingWinners }) {

  const GROUP_SIZE = 3;

  const [displayWinnerIndex, setDisplayWinnerIndex] = useState(0);
  const [hovering, setHovering] = useState(false);

  const currentWinner = recentWinners[displayWinnerIndex];

  // Number of dots = number of groups
  const totalDots = Math.ceil(recentWinners.length / GROUP_SIZE);

  // Determine which group is currently displayed
  const activeDotIndex = Math.floor(displayWinnerIndex / GROUP_SIZE);

  // Reset index if the winners list changes
  useEffect(() => {
    setDisplayWinnerIndex(0);
  }, [recentWinners.length]);

  // Automatically rotate winners
  useEffect(() => {
    if (hovering || !recentWinners.length) return;

    const intervalId = setInterval(() => {
      setDisplayWinnerIndex((prevIndex) =>
        (prevIndex + 1) % recentWinners.length
      );
    }, 2000);

    return () => clearInterval(intervalId);
  }, [hovering, recentWinners.length]);

  // Jump to the first winner in the selected group
  const handleDotClick = (dotIndex) => {
    setDisplayWinnerIndex(dotIndex * GROUP_SIZE);
  };

  return (
    <div className="w-full h-auto rounded-2xl p-4 bg-[#0b0a1a] flex">
      <div className="w-full bg-[#0b0a1a] relative h-auto flex flex-col items-center justify-center">

        <h1 className="text-lg absolute top-1 left-1 font-bold text-slate-100">
          Recent Winners
        </h1>

        {loadingWinners ? (
          <p className="text-slate-100 mt-6 min-h-[200px] flex items-center justify-center">
            Loading winners...
          </p>
        ) : recentWinners.length > 0 ? (
          <>
            <div
              className="w-full h-auto mt-6 bg-[#0b0a1a] overflow-x-auto flex items-center justify-start px-4 py-2"
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
            >
              <div className="w-[50%] mx-auto h-full flex justify-end items-center">
                {currentWinner?.prizeId?.image && (
                  <img
                    src={currentWinner.prizeId.image}
                    alt={currentWinner.prizeId.name}
                    className="w-full h-56 md:h-72 rounded-xl bg-purple-950/20 object-contain"
                  />
                )}
              </div>

              <div className="w-[50%] mx-auto h-full flex flex-col pl-3 justify-start items-start text-slate-100">
                <p className="font-bold text-xl mb-3">
                  Winner Snapshot
                </p>

                <p className="text-gray-400 text-sm mb-0.5">
                  Winner: <span className="font-semibold text-slate-100">
                    {currentWinner?.userId?.name}
                  </span>
                </p>

                <p className="text-gray-400 text-sm mb-0.5">
                  Won: <span className="font-semibold text-slate-100">
                    {currentWinner?.prizeId?.name}, {currentWinner?.prizeId?.description}
                  </span>
                </p>

                <p className="text-gray-400 text-sm mb-0.5">
                  Participating in: <span className="font-semibold text-slate-100">
                    {currentWinner?.giveawayId?.title}, {currentWinner?.giveawayId?.description}
                  </span>
                </p>
              </div>
            </div>

            {/* Grouping dots */}
            <div className="flex items-center justify-center gap-3 mt-4">
              {Array.from({ length: totalDots }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleDotClick(index)}
                  aria-label={`Show winner group ${index + 1}`}
                  aria-current={activeDotIndex === index ? 'true' : undefined}
                  className={`rounded-full transition-all duration-300 ${
                    activeDotIndex === index
                      ? 'w-6 h-2.5 bg-purple-500'
                      : 'w-2.5 h-2.5 bg-gray-500 hover:bg-purple-400'
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          <p className="text-slate-100 min-h-[200px] flex items-center justify-center">
            No winners to display.
          </p>
        )}

      </div>
    </div>
  );
}

export default WinnerCarousel;
