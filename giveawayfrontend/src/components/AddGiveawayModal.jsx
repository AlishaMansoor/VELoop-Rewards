import React, { useEffect, useState } from 'react';
import { IoClose } from 'react-icons/io5';
import { FaCloudUploadAlt } from 'react-icons/fa';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import axios from 'axios';

import { AuthDataContext } from '../context/AuthContext.jsx';

const PRIZE_TYPES = ['PHYSICAL', 'GIFT_CARD', 'DIGITAL'];
const CURRENCIES = ['VE', 'SVE', 'TOKEN'];
const PRIZE_RANKS = ['1st', '2nd', '3rd'];

const GiveawayObj = {
  name: '',
  description: '',
  startAt: '',
  endAt: '',
  currency: 'VE',
  fee: '',
};

const PrizeinitialObj = {
  name: '',
  description: '',
  prizeno: '1st',
  prizeType: 'PHYSICAL',
  claimwindow: 7,
};

const createClientId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `prize_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
};


const AddGiveawayModal = ({ isOpen, onClose, onCreated }) => {
  const { serverUrl } = React.useContext(AuthDataContext);

  const [giveaway, setGiveaway] = useState(GiveawayObj);
  const [prizes, setPrizes] = useState([]);
  const [currprize, setCurrprize] = useState(PrizeinitialObj);

  const [currPrizeFile, setCurrPrizeFile] = useState(null);
  const [currPrizePreview, setCurrPrizePreview] = useState(null);

  const [rules, setRules] = useState(['']);
  const [eligibility, setEligibility] = useState('');
  const [updateSharedRules, setUpdateSharedRules] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [prizeError, setPrizeError] = useState('');

  // Revoke any active object URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (currPrizePreview) URL.revokeObjectURL(currPrizePreview);
    };
  }, [currPrizePreview]);

  if (!isOpen) return null;

  const revokePrizesPreviews = (list) => {
    list.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
  };

  const handleGiveawayChange = (e) => {
    const { name, value } = e.target;
    setGiveaway((prev) => ({ ...prev, [name]: value }));
  };

  const handleCurrprizeChange = (e) => {
    const { name, value } = e.target;
    setCurrprize((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPrizeError('Please select a valid image file.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPrizeError('Prize image must be smaller than 5MB.');
      e.target.value = '';
      return;
    }

    if (currPrizePreview) URL.revokeObjectURL(currPrizePreview);
    const previewUrl = URL.createObjectURL(file);

    setPrizeError('');
    setCurrPrizeFile(file);
    setCurrPrizePreview(previewUrl);
  };

  const AddCurrprizeinPrizes = () => {
    if (!currprize.name.trim() || !currprize.description.trim() || !currprize.prizeno) {
      setPrizeError('Please fill in prize name, rank, and short subtitle.');
      return;
    }

    const claimDays = Number(currprize.claimwindow);
    if (!Number.isFinite(claimDays) || claimDays < 1) {
      setPrizeError('Claim window must be at least 1 day.');
      return;
    }

    if (!currPrizeFile || !currPrizePreview) {
      setPrizeError('A prize image is required before adding the prize.');
      return;
    }

    const duplicateRank = prizes.some((p) => p.prizeno === currprize.prizeno);
    if (duplicateRank) {
      setPrizeError(`A ${currprize.prizeno} prize is already added. Remove it first to replace.`);
      return;
    }

    const clientId = createClientId();
    const newPrizeEntry = {
      clientId,
      name: currprize.name.trim(),
      description: currprize.description.trim(),
      prizeno: currprize.prizeno,
      prizeType: currprize.prizeType,
      claimwindow: claimDays,
      file: currPrizeFile,
      previewUrl: currPrizePreview,
    };

    setPrizes((prev) => [...prev, newPrizeEntry]);
    setCurrprize(PrizeinitialObj);
    setCurrPrizeFile(null);
    setCurrPrizePreview(null);
    setPrizeError('');

    const fileInput = document.getElementById('prizeImage');
    if (fileInput) fileInput.value = '';
  };

  const handleRemovePrize = (clientId) => {
    setPrizes((prev) => {
      const target = prev.find((item) => item.clientId === clientId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.clientId !== clientId);
    });
  };

  const handleRuleChange = (index, value) => {
    setRules((prev) => prev.map((r, i) => (i === index ? value : r)));
  };

  const addRuleField = () => setRules((prev) => [...prev, '']);
  const removeRuleField = (index) => setRules((prev) => prev.filter((_, i) => i !== index));

  const resetAndClose = () => {
    revokePrizesPreviews(prizes);
    if (currPrizePreview) URL.revokeObjectURL(currPrizePreview);

    setGiveaway(GiveawayObj);
    setPrizes([]);
    setCurrprize(PrizeinitialObj);
    setCurrPrizeFile(null);
    setCurrPrizePreview(null);
    setRules(['']);
    setEligibility('');
    setUpdateSharedRules(false);
    setError('');
    setPrizeError('');
    onClose();
  };

  const validateBeforeSubmit = () => {
    if (!giveaway.name.trim() || !giveaway.startAt || !giveaway.endAt) {
      return 'Title, start date, and end date are required.';
    }
    const start = new Date(giveaway.startAt);
    const end = new Date(giveaway.endAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return 'Invalid start or end date.';
    }
    if (end <= start) {
      return 'End date must be after the start date.';
    }

    const numericFee = Number(giveaway.fee);
    if (giveaway.fee === '' || Number.isNaN(numericFee) || numericFee < 0) {
      return 'Entry fee must be a valid, non-negative number.';
    }

    if (prizes.length === 0) {
      return 'Add at least one prize using "Add Prize" before creating the giveaway.';
    }

    const missingFile = prizes.some((p) => !p.file || !p.clientId);
    if (missingFile) {
      return 'Every prize must have an explicit ID and an attached image file.';
    }

    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationMessage = validateBeforeSubmit();
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    try {
      setSubmitting(true);

      const formattedGiveaway = {
        name: giveaway.name.trim(),
        description: giveaway.description.trim(),
        startAt: new Date(giveaway.startAt).toISOString(),
        endAt: new Date(giveaway.endAt).toISOString(),
        currency: giveaway.currency,
        fee: Number(giveaway.fee),
      };

      // Strip binary File and UI previewUrl; keep explicit clientId for backend pairing
      const prizesMeta = prizes.map(({ file, previewUrl, ...meta }) => meta);

      const payload = new FormData();
      payload.append('giveaway', JSON.stringify(formattedGiveaway));
      payload.append('prizes', JSON.stringify(prizesMeta));
      
    
      // Attach each prize file under its explicit field name: prize_<clientId>
      prizes.forEach((prizeItem) => {
        payload.append(`prize_${prizeItem.clientId}`, prizeItem.file);
      });                 

      const res = await axios.post(`${serverUrl}/api/admin/giveaway`, payload, {
        withCredentials: true,
      });

      if (!res.data?.success) {
        setError(res.data?.error || res.data?.message || 'Failed to create giveaway.');
        return;
      }

      // Optional shared rules update (non-blocking if it fails after giveaway creation)
      const cleanedRules = rules.map((r) => r.trim()).filter(Boolean);
      if (updateSharedRules && (cleanedRules.length > 0 || eligibility.trim())) {
        try {
          await axios.put(
            `${serverUrl}/api/admin/giveaway-rules`,
            { rules: cleanedRules, eligibility: eligibility.trim() },
            { withCredentials: true }
          );
        } catch {
          setError('Giveaway created, but updating shared rules failed. Update rules separately.');
        }
      }

      onCreated?.(res.data.giveaway);
      resetAndClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Network error — please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-[#121124] border border-purple-900/50 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-500';
  const labelClass = 'block text-xs font-semibold text-purple-300 mb-1.5';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-3">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#0b0a1a] border border-purple-900/50 rounded-2xl shadow-2xl p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-purple-100 text-lg font-bold">Add New Giveaway</h2>
          <button
            type="button"
            onClick={resetAndClose}
            className="text-slate-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 text-xs text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* --- Giveaway fields --- */}
          <div className="border-t border-purple-900/30 pt-4">
            <h3 className="text-purple-200 text-xs font-bold uppercase tracking-wide mb-3">
              Giveaway
            </h3>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Title</label>
                <input
                  type="text"
                  name="name"
                  value={giveaway.name}
                  onChange={handleGiveawayChange}
                  placeholder="iPhone 15 Pro Giveaway"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Full Description</label>
                <textarea
                  name="description"
                  value={giveaway.description}
                  onChange={handleGiveawayChange}
                  placeholder="Shown on the giveaway details page — explain the prize, how it works, etc."
                  rows={2}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Start Date</label>
                  <input
                    type="datetime-local"
                    name="startAt"
                    value={giveaway.startAt}
                    onChange={handleGiveawayChange}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>End Date</label>
                  <input
                    type="datetime-local"
                    name="endAt"
                    value={giveaway.endAt}
                    onChange={handleGiveawayChange}
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Entry Currency</label>
                  <select
                    name="currency"
                    value={giveaway.currency}
                    onChange={handleGiveawayChange}
                    className={inputClass}
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Entry Fee</label>
                  <input
                    type="number"
                    name="fee"
                    value={giveaway.fee}
                    onChange={handleGiveawayChange}
                    placeholder="250"
                    min="0"
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* --- Prize builder & preview --- */}
          <div className="border-t border-purple-900/30 pt-4">
            <h3 className="text-purple-200 text-xs font-bold uppercase tracking-wide mb-3">
              Prizes ({prizes.length})
            </h3>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Prize Image</label>
                <label
                  htmlFor="prizeImage"
                  className="flex flex-col items-center justify-center gap-2 w-full h-32 border border-dashed border-purple-800/60 rounded-xl cursor-pointer hover:border-purple-500/60 transition-colors overflow-hidden"
                >
                  {currPrizePreview ? (
                    <img
                      src={currPrizePreview}
                      alt="Current prize preview"
                      className="h-full object-contain"
                    />
                  ) : (
                    <>
                      <FaCloudUploadAlt className="w-6 h-6 text-purple-400" />
                      <span className="text-[11px] text-slate-400">
                        Click to upload (max 5MB)
                      </span>
                    </>
                  )}
                </label>
                <input
                  id="prizeImage"
                  name="prizeImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              <div>
                <label className={labelClass}>Prize Name</label>
                <input
                  type="text"
                  name="name"
                  value={currprize.name}
                  onChange={handleCurrprizeChange}
                  placeholder="iPhone 15 Pro"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Prize Number</label>
                <select
                  name="prizeno"
                  value={currprize.prizeno}
                  onChange={handleCurrprizeChange}
                  className={inputClass}
                >
                  {PRIZE_RANKS.map((no) => (
                    <option key={no} value={no}>
                      {no}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Short Subtitle <span className="text-slate-500 font-normal">(shown on the card)</span>
                </label>
                <input
                  type="text"
                  name="description"
                  value={currprize.description}
                  onChange={handleCurrprizeChange}
                  placeholder="Latest iPhone 15 Pro 128GB"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Prize Type</label>
                <select
                  name="prizeType"
                  value={currprize.prizeType}
                  onChange={handleCurrprizeChange}
                  className={inputClass}
                >
                  {PRIZE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-500 mt-1">
                  PHYSICAL asks winners for a shipping address; GIFT_CARD only asks for email.
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Claim Window (days) <span className="text-slate-500 font-normal">(default 7)</span>
                </label>
                <input
                  type="number"
                  name="claimwindow"
                  value={currprize.claimwindow}
                  onChange={handleCurrprizeChange}
                  min="1"
                  className={inputClass}
                />
              </div>

              {prizeError && (
                <div className="text-xs text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
                  {prizeError}
                </div>
              )}

              <div>
                <button
                  type="button"
                  onClick={AddCurrprizeinPrizes}
                  className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold py-2 px-4 rounded-xl transition-colors"
                >
                  Add Prize
                </button>
              </div>
            </div>

            {/* Added prizes preview list */}
            {prizes.length > 0 && (
              <div className="mt-4 space-y-2.5">
                <p className="text-[11px] font-semibold text-purple-300 uppercase tracking-wide">
                  Added Prizes
                </p>
                {prizes.map((item) => (
                  <div
                    key={item.clientId}
                    className="flex items-center justify-between gap-3 bg-[#121124] border border-purple-900/50 rounded-xl p-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover border border-purple-900/40 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-900/60 text-purple-200 shrink-0">
                            {item.prizeno}
                          </span>
                          <p className="text-sm font-semibold text-slate-100 truncate">
                            {item.name}
                          </p>
                        </div>
                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          {item.description}
                        </p>
                        <p className="text-[10px] text-purple-300/80 mt-0.5">
                          {item.prizeType} • Claim within {item.claimwindow}d
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemovePrize(item.clientId)}
                      className="text-red-400 hover:text-red-300 p-1.5 shrink-0"
                      aria-label={`Remove ${item.name}`}
                    >
                      <FaTrash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* --- Shared Rules (optional, opt-in) --- */}
          <div className="border-t border-purple-900/30 pt-4">
            <label className="flex items-center gap-2 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={updateSharedRules}
                onChange={(e) => setUpdateSharedRules(e.target.checked)}
                className="w-4 h-4 accent-purple-600"
              />
              <span className="text-purple-200 text-xs font-bold uppercase tracking-wide">
                Also update platform-wide Rules & Terms
              </span>
            </label>
            <p className="text-[10px] text-amber-400/80 mb-3 leading-relaxed">
              These rules apply to every giveaway, not just this one. Leave this unchecked to keep the
              current rules unchanged.
            </p>

            {updateSharedRules && (
              <div className="space-y-3">
                <div>
                  <label className={labelClass}>Eligibility</label>
                  <textarea
                    value={eligibility}
                    onChange={(e) => setEligibility(e.target.value)}
                    placeholder="Who is eligible to participate..."
                    rows={2}
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <div>
                  <label className={labelClass}>Rules</label>
                  <div className="space-y-2">
                    {rules.map((rule, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={rule}
                          onChange={(e) => handleRuleChange(index, e.target.value)}
                          placeholder={`Rule ${index + 1}`}
                          className={inputClass}
                        />
                        {rules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeRuleField(index)}
                            className="text-red-400 hover:text-red-300 px-2"
                            aria-label="Remove rule"
                          >
                            <FaTrash className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={addRuleField}
                    className="flex items-center gap-1.5 text-xs text-purple-300 hover:text-white mt-2 transition-colors"
                  >
                    <FaPlus className="w-3 h-3" /> Add another rule
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="flex-1 py-2.5 rounded-xl border border-purple-900/50 text-slate-300 text-sm font-medium hover:bg-purple-950/40 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Creating...' : 'Create Giveaway'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddGiveawayModal;