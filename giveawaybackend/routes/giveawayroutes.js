import express from 'express';
const giveawayrouter = express.Router();
import { isAuth } from '../middlewares/authmiddleware.js'
import { getActiveGiveaways,getGiveawayStats, hasJoinedGiveaway, getGiveawayById, getGiveawayRules } from '../controllers/giveawaycontroller.js'



giveawayrouter.get('/active', getActiveGiveaways);
giveawayrouter.get('/stats', getGiveawayStats);
giveawayrouter.get('/rules', getGiveawayRules);
giveawayrouter.get('/:id',isAuth, getGiveawayById);
// giveawayrouter.get('/:id/hasjoined', isAuth, hasJoinedGiveaway);


export default giveawayrouter;