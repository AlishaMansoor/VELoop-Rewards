import Giveaway from '../models/giveaway.js'
import GiveawayParticipation from '../models/giveawayparticipation.js'
import GiveawayWinner from '../models/giveawaywinner.js'
import GiveawayRules from '../models/giveawayrules.js';




export async function getGiveawayStats(req, res) {

  try {
    const [totalActiveGiveaways, totalParticipants, totalPrizesWon, nextEndingGiveaway] = await Promise.all([
      Giveaway.countDocuments({}),
      GiveawayParticipation.countDocuments({}), // simple: every join counted, even repeat users across giveaways
      GiveawayWinner.countDocuments({}),
      Giveaway.findOne({ status: 'ACTIVE' }).sort({ endAt: 1 }).select('endAt'),
    ]);

    // console.log('Giveaway stats fetched successfully:', {
    //   totalActiveGiveaways,
    //   totalParticipants,
    //   totalPrizesWon,
    //   nextEndingAt: nextEndingGiveaway?.endAt || null,
    // });
    return res.status(200).json({
      success: true,
      stats: {
        totalActiveGiveaways,
        totalParticipants,
        totalPrizesWon,
        nextEndingAt: nextEndingGiveaway?.endAt || null, // null if nothing is ACTIVE right now
      },
    });
  } catch (err) {
    console.error('getGiveawayStats error:', err);
    return res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Unable to load stats.' });
  }
}


const getEffectiveStatus = (giveaway, now = new Date()) => {
  if (giveaway.status === 'DRAFT' || giveaway.status === 'CANCELLED' || giveaway.status === 'ARCHIVED') {
    return giveaway.status;
  }
  if (now > giveaway.endAt) return 'ENDED';
  if (now >= giveaway.startAt) return 'ACTIVE';
  return 'UPCOMING';
};



export async function getActiveGiveaways(req, res) {
  try {
    const now = new Date();
    const baseFilter = {
      status: { $nin: ['CANCELLED', 'ARCHIVED'] },
    };

    const [activeRaw, upcomingRaw, endedRaw] = await Promise.all([
      Giveaway.find({
        ...baseFilter,
        startAt: { $lte: now },
        endAt: { $gte: now },
      })
        .populate('prizes')
        .sort({ endAt: 1 }) // Ending soonest first
        .limit(6),

      Giveaway.find({
        ...baseFilter,
        startAt: { $gt: now },
      })
        .populate('prizes')
        .sort({ startAt: 1 }) // Starting soonest first
        .limit(4),

      Giveaway.find({
        ...baseFilter,
        endAt: { $lt: now },
      })
        .populate('prizes')
        .sort({ endAt: -1 }) // Most recently ended first
        .limit(4),
    ]);

    const normalize = (list) =>
      list.map((doc) => {
        const obj = doc.toObject();
        return { ...obj, status: getEffectiveStatus(obj, now) };
      });

    const active = normalize(activeRaw);
    const upcoming = normalize(upcomingRaw);
    const ended = normalize(endedRaw);

    return res.status(200).json({
      success: true,
      counts: {
        active: active.length,
        upcoming: upcoming.length,
        ended: ended.length,
        total: active.length + upcoming.length + ended.length,
      },
      // Bucketed payload for split sections later
      buckets: { active, upcoming, ended },
      // Backward-compatible flat array for current FeaturedGiveaways.jsx
      count: active.length + upcoming.length + ended.length,
      giveaways: [...active, ...upcoming, ...ended],
    });
  } catch (err) {
    console.error('getActiveGiveaways error:', err);
    return res.status(500).json({
      success: false,
      error: 'SERVER_ERROR',
      message: 'Unable to fetch giveaways.',
    });
  }
}








