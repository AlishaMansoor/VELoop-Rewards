import React,{ useState, useEffect } from 'react';
import axios from 'axios';
import { AuthDataContext } from '../context/AuthContext.jsx';

function formatCount(num) {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}k+`;
  }
  return `${num}`;
}

function getTimeLeft(endAt) {
  if (!endAt) return 'No active giveaway';

  const diff = new Date(endAt).getTime() - Date.now();
  if (diff <= 0) return 'Ending soon';

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);

  return `${days}d : ${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m`;
}

/**
 * useGiveawayStats
 * Fetches GET /api/giveaways/stats once, then re-derives the "Ends in"
 * countdown client-side every minute from the raw nextEndingAt timestamp
 * (no need to re-hit the backend just to tick the clock).
 */
export function useGiveawayStats() {
  const { serverUrl } = React.useContext(AuthDataContext);
  const [stats, setStats] = useState(null);
  const [timeLeft, setTimeLeft] = useState('...');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let timerId;

    async function fetchStats() {
      try {
        const { data } = await axios.get(`${serverUrl}/api/giveaway/stats`, { withCredentials: true });
        if (data.success) {
          setStats(data.stats);
          setTimeLeft(getTimeLeft(data.stats.nextEndingAt));

          timerId = setInterval(() => {
            setTimeLeft(getTimeLeft(data.stats.nextEndingAt));
          }, 60000); // minute-level display — no need to tick every second
        }
        console.log('Giveaway stats:', data.stats);
      } catch (err) {
        setError('Unable to load giveaway stats.');
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
    return () => clearInterval(timerId);
  }, []);

  return {
    loading,
    error,
    totalGiveaways: stats ? `${stats.totalActiveGiveaways} Active` : '...',
    totalParticipants: stats ? `${formatCount(stats.totalParticipants)} Users` : '...',
    prizeWon: stats ? `${formatCount(stats.totalPrizesWon)} rewards` : '...',
    endsIn: stats ? timeLeft : '...',
  };
}