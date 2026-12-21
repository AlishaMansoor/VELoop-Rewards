
import Prize from '../models/prize.js'
import GiveawayWinner from '../models/giveawaywinner.js'
import PrizeClaim from '../models/prizeclaim.js'
import AuditLog from '../models/auditlog.js'

export const  getMyClaim = async (req, res)=> {
  try {
    const winner = await GiveawayWinner.findOne({ giveawayId: req.params.id, userId: req.user.id });
    if (!winner) {
      return res.status(200).json({ success: true, isWinner: false });
    }

    const claim = await PrizeClaim.findOne({ winnerId: winner._id });

    return res.status(200).json({
      success: true,
      isWinner: true,
      claim: claim
        ? {
            status: claim.status,
            claimType: claim.claimType,
            claimDeadline: claim.claimDeadline,
            submittedAt: claim.submittedAt,
          }
        : null,
    });
  } catch (err) {
    console.error('getMyClaim error:', err);
    return res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Unable to load claim status.' });
  }
}


export const submitClaim= async (req, res)=> {
  try {
    const { id: giveawayId } = req.params;
    const userId = req.user.id;

    // authenticatedUserId === winner.userId is enforced by this query itself —
    // a winnerId supplied in the body/params is never trusted for ownership.
    const winner = await GiveawayWinner.findOne({ giveawayId, userId });
    if (!winner) {
      return res.status(403).json({
        success: false,
        error: 'CLAIM_NOT_ALLOWED',
        message: 'You are not eligible to claim a prize for this giveaway.',
      });
    }

    const prize = await Prize.findById(winner.prizeId);
    if (!prize) {
      return res.status(404).json({ success: false, error: 'PRIZE_NOT_FOUND', message: 'Prize not found.' });
    }

    let existingClaim = await PrizeClaim.findOne({ winnerId: winner._id });

    if (existingClaim && existingClaim.status !== 'NOT_SUBMITTED') {
      return res.status(409).json({
        success: false,
        error: 'CLAIM_ALREADY_SUBMITTED',
        message: 'You have already submitted a claim for this prize.',
      });
    }

    if (existingClaim && new Date() > existingClaim.claimDeadline) {
      return res.status(410).json({
        success: false,
        error: 'CLAIM_EXPIRED',
        message: 'The claim window for this prize has expired.',
      });
    }

    const claimData = {
      winnerId: winner._id,
      giveawayId,
      prizeId: prize._id,
      userId,
      claimType: prize.prizeType === 'GIFT_CARD' ? 'GIFT_CARD' : 'PHYSICAL',
      status: 'SUBMITTED',
      submittedAt: new Date(),
      claimDeadline:
        existingClaim?.claimDeadline ||
        new Date(Date.now() + prize.claimWindowDays * 24 * 60 * 60 * 1000),
    };

    if (claimData.claimType === 'PHYSICAL') {
      const { fullName, phoneNumber, address, city, state, pinCode } = req.body;
      if (!fullName || !phoneNumber || !address || !city || !state || !pinCode) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'All shipping details are required to claim a physical prize.',
        });
      }
      claimData.physicalDetails = { fullName, phoneNumber, address, city, state, pinCode };
    } else {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'An email address is required to claim this gift card.',
        });
      }
      claimData.giftCardDetails = { email };
    }

    const claim = existingClaim
      ? await PrizeClaim.findByIdAndUpdate(existingClaim._id, claimData, { new: true })
      : await PrizeClaim.create(claimData);

    winner.status = 'CLAIM_PENDING';
    await winner.save();

    await AuditLog.create({
      userId,
      giveawayId,
      action: 'CLAIM_SUBMITTED',
      result: 'SUCCESS',
      metadata: { prizeId: prize._id, claimType: claimData.claimType },
    });

    return res.status(200).json({
      success: true,
      message: 'Your claim has been submitted successfully.',
      claim: { status: claim.status, claimType: claim.claimType, claimDeadline: claim.claimDeadline },
    });
  } catch (err) {
    console.error('submitClaim error:', err);
    return res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Unable to submit claim.' });
  }
}

