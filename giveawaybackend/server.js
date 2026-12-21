import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors'
import cookieParser from 'cookie-parser'
import connectDB from  './utils/dbconnection.js'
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
  'http://localhost:5173', // Vite default dev server
  'https://veloop.vercel.app' // Production frontend URL
];

const corsOptions = {
  origin: (origin, callback) => {
   if(!origin) return callback(null,true);
   if(allowedOrigins.indexOf(origin) !== -1){
    callback(null, true);
   } else {
    callback(new Error('Not Allowed by CORS'));
   }
  },
  credentials:true,
  methods:['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Requested-With']
}
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.use('/api/giveaway', giveawayrouter )
app.use('/api/auth', authrouter);
app.use('/api/participation', participationrouter);
app.use('/api/winner', winnerrouter);
app.use('/api/claim', claimrouter);
app.use('/api/admin', adminrouter);


// const winners = await GiveawayWinner.insertMany([
//   {
//     giveawayId: new mongoose.Types.ObjectId('6b1bf2f5a20c8f5874889fcf'),
//     prizeId: new mongoose.Types.ObjectId('6b1bf2f6a20c8f5874889fd0'),
//     userId: new mongoose.Types.ObjectId("6ab67e9b32f5d17fb83c9420"),
//     participationId: new mongoose.Types.ObjectId("6b1bf4cda20c8f5874889fd2"),
//     selectionMethod: "RANDOM_DRAW",
//     selectedAt: new Date("2026-12-09T10:00:00Z"),
//     status: "ANNOUNCED",
//     claimDeadline: new Date("2026-12-16T10:00:00Z")
//   },
//   {
//     giveawayId: new mongoose.Types.ObjectId('6b1bf2f5a20c8f5874889fcf'),
//     prizeId: new mongoose.Types.ObjectId('6b1bf2f6a20c8f5874889fd0'),
//     userId: new mongoose.Types.ObjectId("6b1d63606a4d1d323d4d3bf0"),
//     participationId: new mongoose.Types.ObjectId("6b1d6b1c6a4d1d323d4d3bf6"),
//     selectionMethod: "RANDOM_DRAW",
//     selectedAt: new Date("2026-12-10T10:00:00Z"),
//     status: "CLAIM_PENDING",
//     claimDeadline: new Date("2026-12-17T10:00:00Z")
//   },
//   {
//     giveawayId: new mongoose.Types.ObjectId('6b1bf2f5a20c8f5874889fcf'),
//     prizeId: new mongoose.Types.ObjectId('6b1bf2f6a20c8f5874889fd0'),
//     userId: new mongoose.Types.ObjectId("6b1d646f6a4d1d323d4d3bf2"),
//     participationId: new mongoose.Types.ObjectId("6b1d6af66a4d1d323d4d3bf4"),
//     selectionMethod: "RANDOM_DRAW",
//     selectedAt: new Date("2026-12-11T10:00:00Z"),
//     status: "CLAIM_COMPLETED",
//     claimDeadline: new Date("2026-12-18T10:00:00Z")
//   },
//   {
//     giveawayId: new mongoose.Types.ObjectId('6b1bf2f5a20c8f5874889fcf'),
//     prizeId: new mongoose.Types.ObjectId('6b1bf2f6a20c8f5874889fd0'),
//     userId: new mongoose.Types.ObjectId("6b1d63ff6a4d1d323d4d3bf1"),
//     participationId: new mongoose.Types.ObjectId("6b1d6b3b6a4d1d323d4d3bf8"),
//     selectionMethod: "RANDOM_DRAW",
//     selectedAt: new Date("2026-12-12T10:00:00Z"),
//     status: "CLAIM_PENDING",
//     claimDeadline: new Date("2026-12-19T10:00:00Z")
//   }
// ]);

// console.log("Injected winners in db: ", winners);


// const winnersSeed = [
//   {
//     giveawayId: new mongoose.Types.ObjectId('6b26c77bffdea17cf208d5cf'),
//     prizeId: new mongoose.Types.ObjectId('6b26c77bffdea17cf208d5d0'), // 1st Prize
//     participationId: new mongoose.Types.ObjectId('6b26c7e0ffdea17cf208d5da'),
//     userId: new mongoose.Types.ObjectId('6b1d646f6a4d1d323d4d3bf2'),
//     claimDeadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
 
//   },
//   {
//     giveawayId: new mongoose.Types.ObjectId('6b26c77bffdea17cf208d5cf'),
//     prizeId: new mongoose.Types.ObjectId('6b26c77bffdea17cf208d5d1'), // 2nd Prize
//     participationId: new mongoose.Types.ObjectId('6b26c790ffdea17cf208d5d4'),
//     userId: new mongoose.Types.ObjectId('6ab67e9b32f5d17fb83c9420'),
//     claimDeadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
   
//   },
//   {
//     giveawayId: new mongoose.Types.ObjectId('6b26c77bffdea17cf208d5cf'),
//     prizeId: new mongoose.Types.ObjectId('6b26c77bffdea17cf208d5d2'), // 3rd Prize
//     participationId: new mongoose.Types.ObjectId('6b26c7adffdea17cf208d5d6'),
//     userId: new mongoose.Types.ObjectId('6b1d63606a4d1d323d4d3bf0'),
//     claimDeadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
   
//   },
// ];

// async function seedWinners() {
 
//     const inserted = await GiveawayWinner.insertMany(winnersSeed);
//     console.log(`Inserted ${inserted.length} dummy winner(s) successfully!`);

// }

// seedWinners();

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});