export async function getGiveawayById(req, res) {
  try {
    const { id } = req.params;
    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };

    const giveaway = await Giveaway.findOne(query).populate('prizes');
    if (!giveaway) {
      return res.status(404).json({
        success: false,
        error: 'GIVEAWAY_NOT_FOUND',
        message: 'Giveaway not found.',
      });
    }

    const effectiveStatus = getEffectiveStatus(giveaway);
    const giveawayObj = giveaway.toObject();
    giveawayObj.status = effectiveStatus;

    // Fetch all winners (only populate public fields — no email!)
    const winnersDocs = await GiveawayWinner.find({ giveawayId: giveaway._id })
      .populate('userId', 'name')
      .populate('prizeId', 'name image description prizeno claimWindowDays');

    function maskUsername(rawName) {
      if (!rawName || typeof rawName !== 'string') return 'Winner****';
      const trimmed = rawName.trim();
      const visible = trimmed.slice(0, 5);
      return `${visible}****`;
    }



    giveawayObj.winners = winnersDocs.map((w) => ({
      _id: w._id,
      user: {
        _id: w.userId?._id,
        name: maskUsername(w.userId?.name) || 'Winner****',
      },
      prize: {
        _id: w.prizeId?._id,
        name: w.prizeId?.name || 'Prize',
        image: w.prizeId?.image || null,
        description: w.prizeId?.description || '',
        prizeno: w.prizeId?.prizeno || '',
        claimWindowDays: w.prizeId?.claimWindowDays ?? 7,
      },
    }));

    // Check if the logged-in user won (single object or null)
    giveawayObj.myWin = null;
    if (req.user?.id) {
      const myWinDoc = await GiveawayWinner.findOne({
        giveawayId: giveaway._id,
        userId: req.user.id,
      }).populate('prizeId', 'name image description prizeno claimWindowDays');

      if (myWinDoc) {
        giveawayObj.myWin = {
          _id: myWinDoc._id,
          claimStatus: myWinDoc.claimStatus || 'UNCLAIMED',
          prize: {
            _id: myWinDoc.prizeId?._id,
            name: myWinDoc.prizeId?.name || 'Prize',
            image: myWinDoc.prizeId?.image || null,
            description: myWinDoc.prizeId?.description || '',
            prizeno: myWinDoc.prizeId?.prizeno || '',
            claimWindowDays: myWinDoc.prizeId?.claimWindowDays ?? 7,
          },
        };
      }
    }

    // Check participation status
    let participation = null;
    if (req.user?.id) {
      participation = await GiveawayParticipation.findOne({
        userId: req.user.id,
        giveawayId: giveaway._id,
      }).select('status');
    }

    giveawayObj.myParticipation = {
      hasJoined: participation?.status === 'ACTIVE',
      status: participation?.status || 'NOT_JOINED',
    };

    return res.status(200).json({ success: true, giveaway: giveawayObj });
  } catch (err) {
    console.error('getGiveawayById error:', err);
    return res.status(500).json({
      success: false,
      error: 'SERVER_ERROR',
      message: 'Unable to load giveaway.',
    });
  }
}





export async function getGiveawayRules(req, res) {
  try {
    const rulesDoc = await GiveawayRules.findOne();

    return res.status(200).json({
      success: true,
      giveawayRules: {
        rules: rulesDoc?.rules || [],
        eligibility: rulesDoc?.eligibility || '',
      },
    });
  } catch (err) {
    console.error('getGiveawayRules error:', err);
    return res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Unable to load rules.' });
  }
}





export async function hasJoinedGiveaway(req, res) {
  // console.log(" -- Entered hasJoinedGiveaway controller with params:", req.params, "and user:", req.user);
  try {
    const { id } = req.params;
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'UNAUTHORIZED', message: 'User not authenticated.' });
    }
    const giveaway = await Giveaway.findById(id);
    if (!giveaway) {
      return res.status(404).json({ success: false, error: 'GIVEAWAY_NOT_FOUND', message: 'Giveaway not found.' });
    }
    const hasJoined = Boolean(await GiveawayParticipation.exists({
      userId: req.user.id,
      giveawayId: giveaway._id,
    }));
    return res.status(200).json({ success: true, hasJoined });
  } catch (err) {
    console.error('hasJoinedGiveaway error:', err);
    return res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Unable to check giveaway participation.' });
  }
}