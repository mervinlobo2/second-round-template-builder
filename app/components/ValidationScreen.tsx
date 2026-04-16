"use client";


import { useState, useEffect, useRef } from "react";
import { useApp } from "../store";
import DebtCollectionLetter, { SAMPLE_LETTER_DATA, LetterData } from "./DebtCollectionLetter";

// ─── Account profiles ─────────────────────────────────────────────────────────

interface AccountProfile {
  key: string;
  label: string;
  originalCreditor: string;
  accountNumber: string;
  balanceAsOf: string;
  interestCharged: string;
  feesCharged: string;
  paymentsCredits: string;
  totalNow: string;
  balanceAsOfDate: string;
  companyName: string;
  companyAddress: string;
  companyCity: string;
  companyPhone: string;
  companyWebsite: string;
}

const ACCOUNT_PROFILES: AccountProfile[] = [
  {
    key: "chase",
    label: "Chase",
    originalCreditor: "JPMorgan Chase Bank, N.A.",
    accountNumber: "CH-9982",
    balanceAsOf: "$1,280.50",
    interestCharged: "$42.00",
    feesCharged: "$15.00",
    paymentsCredits: "$0.00",
    totalNow: "$1,337.50",
    balanceAsOfDate: "March 1, 2026",
    companyName: "Second Round (on behalf of JPMorgan Chase Bank, N.A.)",
    companyAddress: "P.O. Box 15298",
    companyCity: "Wilmington, DE 19850",
    companyPhone: "(800) 935-9935 from 8am to 8pm EST, Monday to Saturday",
    companyWebsite: "www.chase.com",
  },
  {
    key: "boa",
    label: "Bank of America",
    originalCreditor: "Bank of America, N.A.",
    accountNumber: "BOA-4431",
    balanceAsOf: "$4,520.12",
    interestCharged: "$148.00",
    feesCharged: "$35.00",
    paymentsCredits: "$200.00",
    totalNow: "$4,503.12",
    balanceAsOfDate: "March 1, 2026",
    companyName: "Second Round (on behalf of Bank of America, N.A.)",
    companyAddress: "P.O. Box 123456",
    companyCity: "Charlotte, NC 28255",
    companyPhone: "(800) 432-1000 from 8am to 8pm EST, Monday to Saturday",
    companyWebsite: "www.bankofamerica.com",
  },
  {
    key: "citi",
    label: "Citi Bank",
    originalCreditor: "Citibank, N.A.",
    accountNumber: "CITI-1102",
    balanceAsOf: "$5,600.00",
    interestCharged: "$184.00",
    feesCharged: "$50.00",
    paymentsCredits: "$100.00",
    totalNow: "$5,734.00",
    balanceAsOfDate: "March 1, 2026",
    companyName: "Second Round (on behalf of Citibank, N.A.)",
    companyAddress: "P.O. Box 6500",
    companyCity: "Sioux Falls, SD 57117",
    companyPhone: "(800) 950-5114 from 8am to 8pm EST, Monday to Saturday",
    companyWebsite: "www.citi.com",
  },
];

// ─── State mock addresses ─────────────────────────────────────────────────────

