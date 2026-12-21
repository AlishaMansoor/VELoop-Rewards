import crypto from 'crypto';
import Giveaway from '../models/giveaway.js';
import User from '../models/user.js';
import GiveawayParticipation from '../models/giveawayparticipation.js';
import GiveawayEntryTransaction from '../models/giveawayentrytransaction.js';

export async function getMyStatus(req, res) {
  try {
    const participation = await GiveawayParticipation.findOne({
      userId: req.user.id,
      giveawayId: req.params.id,
    });

    if (!participation) {
      return res.status(200).json({ success: true, joined: false });
    }

    return res.status(200).json({
      success: true,
      joined: true,
      status: participation.status,
      joinedAt: participation.joinedAt,
    });
  } catch (err) {
    console.error('getMyStatus error:', err);
    return res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Unable to load your status.' });
  }
}

export async function joinGiveaway(req, res) {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      error: 'LOGIN_REQUIRED',
      message: 'Please log in to continue.',
    });
  }

  const { id: giveawayId } = req.params;
  const userId = req.user.id;
  const idempotencyKey = req.headers['idempotency-key'] || crypto.randomUUID();

  // Idempotency check — same key, same result, even on accidental resubmits.
  const existingTxn = await GiveawayEntryTransaction.findOne({ idempotencyKey });
  if (existingTxn) {
    return res.status(200).json({
      success: true,
      message: 'Already processed.',
      transactionRef: existingTxn.transactionRef,
    });
  }

  try {
    const giveaway = await Giveaway.findById(giveawayId).populate('prizes');
    if (!giveaway) {
      return res.status(404).json({
        success: false,
        error: 'GIVEAWAY_NOT_FOUND',
        message: 'This giveaway could not be found.',
      });
    }

    const now = new Date();
    if (giveaway.status !== 'ACTIVE' || now < giveaway.startAt || now > giveaway.endAt) {
      return res.status(409).json({
        success: false,
        error:
          giveaway.status === 'ENDED' || now > giveaway.endAt
            ? 'GIVEAWAY_ENDED'
            : 'GIVEAWAY_NOT_ACTIVE',
        message: 'This giveaway has ended. Check out the winners and get ready for the next one.',
      });
    }

    const prizes = Array.isArray(giveaway.prizes) ? giveaway.prizes : [];
    const primaryPrize =
      prizes.find((p) => p && p.isActive && p.prizeno === '1st') ||
      prizes.find((p) => p && p.isActive) ||
      prizes[0] ||
      null;

    if (!primaryPrize || primaryPrize.isActive === false) {
      return res.status(404).json({
        success: false,
        error: 'PRIZE_NOT_FOUND',
        message: 'This prize is no longer available.',
      });
    }

    // Friendly pre-check — the unique(userId, giveawayId) index on
    // GiveawayParticipation is the real race-condition-proof guard below.
    const alreadyJoined = await GiveawayParticipation.findOne({ userId, giveawayId });
    if (alreadyJoined) {
      return res.status(409).json({
        success: false,
        error: 'ALREADY_PARTICIPATING',
        message: "You're already participating. You can join again when a new giveaway begins.",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'USER_NOT_FOUND',
        message: 'User account not found.',
      });
    }

    // Prefer giveaway-level currency/fee; fall back to primary prize if omitted
    const currency = giveaway.entryCurrency || primaryPrize.entryCurrency;
    const fee = giveaway.entryFee ?? primaryPrize.entryFee ?? 0;
    const currentBalance = user.balances?.[currency] ?? 0;

    if (currentBalance < fee) {
      return res.status(402).json({
        success: false,
        error: `INSUFFICIENT_${currency}_BALANCE`,
        message: `Not enough ${currency}s. You need ${fee - currentBalance} more ${currency}s to join this giveaway.`,
      });
    }

    // --- Step 1: deduct balance + record the transaction ---
    const balanceBefore = currentBalance;
    const balanceAfter = currentBalance - fee;

    user.balances[currency] = balanceAfter;
    await user.save();

    const transactionRef = `TXN-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

    const transaction = await GiveawayEntryTransaction.create({
      userId,
      giveawayId,
      prizeId: primaryPrize._id,
      currency,
      amount: fee,
      type: 'ENTRY_FEE',
      status: 'SUCCESS',
      balanceBefore,
      balanceAfter,
      idempotencyKey,
      transactionRef,
    });

    // --- Step 2: create the participation record ---
    try {
      await GiveawayParticipation.create({
        userId,
        giveawayId,
        prizeId: primaryPrize._id,
        entryCurrency: currency,
        entryAmount: fee,
        deviceHash: req.body?.deviceHash || null,
        status: 'ACTIVE',
        transactionId: transaction._id,
      });

      await Giveaway.updateOne({ _id: giveawayId }, { $inc: { participantCount: 1 } });

      // console.log(`--- User successfully joined giveaway ${giveawayId} ---`);
      return res.status(201).json({
        success: true,
        message: "You're in! Your entry has been successfully recorded.",
        transactionRef: transaction.transactionRef,
        balanceAfter,
        currency,
      });
    } catch (participationErr) {
      // Compensating rollback: refund the balance and mark the transaction
      // REVERSED rather than leaving the user's money silently deducted
      // with no participation to show for it.
      user.balances[currency] = balanceBefore;
      await user.save();
      transaction.status = 'REVERSED';
      await transaction.save();

      if (participationErr.code === 11000) {
        return res.status(409).json({
          success: false,
          error: 'ALREADY_PARTICIPATING',
          message: "You're already participating. You can join again when a new giveaway begins.",
        });
      }

      throw participationErr;
    }
  } catch (err) {
    console.error('joinGiveaway error:', err);
    return res.status(500).json({
      success: false,
      error: 'SERVER_ERROR',
      message: 'Something went wrong. Please try again.',
    });
  }
}