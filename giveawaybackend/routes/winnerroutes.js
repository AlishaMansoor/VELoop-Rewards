import express from 'express'
const winnerrouter = express.Router();
import { getWinnersForGiveaway, getWinnersForParticularGiveaway} from '../controllers/winnercontroller.js'

winnerrouter.get('/recent', getWinnersForGiveaway);
winnerrouter.get('/giveaway/:giveawayId', getWinnersForParticularGiveaway);

export default  winnerrouter;