import Giveaway from '../models/giveaway.js' 
import GiveawayWinner from '../models/giveawaywinner.js'

function maskUserIdentifier(user) {
  if (!user || !user.name) return 'Anonymous';
  const name = user.name;
  if (name.length <= 3) return `${name[0]}***`;
  return `${name.slice(0, 2)}***${name.slice(-1)}`;
}






export const getWinnersForGiveaway = async (req, res)=> {
  try {
    const winners = await GiveawayWinner.find({}).sort({selectedAt: -1}).limit(12).populate('prizeId', 'name image').populate('userId', 'name').populate('giveawayId', 'title description');
    // console.log('Fetched populated winners for featuring in giveaway.jsx:', winners);
    
    return res.status(200).json({ success: true, winners });
  } catch (err) {
    console.error('getWinnersForGiveaway error:', err);
    return res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Unable to load winners.' });
  }
}





export const getWinnersForParticularGiveaway = async (req, res)=> {
  try {
    const giveaway = await Giveaway.findById(req.params.giveawayId);
    if (!giveaway) {
      return res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Giveaway not found.' });
    }
    const winners = await GiveawayWinner.find({ giveawayId: giveaway._id })
      .populate('prizeId', 'name image')
      .populate('userId', 'name') 
      .sort({ selectedAt: -1 });

    console.log('Fetched populated winners for the specified giveaway:', winners);
    return res.status(200).json({ success: true, winners  });
  } catch (err) {
    console.error('getWinnersForParticularGiveaway error:', err);
    return res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Unable to load winners for the specified giveaway.' });
  }
}