const STATE_ADDRESSES: Record<string, { line1: string; city: string }> = {
  Alabama:         { line1: "123 Magnolia Ave",           city: "Birmingham, AL 35203" },
  Alaska:          { line1: "456 Aurora Blvd",            city: "Anchorage, AK 99501" },
  Arizona:         { line1: "789 Saguaro Dr",             city: "Phoenix, AZ 85001" },
  Arkansas:        { line1: "321 Razorback Rd",           city: "Little Rock, AR 72201" },
  California:      { line1: "1000 Sunset Blvd, Apt 5",    city: "Los Angeles, CA 90028" },
  Colorado:        { line1: "555 Rocky Mountain Way",     city: "Denver, CO 80202" },
  Connecticut:     { line1: "88 Charter Oak Ave",         city: "Hartford, CT 06103" },
  Delaware:        { line1: "200 First State Blvd",       city: "Wilmington, DE 19801" },
  Florida:         { line1: "400 Palm Beach Blvd",        city: "Miami, FL 33101" },
  Georgia:         { line1: "750 Peachtree St NE",        city: "Atlanta, GA 30308" },
  Hawaii:          { line1: "1 Aloha Tower Dr",           city: "Honolulu, HI 96813" },
  Idaho:           { line1: "300 Gem State Ave",          city: "Boise, ID 83702" },
  Illinois:        { line1: "233 S Wacker Dr",            city: "Chicago, IL 60606" },
  Indiana:         { line1: "100 Monument Circle",        city: "Indianapolis, IN 46204" },
  Iowa:            { line1: "400 Locust St",              city: "Des Moines, IA 50309" },
  Kansas:          { line1: "700 SW Jackson St",          city: "Topeka, KS 66603" },
  Kentucky:        { line1: "500 W Jefferson St",         city: "Louisville, KY 40202" },
  Louisiana:       { line1: "601 Poydras St",             city: "New Orleans, LA 70130" },
  Maine:           { line1: "1 City Center",              city: "Portland, ME 04101" },
  Maryland:        { line1: "100 Light St",               city: "Baltimore, MD 21202" },
  Massachusetts:   { line1: "1 Federal St",               city: "Boston, MA 02110" },
  Michigan:        { line1: "500 Woodward Ave",           city: "Detroit, MI 48226" },
  Minnesota:       { line1: "225 S 6th St",               city: "Minneapolis, MN 55402" },
  Mississippi:     { line1: "200 S Lamar St",             city: "Jackson, MS 39201" },
  Missouri:        { line1: "1 Metropolitan Square",      city: "St. Louis, MO 63102" },
  Montana:         { line1: "301 N Last Chance Gulch",    city: "Helena, MT 59601" },
  Nebraska:        { line1: "1700 Farnam St",             city: "Omaha, NE 68102" },
  Nevada:          { line1: "3600 Las Vegas Blvd S",      city: "Las Vegas, NV 89109" },
  "New Hampshire": { line1: "1 Granite Way",              city: "Manchester, NH 03101" },
  "New Jersey":    { line1: "744 Broad St",               city: "Newark, NJ 07102" },
  "New Mexico":    { line1: "400 Gold Ave SW",            city: "Albuquerque, NM 87102" },
  "New York":      { line1: "123 Broadway",               city: "New York, NY 10001" },
  "North Carolina":{ line1: "100 N Tryon St",             city: "Charlotte, NC 28202" },
  "North Dakota":  { line1: "51 Broadway",                city: "Fargo, ND 58102" },
  Ohio:            { line1: "41 S High St",               city: "Columbus, OH 43215" },
  Oklahoma:        { line1: "100 N Broadway Ave",         city: "Oklahoma City, OK 73102" },
  Oregon:          { line1: "1 SW Columbia St",           city: "Portland, OR 97258" },
  Pennsylvania:    { line1: "1500 Market St",             city: "Philadelphia, PA 19102" },
  "Rhode Island":  { line1: "1 Financial Plaza",          city: "Providence, RI 02903" },
  "South Carolina":{ line1: "1441 Main St",               city: "Columbia, SC 29201" },
  "South Dakota":  { line1: "100 N Phillips Ave",         city: "Sioux Falls, SD 57104" },
  Tennessee:       { line1: "333 Commerce St",            city: "Nashville, TN 37201" },
  Texas:           { line1: "789 Lone Star Blvd",         city: "Austin, TX 73301" },
  Utah:            { line1: "299 S Main St",              city: "Salt Lake City, UT 84111" },
  Vermont:         { line1: "100 Main St",                city: "Burlington, VT 05401" },
  Virginia:        { line1: "1021 E Cary St",             city: "Richmond, VA 23219" },
  Washington:      { line1: "1201 3rd Ave",               city: "Seattle, WA 98101" },
  "West Virginia": { line1: "1 United Square",            city: "Charleston, WV 25301" },
  Wisconsin:       { line1: "100 E Wisconsin Ave",        city: "Milwaukee, WI 53202" },
  Wyoming:         { line1: "123 W 17th St",              city: "Cheyenne, WY 82001" },
};

const ALL_STATES = Object.keys(STATE_ADDRESSES).sort();

// ─── Icons ────────────────────────────────────────────────────────────────────

function Building2Icon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" /><path d="M10 10h4" /><path d="M10 14h4" /><path d="M10 18h4" />
    </svg>
  );
}

