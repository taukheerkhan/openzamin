import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ImagePlus,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { INDIA_STATES, ONLY_STATES, ONLY_UTS, STATE_MAP } from '../data/india';
import { SAMPLE_IMAGE_LIBRARY } from '../data/seedPlots';
import { useOpenZamin } from '../context/OpenZaminContext';
import type {
  AreaUnit,
  DocDeclaration,
  FacingDirection,
  PlotCategory,
  SellerRole,
} from '../types';
import {
  ALL_UNITS,
  UNIT_LABELS,
  containsPublicPhoneNumber,
  convertToSqFt,
  evaluatePriceOutlier,
  findProbableDuplicates,
  formatInrCompact,
} from '../utils/land';
import { containsPublicEmail, isValidImageFile, maskPhoneNumber, sanitizePlainText } from '../utils/security';

export const PostPlotPage: React.FC = () => {
  const { listings, addListing, navigate, currentUser } = useOpenZamin();

  const [stateName, setStateName] = useState('Karnataka');
  const [city, setCity] = useState('Bengaluru');
  const [customCity, setCustomCity] = useState('');
  const [locality, setLocality] = useState('');
  const [pincode, setPincode] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PlotCategory>('Residential');
  const [areaInput, setAreaInput] = useState('1200');
  const [areaUnit, setAreaUnit] = useState<AreaUnit>('sqft');
  const [dimensions, setDimensions] = useState('30 × 40 ft');
  const [priceInr, setPriceInr] = useState('');
  const [negotiable, setNegotiable] = useState(true);
  const [roadWidthFt, setRoadWidthFt] = useState('30');
  const [facing, setFacing] = useState<FacingDirection>('East');
  const [cornerPlot, setCornerPlot] = useState(false);
  const [boundaryWall, setBoundaryWall] = useState(false);
  const [waterAvailable, setWaterAvailable] = useState(true);
  const [electricityAvailable, setElectricityAvailable] = useState(true);
  const [gatedLayout, setGatedLayout] = useState(false);
  const [surveyPlotNo, setSurveyPlotNo] = useState('');
  const [sellerName, setSellerName] = useState(currentUser?.name ?? '');
  const [sellerPhone, setSellerPhone] = useState('');
  const [sellerRole, setSellerRole] = useState<SellerRole>('Direct Owner');
  const [description, setDescription] = useState('');
  const [selectedImage, setSelectedImage] = useState<string>(SAMPLE_IMAGE_LIBRARY[0].url);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);

  // Self-declared docs
  const [titleDeed, setTitleDeed] = useState<DocDeclaration>('Yes');
  const [ecStatus, setEcStatus] = useState<DocDeclaration>('Yes');
  const [conversion, setConversion] = useState<DocDeclaration>('Yes');
  const [localRecord, setLocalRecord] = useState<DocDeclaration>('Yes');
  const [layoutApproval, setLayoutApproval] = useState('');
  const [reraNumber, setReraNumber] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');

  const stateInfo = STATE_MAP[stateName] ?? INDIA_STATES[0];
  const citiesForState = stateInfo.cities;

  const areaSqFt = useMemo(() => {
    const num = Number(areaInput);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return Math.round(convertToSqFt(num, areaUnit));
  }, [areaInput, areaUnit]);

  const numericPrice = useMemo(() => {
    const n = Number(priceInr);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
  }, [priceInr]);

  const hasPhoneLeak =
    containsPublicPhoneNumber(title) || containsPublicPhoneNumber(description);
  const hasEmailLeak =
    containsPublicEmail(title) || containsPublicEmail(description);

  const duplicates = useMemo(() => {
    if (!city || (!surveyPlotNo.trim() && !locality.trim())) return [];
    return findProbableDuplicates(
      {
        state: stateName,
        city,
        locality,
        surveyPlotNo,
        areaSqFt,
        category,
      },
      listings,
    );
  }, [stateName, city, locality, surveyPlotNo, areaSqFt, category, listings]);

  const outlierPreview = useMemo(() => {
    if (numericPrice <= 0 || areaSqFt <= 0) return null;
    return evaluatePriceOutlier(
      {
        id: '__preview__',
        city,
        state: stateName,
        category,
        priceInr: numericPrice,
        areaSqFt,
      },
      listings,
    );
  }, [numericPrice, areaSqFt, city, stateName, category, listings]);

  const handleStateChange = (nextState: string) => {
    setStateName(nextState);
    const info = STATE_MAP[nextState];
    if (info && info.cities.length > 0) {
      setCity(info.cities[0].name);
      setCustomCity('');
    }
  };

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    const valid = isValidImageFile(file);
    if (!valid.ok) {
      setError(valid.error || 'Please upload a JPG, PNG, or WebP image under 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.76);
          setUploadedPreview(compressed);
          setSelectedImage(compressed);
          setError('');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || title.trim().length < 8) {
      setError('Add a clear headline (at least 8 characters).');
      return;
    }
    if (!locality.trim() || !pincode.trim()) {
      setError('Please provide locality and PIN code.');
      return;
    }
    if (!surveyPlotNo.trim()) {
      setError('Survey / Khasra / Plot reference is required to prevent duplicate listings.');
      return;
    }
    if (areaSqFt <= 0 || numericPrice <= 0) {
      setError('Enter valid positive values for plot area and asking price (in ₹).');
      return;
    }
    if (!sellerName.trim()) {
      setError('Please enter your display name or initials (e.g. Rajesh K.).');
      return;
    }
    if (hasPhoneLeak || hasEmailLeak) {
      setError('Remove phone numbers or emails from title/description to protect your privacy from scrapers.');
      return;
    }
    if (!accepted) {
      setError('Please accept the self-declaration and neutral intermediary terms before publishing.');
      return;
    }

    const cityInfo = citiesForState.find((c) => c.name === city) ?? citiesForState[0];
    const jitter = () => (Math.random() - 0.5) * 0.08;

    const created = addListing({
      ownerId: currentUser?.id,
      ownerContactMasked: sellerPhone.trim()
        ? maskPhoneNumber(sellerPhone)
        : currentUser?.phoneMasked ?? '+91 98••••2140',
      title: sanitizePlainText(title, 140),
      state: stateName,
      city: city === '__other__' ? sanitizePlainText(customCity, 60) || citiesForState[0].name : city,
      locality: sanitizePlainText(locality, 100),
      pincode: pincode.trim(),
      lat: cityInfo.lat + jitter(),
      lng: cityInfo.lng + jitter(),
      category,
      areaSqFt,
      dimensions: sanitizePlainText(dimensions, 60) || 'As per survey sketch',
      priceInr: numericPrice,
      negotiable,
      roadWidthFt: Math.max(8, Number(roadWidthFt) || 20),
      facing,
      cornerPlot,
      openSides: cornerPlot ? 2 : 1,
      boundaryWall,
      waterAvailable,
      electricityAvailable,
      gatedLayout,
      surveyPlotNo: sanitizePlainText(surveyPlotNo, 60),
      sellerName: sanitizePlainText(sellerName, 60),
      sellerRole,
      description:
        sanitizePlainText(description, 1400) ||
        'Direct plot listing on OpenZamin. Buyers are advised to independently verify original deeds and land records before any advance.',
      highlights: [
        `${facing} facing`,
        `${roadWidthFt} ft road`,
        ...(cornerPlot ? ['Corner plot'] : []),
        ...(boundaryWall ? ['Boundary wall'] : []),
        ...(sellerRole === 'Direct Owner' ? ['Direct owner'] : []),
      ].slice(0, 4),
      images: [uploadedPreview ?? selectedImage],
      docs: {
        titleDeedAvailable: titleDeed,
        encumbranceCert: ecStatus,
        landUseConverted: conversion,
        localRecordStatus: localRecord,
        layoutApproval: sanitizePlainText(layoutApproval, 120) || 'Self-declared individual parcel',
        reraNumber: sanitizePlainText(reraNumber, 60) || undefined,
      },
    });

    navigate('plot', created.id);
  };

  if (!currentUser) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <Lock className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
          Sign in to post a plot
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink-subtle)]">
          Your listings and buyer enquiries stay private inside your account.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('login')}
            className="h-10 cursor-pointer rounded-full bg-[var(--primary)] px-6 text-[13.5px] font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => navigate('plots')}
            className="h-10 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-[13.5px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            Explore Listings
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-7 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-[var(--ink)] sm:text-3xl">
          Post a listing — free, zero upsells
        </h1>
        <p className="mt-1.5 text-sm text-[var(--ink-subtle)]">
          No paid packages, no spam calls asking you to upgrade. Your phone number stays private.
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--band)] px-4 py-2.5 text-xs font-medium text-[var(--ink-muted)]">
        <Lock className="h-4 w-4 shrink-0 text-[var(--ink)]" />
        <span>
          Built-in guards check for duplicate survey references, accidental phone leaks, and unusual rates.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* Section 1: Location */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--ink)]">1. Location &amp; Survey Reference</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="post-state" className="text-xs font-semibold text-[var(--ink)]">
                State
              </label>
              <select
                id="post-state"
                value={stateName}
                onChange={(e) => handleStateChange(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              >
                <optgroup label="States">
                  {ONLY_STATES.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Union Territories">
                  {ONLY_UTS.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label htmlFor="post-city" className="text-xs font-semibold text-[var(--ink)]">
                City / District
              </label>
              <select
                id="post-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              >
                {citiesForState.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="__other__">Other city / town...</option>
              </select>
              {city === '__other__' && (
                <input
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="Enter your city or town"
                  className="mt-2 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              )}
            </div>
            <div>
              <label htmlFor="post-locality" className="text-xs font-semibold text-[var(--ink)]">
                Locality / Village / Sector *
              </label>
              <input
                id="post-locality"
                type="text"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g. Sarjapur Road, Handenahalli"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="post-pin" className="text-xs font-semibold text-[var(--ink)]">
                  PIN Code *
                </label>
                <input
                  id="post-pin"
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="562125"
                  className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label htmlFor="post-survey" className="text-xs font-semibold text-[var(--ink)]">
                  Survey / Plot No. *
                </label>
                <input
                  id="post-survey"
                  type="text"
                  value={surveyPlotNo}
                  onChange={(e) => setSurveyPlotNo(e.target.value)}
                  placeholder="Sy 84/2, Plot 19"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
            </div>
          </div>

          {duplicates.length > 0 && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--warn-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--warn-ink)]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <strong>Possible duplicate detected:</strong> Matches{' '}
                <em>“{duplicates[0].title}”</em> ({duplicates[0].surveyPlotNo} in {duplicates[0].city}).
                Duplicate reposts reduce trust — please confirm this is a distinct parcel before posting.
              </div>
            </div>
          )}
        </section>

        {/* Section 2: Plot Specs & Price */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--ink)]">2. Plot Size, Price &amp; Features</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="post-title" className="text-xs font-semibold text-[var(--ink)]">
                Listing Headline *
              </label>
              <input
                id="post-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. East-facing 30×40 corner plot near Outer Ring Road"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="post-cat" className="text-xs font-semibold text-[var(--ink)]">
                  Category
                </label>
                <select
                  id="post-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PlotCategory)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  <option value="Residential">Residential</option>
                  <option value="Farmland">Farmland</option>
                  <option value="Farmhouse">Farmhouse</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Industrial">Industrial</option>
                  <option value="Flat/Apartment">Flat/Apartment</option>
                  <option value="Projects">Projects</option>
                  <option value="Layouts">Layouts</option>
                  <option value="PG">PG</option>
                </select>
              </div>
              <div>
                <label htmlFor="post-area" className="text-xs font-semibold text-[var(--ink)]">
                  Area *
                </label>
                <div className="mt-1 flex gap-1.5">
                  <input
                    id="post-area"
                    type="number"
                    min={1}
                    value={areaInput}
                    onChange={(e) => setAreaInput(e.target.value)}
                    className="tabular h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                  />
                  <select
                    aria-label="Area unit"
                    value={areaUnit}
                    onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                    className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2 text-xs font-semibold text-[var(--ink)]"
                  >
                    {ALL_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {UNIT_LABELS[u]}
                      </option>
                    ))}
                  </select>
                </div>
                {areaSqFt > 0 && areaUnit !== 'sqft' && (
                  <p className="mt-1 text-[11px] text-[var(--ink-subtle)]">
                    ≈ {areaSqFt.toLocaleString('en-IN')} sq.ft
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="post-dims" className="text-xs font-semibold text-[var(--ink)]">
                  Dimensions
                </label>
                <input
                  id="post-dims"
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="30 × 40 ft"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="post-price" className="text-xs font-semibold text-[var(--ink)]">
                  Asking Price (₹) *
                </label>
                <input
                  id="post-price"
                  type="number"
                  min={10000}
                  value={priceInr}
                  onChange={(e) => setPriceInr(e.target.value)}
                  placeholder="e.g. 4500000"
                  className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
                {numericPrice > 0 && (
                  <p className="mt-1 text-[11px] font-semibold text-[var(--primary)]">
                    {formatInrCompact(numericPrice)}
                    {areaSqFt > 0 && ` · ₹${Math.round(numericPrice / areaSqFt).toLocaleString('en-IN')}/sq.ft`}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="post-road" className="text-xs font-semibold text-[var(--ink)]">
                  Road Width (ft)
                </label>
                <input
                  id="post-road"
                  type="number"
                  min={8}
                  value={roadWidthFt}
                  onChange={(e) => setRoadWidthFt(e.target.value)}
                  className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label htmlFor="post-facing" className="text-xs font-semibold text-[var(--ink)]">
                  Facing
                </label>
                <select
                  id="post-facing"
                  value={facing}
                  onChange={(e) => setFacing(e.target.value as FacingDirection)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  {['East', 'North', 'North-East', 'West', 'South', 'North-West', 'South-East', 'South-West'].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {outlierPreview && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs ${
                  outlierPreview.flag === 'none'
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'bg-[var(--warn-bg)] text-[var(--warn-ink)]'
                }`}
              >
                <strong>Live rate check:</strong> Your rate is ₹
                {Math.round(outlierPreview.plotRateSqFt).toLocaleString('en-IN')}/sq.ft vs ₹
                {Math.round(outlierPreview.medianRateSqFt).toLocaleString('en-IN')}/sq.ft (
                {outlierPreview.benchmarkLabel}). {outlierPreview.flag !== 'none' ? outlierPreview.message : 'Looks aligned with local listings.'}
              </div>
            )}

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs font-medium text-[var(--ink)]">
              {[
                { label: 'Price negotiable', val: negotiable, set: setNegotiable },
                { label: 'Corner plot', val: cornerPlot, set: setCornerPlot },
                { label: 'Boundary wall / fence', val: boundaryWall, set: setBoundaryWall },
                { label: 'Water nearby', val: waterAvailable, set: setWaterAvailable },
                { label: 'Electricity nearby', val: electricityAvailable, set: setElectricityAvailable },
                { label: 'Gated layout', val: gatedLayout, set: setGatedLayout },
              ].map((t) => (
                <label key={t.label} className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={t.val}
                    onChange={(e) => t.set(e.target.checked)}
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: Seller & Description */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--ink)]">3. Seller Details &amp; Description</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="post-seller-name" className="text-xs font-semibold text-[var(--ink)]">
                Display Name / Initials *
              </label>
              <input
                id="post-seller-name"
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="e.g. Suresh P."
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="post-seller-phone" className="text-xs font-semibold text-[var(--ink)]">
                Mobile (kept masked)
              </label>
              <input
                id="post-seller-phone"
                type="tel"
                value={sellerPhone}
                onChange={(e) => setSellerPhone(e.target.value)}
                placeholder="Optional — shared only on approval"
                className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="post-seller-role" className="text-xs font-semibold text-[var(--ink)]">
                Honest Seller Role
              </label>
              <select
                id="post-seller-role"
                value={sellerRole}
                onChange={(e) => setSellerRole(e.target.value as SellerRole)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              >
                <option>Direct Owner</option>
                <option>Layout Seller</option>
                <option>Authorized Rep</option>
                <option>Agent / Broker</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="post-desc" className="text-xs font-semibold text-[var(--ink)]">
              Honest Description (do NOT include phone numbers or emails)
            </label>
            <textarea
              id="post-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe landmarks, soil level, fencing, access road condition, and how buyers can inspect documents."
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)]"
            />
            {(hasPhoneLeak || hasEmailLeak) && (
              <p className="mt-1.5 text-xs font-semibold text-[var(--danger-ink)]">
                {hasPhoneLeak ? 'Phone number' : 'Email address'} detected! Please remove it so scrapers and spam callers can’t harvest your contact info.
              </p>
            )}
          </div>
        </section>

        {/* Section 4: Photo */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--ink)]">4. Plot Photo</h2>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
            Upload a real plot photo (auto-compressed in your browser) or pick a sample preview.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]">
              <ImagePlus className="h-4 w-4 text-[var(--primary)]" />
              <span>Upload your photo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />
            </label>
            {uploadedPreview && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                <CheckCircle2 className="h-4 w-4" /> Custom photo selected
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {SAMPLE_IMAGE_LIBRARY.map((item) => {
              const active = !uploadedPreview && selectedImage === item.url;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setUploadedPreview(null);
                    setSelectedImage(item.url);
                  }}
                  title={item.label}
                  className={`aspect-[4/3] cursor-pointer overflow-hidden rounded-lg border-2 transition-all ${
                    active ? 'border-[var(--primary)] scale-[1.03]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={item.url} alt={item.label} className="h-full w-full object-cover" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 5: Self-declared Records */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--ink)]">
              5. Self-Declared Land Records ({stateName})
            </h2>
            <span className="rounded-full bg-[var(--accent-earth-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-earth)]">
              Not verified by OpenZamin
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { label: 'Title / Mother deed copy ready?', val: titleDeed, set: setTitleDeed },
              { label: 'Encumbrance Certificate (EC)?', val: ecStatus, set: setEcStatus },
              { label: 'NA / Conversion order?', val: conversion, set: setConversion },
              { label: `${stateInfo.landRecordLabel}?`, val: localRecord, set: setLocalRecord },
            ].map((field) => (
              <div key={field.label}>
                <label className="text-xs font-semibold text-[var(--ink)]">{field.label}</label>
                <select
                  value={field.val}
                  onChange={(e) => field.set(e.target.value as DocDeclaration)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  <option>Yes</option>
                  <option>In Process</option>
                  <option>Not Sure</option>
                  <option>Not Applicable</option>
                </select>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="post-approval" className="text-xs font-semibold text-[var(--ink)]">
                Declared Approval / Layout Authority (optional)
              </label>
              <input
                id="post-approval"
                type="text"
                value={layoutApproval}
                onChange={(e) => setLayoutApproval(e.target.value)}
                placeholder="e.g. Individual / DTCP / BMRDA / HMDA / 90-A"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="post-rera" className="text-xs font-semibold text-[var(--ink)]">
                RERA Registration No. (optional, self-declared)
              </label>
              <input
                id="post-rera"
                type="text"
                value={reraNumber}
                onChange={(e) => setReraNumber(e.target.value)}
                placeholder="Leave blank if individual resale plot"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
          </div>
        </section>

        {/* Declaration & Submit */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] p-5">
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-earth)]" />
            <p>
              OpenZamin saves new posts in your browser (<code className="font-mono">localStorage</code>)
              on this static GitHub Pages deployment. Do not publish confidential Aadhaar, PAN, or full
              bank/deed scans.
            </p>
          </div>
          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[13px] font-medium text-[var(--ink)]">
            <input
              id="post-accept"
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
            />
            <span>
              I confirm this listing is genuine, my role is stated honestly, and I understand OpenZamin
              is only a passive listing board — all verification and transactions happen directly
              between buyer and seller.
            </span>
          </label>

          {error && (
            <p className="mt-3 rounded-xl bg-[var(--danger-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--danger-ink)]">
              {error}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="cursor-pointer rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface)]"
            >
              Cancel
            </button>
            <button
              id="post-submit-btn"
              type="submit"
              className="cursor-pointer rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-[var(--primary-ink)] shadow-sm hover:bg-[var(--primary-hover)]"
            >
              Publish Plot Free
            </button>
          </div>
        </section>
      </form>
    </main>
  );
};
