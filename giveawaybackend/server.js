import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors'
import cookieParser from 'cookie-parser'
import connectDB from './utils/dbconnection.js'
import mongoose from 'mongoose';
import GiveawayWinner from './models/giveawaywinner.js'
import giveawayrouter from './routes/giveawayroutes.js'
import authrouter from './routes/authroutes.js'
import participationrouter from './routes/participationroutes.js'
import winnerrouter from './routes/winnerroutes.js'
import claimrouter from './routes/claimroutes.js'
import adminrouter from './routes/admin.routes.js'
import Giveaway from './models/giveaway.js'
dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 5000;

// Connect Database
connectDB();


const allowedOrigins = [
  'http://localhost:5173',
  'https://veloop-rewards-alisha19.vercel.app',
  'https://veloop-rewards-git-main-alisha19.vercel.app',
  'https://veloop-rewards-18bydcje0-alisha19.vercel.app'
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not Allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Requested-With']
}
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
  res.status(200).send('VEloop Rewards API is running');
});

app.use('/api/giveaway', giveawayrouter)
app.use('/api/auth', authrouter);
app.use('/api/participation', participationrouter);
app.use('/api/winner', winnerrouter);
app.use('/api/claim', claimrouter);
app.use('/api/admin', adminrouter);



app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});