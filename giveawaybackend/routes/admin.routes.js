import express from 'express';
const adminrouter = express.Router()
import upload from '../middlewares/upload.js'
import { createGiveaway, updateGiveawayRules } from '../controllers/admincontroller.js'
import { isAuth } from '../middlewares/authmiddleware.js'


adminrouter.post('/giveaway', isAuth, upload.any(5), createGiveaway);
adminrouter.put('/giveaway-rules', isAuth, updateGiveawayRules);

export default adminrouter;