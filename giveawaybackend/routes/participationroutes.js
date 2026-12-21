import express from 'express'
const participationrouter = express.Router();
import { isAuth } from '../middlewares/authmiddleware.js';
import {getMyStatus, joinGiveaway} from '../controllers/participationcontroller.js'


participationrouter.get('/:id/my-status', isAuth, getMyStatus);
participationrouter.post('/:id/join', isAuth, joinGiveaway);

export default participationrouter;