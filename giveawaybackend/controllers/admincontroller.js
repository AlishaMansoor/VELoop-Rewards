import mongoose from 'mongoose';
import Giveaway from '../models/giveaway.js';
import GiveawayRules from '../models/giveawayrules.js';
import Prize from '../models/prize.js';
import cloudinary from '../utils/cloudinaryconfig.js';

const PRIZE_TYPES = ['PHYSICAL', 'GIFT_CARD', 'DIGITAL'];
const CURRENCIES = ['VE', 'SVE', 'TOKEN'];
const PRIZE_RANKS = ['1st', '2nd', '3rd'];

function slugify(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function generateUniqueSlug(title) {
  const base = slugify(title);
  let slug = base;
  let counter = 1;

  while (await Giveaway.findOne({ slug })) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}



export async function createGiveaway(req, res) {

  let giveawayInput;
  let prizesInput;

  try {
    giveawayInput =
      typeof req.body.giveaway === 'string' ? JSON.parse(req.body.giveaway) : req.body.giveaway;
    prizesInput =
      typeof req.body.prizes === 'string' ? JSON.parse(req.body.prizes) : req.body.prizes;
  } catch {
    return res.status(400).json({
      success: false,
      error: 'INVALID_JSON',
      message: 'Invalid giveaway or prizes payload format.',
    });
  }

  if (!giveawayInput || typeof giveawayInput !== 'object') {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: 'Giveaway details are required.',
    });
  }

  const { name, description, startAt, endAt, currency, fee } = giveawayInput;

  if (!name?.trim() || !startAt || !endAt) {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: 'Title, start date, and end date are required.',
    });
  }

  const start = new Date(startAt);
  const end = new Date(endAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: 'Invalid start or end date.',
    });
  }
  if (end <= start) {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: 'End date must be after the start date.',
    });
  }

  if (!CURRENCIES.includes(currency)) {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: 'Invalid entry currency.',
    });
  }

  const numericFee = Number(fee);
  if (fee === '' || fee === undefined || Number.isNaN(numericFee) || numericFee < 0) {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: 'Entry fee must be a valid, non-negative number.',
    });
  }

  if (!Array.isArray(prizesInput) || prizesInput.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'VALIDATION_ERROR',
      message: 'At least one prize is required.',
    });
  }

  // Index uploaded files by their explicit `prize_<clientId>` fieldname
  const files = Array.isArray(req.files) ? req.files : [];
  const filesByField = new Map(files.map((file) => [file.fieldname, file]));
  const uploadedPublicIds = files.map((file) => file.filename).filter(Boolean);

  const expectedFieldNames = new Set();
  const pairedPrizes = [];

  for (let i = 0; i < prizesInput.length; i++) {
    const p = prizesInput[i];
    if (!p?.clientId || typeof p.clientId !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: `Prize #${i + 1} is missing an explicit clientId.`,
      });
    }
    if (!p.name?.trim()) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: `Prize #${i + 1} name is required.`,
      });
    }
    if (!PRIZE_TYPES.includes(p.prizeType)) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: `Prize #${i + 1} has an invalid prize type.`,
      });
    }
    if (p.prizeno && !PRIZE_RANKS.includes(p.prizeno)) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: `Prize #${i + 1} has an invalid prize rank.`,
      });
    }

    const fieldName = `prize_${p.clientId}`;
    expectedFieldNames.add(fieldName);
    const file = filesByField.get(fieldName);

    if (!file) {
      await cleanupCloudinaryFiles(uploadedPublicIds);
      return res.status(400).json({
        success: false,
        error: 'IMAGE_REQUIRED',
        message: `Missing image file for prize "${p.name}".`,
      });
    }

    const claimDays = Number(p.claimwindow);
    pairedPrizes.push({
      clientId: p.clientId,
      prizeno: p.prizeno || `${i + 1}`,
      name: p.name.trim(),
      description: p.description?.trim() || '',
      prizeType: p.prizeType,
      claimWindowDays: Number.isFinite(claimDays) && claimDays >= 1 ? claimDays : 7,
      image: file.path,
      imagePublicId: file.filename,
      entryCurrency: currency,
      entryFee: numericFee,
    });
  }

  // Reject unexpected/orphaned file fields so stray uploads don't stay on Cloudinary
  const unexpectedFiles = files.filter((f) => !expectedFieldNames.has(f.fieldname));
  if (unexpectedFiles.length > 0) {
    await cleanupCloudinaryFiles(uploadedPublicIds);
    return res.status(400).json({
      success: false,
      error: 'UNEXPECTED_FILE_FIELD',
      message: 'One or more uploaded files do not match any prize.',
    });
  }

  let giveawayDoc;
  let prizeDocs = [];

  try {
    const slug = await generateUniqueSlug(name);
    const now = new Date();
    const status = now >= start && now <= end ? 'ACTIVE' : 'UPCOMING';

    giveawayDoc = await Giveaway.create({
      title: name.trim(),
      slug,
      description: description?.trim() || '',
      status,
      startAt: start,
      endAt: end,
      entryCurrency: currency,
      entryFee: numericFee,
      createdBy: req.user.id,
    });

    prizeDocs = await Prize.insertMany(
      pairedPrizes.map(({ clientId, ...prizeFields }) => ({
        ...prizeFields,
        giveawayId: giveawayDoc._id,
      }))
    );

    giveawayDoc.prizes = prizeDocs.map((doc) => doc._id);
    await giveawayDoc.save();
     
    console.log('--- GIVEAWAY CREATED SUCCESSFULLY ---');

    return res.status(201).json({
      success: true,
      message: 'Giveaway created successfully.',
      giveaway: {
        id: giveawayDoc._id,
        title: giveawayDoc.title,
        slug: giveawayDoc.slug,
        description: giveawayDoc.description,
        status: giveawayDoc.status,
        startAt: giveawayDoc.startAt,
        endAt: giveawayDoc.endAt,
        prizes: prizeDocs,
      },
    });
   
  } catch (err) {
    console.error('--- CREATE GIVEAWAY ERROR ---', err.name, err.message);
    if (err.errors) {
      Object.keys(err.errors).forEach((key) => {
        console.error(`Field -> ${key}:`, err.errors[key].message);
      });
    }
    if (prizeDocs.length > 0) {
      await Prize.deleteMany({ _id: { $in: prizeDocs.map((p) => p._id) } }).catch((cleanupErr) =>
        console.error('Prize rollback failed:', cleanupErr)
      );
    }
    if (giveawayDoc?._id) {
      await Giveaway.findByIdAndDelete(giveawayDoc._id).catch((cleanupErr) =>
        console.error('Giveaway rollback failed:', cleanupErr)
      );
    }
    await cleanupCloudinaryFiles(uploadedPublicIds);

    if (err && err.code === 11000) {
      return res.status(409).json({
        success: false,
        error: 'DUPLICATE_GIVEAWAY',
        message: 'A giveaway with a very similar title already exists.',
      });
    }

    if (err?.name === 'ValidationError' || err?.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: err.message || 'Invalid giveaway or prize data.',
      });
    }

    return res.status(500).json({
      success: false,
      error: 'SERVER_ERROR',
      message: err.message || 'Unable to create giveaway.',
    });
  }
}