function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ValidationScreen() {
  const { templates, selectedTemplateId, navigate, setGeneratedLetter } = useApp();
  const template = templates.find((t) => t.id === selectedTemplateId);

  // ── Selections ────────────────────────────────────────────────────────────
  const [profileKey,    setProfileKey]    = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");
  const [stateSearch,   setStateSearch]   = useState<string>("");
  const [stateOpen,     setStateOpen]     = useState(false);
  const stateRef = useRef<HTMLDivElement>(null);

  // ── Preview flash ─────────────────────────────────────────────────────────
  const [previewFlash, setPreviewFlash] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerFlash = () => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setPreviewFlash(true);
    flashTimer.current = setTimeout(() => setPreviewFlash(false), 500);
  };

  // ── Close state dropdown on outside click ─────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (stateRef.current && !stateRef.current.contains(e.target as Node)) {
        setStateOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filteredStates = ALL_STATES.filter((s) =>
    s.toLowerCase().includes(stateSearch.toLowerCase())
  );

  const profile = ACCOUNT_PROFILES.find((p) => p.key === profileKey) ?? null;
  const stateAddr = selectedState ? STATE_ADDRESSES[selectedState] : null;

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleProfileChange = (key: string) => {
    setProfileKey(key);
    triggerFlash();
  };

  const handleStateSelect = (state: string) => {
    setSelectedState(state);
    setStateSearch("");
    setStateOpen(false);
    triggerFlash();
  };

  if (!template) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p>No template selected.</p>
        <button onClick={() => navigate("dashboard")}
          className="mt-4 text-blue-600 text-sm hover:underline">
          Back to dashboard
        </button>
      </div>
    );
  }

  // ── Build letter data from selections ─────────────────────────────────────
  const letterData: LetterData = {
    companyName:      profile?.companyName      ?? SAMPLE_LETTER_DATA.companyName,
    companyAddress:   profile?.companyAddress   ?? SAMPLE_LETTER_DATA.companyAddress,
    companyCity:      profile?.companyCity      ?? SAMPLE_LETTER_DATA.companyCity,
    companyPhone:     profile?.companyPhone     ?? SAMPLE_LETTER_DATA.companyPhone,
    companyWebsite:   profile?.companyWebsite   ?? SAMPLE_LETTER_DATA.companyWebsite,
    customerName:     "John Smith",
    customerAddress:  stateAddr?.line1          ?? "2323 Park Street, Apartment 342",
    customerCity:     stateAddr?.city           ?? "Bethesda, MD 20815",
    referenceNumber:  profile ? `REF-${profile.accountNumber}` : "584-345",
    originalCreditor: profile?.originalCreditor ?? "—",
    accountType:      "credit card",
    accountNumber:    profile?.accountNumber    ?? "—",
    balanceAsOfDate:  profile?.balanceAsOfDate  ?? "—",
    balanceAsOf:      profile?.balanceAsOf      ?? "$0.00",
    interestCharged:  profile?.interestCharged  ?? "$0.00",
    feesCharged:      profile?.feesCharged      ?? "$0.00",
    paymentsCredits:  profile?.paymentsCredits  ?? "$0.00",
    totalNow:         profile?.totalNow         ?? "$0.00",
    disputeDeadline:  "August 28, 2026",
    letterDate:       new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
    header:           template.header  || undefined,
    additionalBody:   template.body    || undefined,
    footer:           template.footer  || SAMPLE_LETTER_DATA.footer,
  };

  const handleGenerate = () => {
    if (!profile) {
      alert("Please select an Account Profile before generating.");
      return;
    }
    setGeneratedLetter(JSON.stringify(letterData));
    navigate("output");
  };

  const ready = !!profile && !!selectedState;

  return (
    <div className="space-y-4">
      {/* Back */}
      <button onClick={() => navigate("dashboard")}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Dashboard
      </button>

      <div className="flex gap-6">

        {/* ── Sidebar ── */}
        <div className="w-72 flex-shrink-0 space-y-4">

          {/* Dropdowns card */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-5">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Simulation Controls</h3>

            {/* ── Dropdown 1: Account Profile ── */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-2">
                <Building2Icon className="w-3.5 h-3.5 text-blue-500" />
                Select Account Profile
              </label>
              <select
                value={profileKey}
                onChange={(e) => handleProfileChange(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="">— Choose profile —</option>
                {ACCOUNT_PROFILES.map((p) => (
                  <option key={p.key} value={p.key}>{p.label}</option>
                ))}
              </select>

              {/* Profile summary pill */}
              {profile && (
                <div className="mt-2 rounded-lg border border-blue-200 bg-blue-50 p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-blue-800">{profile.originalCreditor}</span>
                    <span className="text-xs font-bold text-blue-700">{profile.totalNow}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-blue-600">
                    <span>Acc: {profile.accountNumber}</span>
                    <span>As of {profile.balanceAsOfDate}</span>
                  </div>
                </div>
              )}
            </div>

            {/* ── Dropdown 2: Consumer State ── */}
            <div ref={stateRef}>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-2">
                <MapPinIcon className="w-3.5 h-3.5 text-green-500" />
                Select Consumer State
              </label>

              {/* Custom searchable dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setStateOpen((v) => !v)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 border rounded-lg text-sm bg-white text-left transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${stateOpen ? "border-blue-400 ring-2 ring-blue-500" : "border-gray-300"}`}
                >
                  <span className={selectedState ? "text-gray-900" : "text-gray-400"}>
                    {selectedState || "— Search & select state —"}
                  </span>
                  <svg className={`w-4 h-4 text-gray-400 transition-transform duration-150 ${stateOpen ? "rotate-180" : ""}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {stateOpen && (
                  <div className="absolute z-40 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden animate-slide-down">
                    <div className="p-2 border-b border-gray-100">
                      <input
                        autoFocus
                        value={stateSearch}
                        onChange={(e) => setStateSearch(e.target.value)}
                        placeholder="Type to search…"
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="max-h-52 overflow-y-auto">
                      {filteredStates.length === 0 ? (
                        <p className="text-xs text-gray-400 text-center py-4">No states match</p>
                      ) : filteredStates.map((s) => (
                        <button key={s} onClick={() => handleStateSelect(s)}
                          className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between transition-colors
                            ${selectedState === s
                              ? "bg-blue-50 text-blue-700 font-medium"
                              : "text-gray-700 hover:bg-gray-50"}`}>
                          <span>{s}</span>
                          {selectedState === s && (
                            <svg className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* State summary pill */}
              {stateAddr && (
                <div className="mt-2 rounded-lg border border-green-200 bg-green-50 p-3 space-y-0.5">
                  <p className="text-xs font-semibold text-green-800">{stateAddr.line1}</p>
                  <p className="text-xs text-green-700">{stateAddr.city}</p>
                </div>
              )}
            </div>
          </div>

          {/* Readiness indicator */}
          <div className={`rounded-xl border p-4 transition-colors ${ready ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-2 h-2 rounded-full ${ready ? "bg-green-500" : "bg-gray-300"}`} />
              <p className={`text-xs font-semibold ${ready ? "text-green-700" : "text-gray-500"}`}>
                {ready ? "Ready to generate" : "Select both options to continue"}
              </p>
            </div>
            {profile && (
              <div className="space-y-1 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span className="text-gray-500">Creditor</span>
                  <span className="font-medium text-gray-800 text-right max-w-[140px] truncate">{profile.originalCreditor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Account</span>
                  <span className="font-medium text-gray-800">{profile.accountNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Balance</span>
                  <span className="font-bold text-gray-900">{profile.totalNow}</span>
                </div>
                {selectedState && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">State</span>
                    <span className="font-medium text-gray-800">{selectedState}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            disabled={!profile}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate Final Letter
          </button>

          {/* Template info */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Template</h4>
            <div className="space-y-1 text-xs text-gray-500">
              <p><span className="font-medium text-gray-700">Name:</span> {template.name}</p>
              <p><span className="font-medium text-gray-700">State:</span> {template.state}</p>
              <p><span className="font-medium text-gray-700">Type:</span> {template.type}</p>
              <p><span className="font-medium text-gray-700">Approved by:</span> {template.approvedBy ?? "—"}</p>
              <p><span className="font-medium text-gray-700">Version:</span> v{template.version}</p>
            </div>
          </div>
        </div>

        {/* ── Live preview ── */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            {/* Preview header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Live Preview — CFPB Format</h3>
              <div className="flex items-center gap-2">
                {profile && (
                  <span className="flex items-center gap-1 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 px-2 py-1 rounded-full">
                    <Building2Icon className="w-3 h-3" />
                    {profile.label}
                  </span>
                )}
                {selectedState && (
                  <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-2 py-1 rounded-full">
                    <MapPinIcon className="w-3 h-3" />
                    {selectedState}
                  </span>
                )}
                {!profile && !selectedState && (
                  <span className="text-xs text-gray-400">Select options to populate</span>
                )}
              </div>
            </div>

            {/* Preview container — flashes blue-500 border on selection change */}
            <div className={`rounded-lg border-2 overflow-y-auto max-h-[70vh] transition-all duration-150 ${previewFlash ? "border-blue-500 shadow-lg shadow-blue-100" : "border-gray-200"}`}>
              <div className="bg-white p-8">
                {!profile ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                      <Building2Icon className="w-7 h-7 text-gray-400" />
                    </div>
                    <p className="text-sm font-semibold text-gray-400">Select an Account Profile</p>
                    <p className="text-xs text-gray-300 mt-1">The CFPB notice will populate automatically</p>
                  </div>
                ) : (
                  <DebtCollectionLetter data={letterData} compact={false} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
