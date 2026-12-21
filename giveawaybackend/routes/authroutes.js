import express from 'express';
const authrouter = express.Router();

import { signup, login, logout, getMe} from '../controllers/authcontroller.js'
import { isAuth } from '../middlewares/authmiddleware.js';


authrouter.post('/signup',  signup);
authrouter.post('/login', login);
authrouter.post('/logout', logout);
authrouter.get('/me',isAuth, getMe);

export default authrouter;