async function cleanupCloudinaryFiles(publicIds) {
  if (!publicIds?.length) return;
  await Promise.allSettled(
    publicIds.map((id) =>
      cloudinary.uploader.destroy(id).catch((cleanupErr) =>
        console.error('Cloudinary cleanup failed:', id, cleanupErr)
      )
    )
  );
}




export async function updateGiveawayRules(req, res) {
  try {
    console.log("updateGiveawayRules called with body:", req.body);
    const { rules, eligibility } = req.body;

    if (!Array.isArray(rules)) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Rules must be an array of strings.',
      });
    }

    // Strip blanks/whitespace-only entries so an empty "Add another rule"
    // field the admin left blank doesn't get saved as a rule.
    const cleanedRules = rules.map((r) => String(r).trim()).filter(Boolean);

    const updated = await GiveawayRules.findOneAndUpdate(
      {},
      {
        rules: cleanedRules,
        eligibility: eligibility ? String(eligibility).trim() : '',
        updatedBy: req.user.id,
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    console.log("Updated giveaway rules:", updated);
    return res.status(200).json({
      success: true,
      message: 'Rules updated successfully.',
      giveawayRules: {
        rules: updated.rules,
        eligibility: updated.eligibility,
        updatedAt: updated.updatedAt,
      },
    });
  } catch (err) {
    console.error('updateGiveawayRules error:', err);
    return res.status(500).json({ success: false, error: 'SERVER_ERROR', message: 'Unable to update rules.' });
  }
}
