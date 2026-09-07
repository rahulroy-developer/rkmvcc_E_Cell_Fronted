import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Printer, Copy, Check, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';

export const DigitalIdCard = ({ cardData }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!cardData || !cardData.front) {
    return (
      <div className="text-center p-8 bg-slate-900/60 rounded-xl border border-slate-800 text-slate-400">
        ID Card information is unavailable or pending verification.
      </div>
    );
  }

  const { front, back } = cardData;

  const handleCopyLink = () => {
    if (back.verificationUrl) {
      navigator.clipboard.writeText(back.verificationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const serverUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  const photoUrl = front.pic?.startsWith('http')
    ? front.pic
    : front.pic?.startsWith('/uploads')
    ? `${serverUrl}${front.pic}`
    : front.pic || '/logo.jpg';

  return (
    <div className="flex flex-col items-center">
      {/* 3D Card Container */}
      <div className="w-full max-w-sm sm:max-w-md h-[540px] [perspective:1200px] my-6">
        <motion.div
          className="relative w-full h-full [transform-style:preserve-3d] transition-all duration-300 cursor-pointer shadow-2xl rounded-2xl"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* ===================== FRONT SIDE ===================== */}
          <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] rounded-2xl p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-950 text-white border border-slate-700/60 shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col justify-between overflow-hidden">
            {/* Holographic Top Accent Bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-emerald-400 to-indigo-500" />

            {/* Background Watermark */}
            <div className="absolute -right-12 -bottom-12 opacity-5 pointer-events-none">
              <img src="/logo.jpg" alt="Watermark" className="w-72 h-72 rounded-full object-cover" />
            </div>

            {/* Header with Organization and Hologram */}
            <div className="flex items-center justify-between z-10 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <img src="/logo.jpg" alt="E-Cell" className="w-10 h-10 rounded-full border border-slate-700 object-cover" />
                <div>
                  <h3 className="text-xs uppercase tracking-[0.25em] font-bold text-slate-300">RKMVCC E-CELL</h3>
                  <p className="text-[10px] text-slate-400">Official Member Credential</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-[10px] font-semibold tracking-wider uppercase">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>Verified</span>
              </div>
            </div>

            {/* Middle Section: Photo & Identifiers */}
            <div className="flex flex-col items-center my-auto z-10">
              <div className="relative group">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 opacity-30 blur-sm" />
                <img
                  src={photoUrl}
                  alt={front.name}
                  className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-2 border-slate-700/80 shadow-xl bg-slate-800"
                />
                <div className="absolute -bottom-2 -right-2 bg-slate-900 border border-slate-700 rounded-full p-1.5 shadow-md">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                </div>
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-100 tracking-tight text-center">{front.name}</h2>
              <div className="mt-1 px-3 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold uppercase tracking-wider">
                {front.role}
              </div>

              <div className="mt-2 text-center">
                <span className="text-[11px] text-slate-400 font-mono">ID: </span>
                <span className="text-xs font-mono font-bold text-emerald-400 tracking-wider">{front.ecellId}</span>
              </div>
            </div>

            {/* Bottom Metadata Details */}
            <div className="grid grid-cols-2 gap-2 text-[11px] pt-3 border-t border-slate-800/80 z-10">
              <div>
                <span className="text-slate-400 block text-[10px]">Assigned Team</span>
                <span className="font-semibold text-slate-200 truncate block">{front.team}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Contact</span>
                <span className="font-mono text-slate-300 truncate block">{front.contactNo}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block text-[10px]">Email</span>
                <span className="font-mono text-slate-300 truncate block">{front.email}</span>
              </div>
            </div>

            {/* Click to flip prompt */}
            <div className="text-center pt-2 text-[10px] text-slate-400 tracking-widest uppercase flex items-center justify-center gap-1.5">
              <RotateCcw className="w-3 h-3" />
              <span>Tap to reveal authentication QR</span>
            </div>
          </div>

          {/* ===================== BACK SIDE ===================== */}
          <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-2xl p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-950 text-white border border-slate-700/60 shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col justify-between">
            {/* Top Security Line */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-[10px] tracking-widest uppercase text-slate-400 font-semibold">Security Verification</span>
              <span className="text-[10px] font-mono text-slate-400">RKMVCC-SEC-PASS</span>
            </div>

            {/* Middle: Scannable QR Code */}
            <div className="flex flex-col items-center justify-center my-auto">
              <div className="p-3 bg-white rounded-xl shadow-lg border border-slate-200">
                {back.qrCodeDataUrl ? (
                  <img src={back.qrCodeDataUrl} alt="Verification QR Code" className="w-40 h-40 object-contain" />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center text-slate-400 text-xs">QR Code</div>
                )}
              </div>
              <p className="mt-3 text-[11px] text-center text-slate-300 font-medium">Scan to verify authentic membership status</p>
              <span className="mt-1 text-[10px] font-mono text-slate-400 truncate max-w-xs">{back.verificationUrl}</span>
            </div>

            {/* Hidden Portal Direct Login Info */}
            <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-[10px] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 uppercase tracking-wider font-semibold">Team Portal Access Link:</span>
              </div>
              <p className="text-blue-400 font-mono break-all">{back.portalLoginUrl}</p>
              <p className="text-slate-400 text-[9px] pt-1">
                Notice: This card is non-transferable. Authenticity can be publicly verified at any time by scanning the QR code above.
              </p>
            </div>

            {/* Click to flip prompt */}
            <div className="text-center pt-2 text-[10px] text-slate-400 tracking-widest uppercase flex items-center justify-center gap-1.5">
              <RotateCcw className="w-3 h-3" />
              <span>Tap to view front side</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-4 print:hidden">
        <button
          onClick={() => setIsFlipped(!isFlipped)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors border border-slate-700"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Flip Card</span>
        </button>

        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors shadow-lg shadow-blue-500/20"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print / Export PDF</span>
        </button>

        <button
          onClick={handleCopyLink}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors border border-slate-700"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Link Copied!' : 'Copy Verification Link'}</span>
        </button>

        {back.verificationUrl && (
          <a
            href={back.verificationUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors border border-slate-700"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Public Verify Page</span>
          </a>
        )}
      </div>
    </div>
  );
};
