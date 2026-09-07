import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, CheckCircle2, Award, Calendar, Sparkles } from 'lucide-react';
import api from '../../services/api';

export const PublicVerifyPage = () => {
  const { memberId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchVerification = async () => {
      try {
        const res = await api.get(`/public/verify/${memberId}`);
        if (res.data?.success) {
          setData(res.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Member credential could not be verified.');
      } finally {
        setLoading(false);
      }
    };
    fetchVerification();
  }, [memberId]);

  const serverUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

  return (
    <div className="min-h-screen bg-[#090d16] text-foreground flex flex-col items-center justify-between p-4 sm:p-6 selection:bg-blue-600/30 selection:text-foreground">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 w-full max-w-lg mx-auto flex items-center justify-between py-4">
        <div className="flex items-center gap-3">
          <img src="/logo.jpg" alt="E-Cell" className="w-9 h-9 rounded-full border border-border object-cover shadow-md" />
          <div>
            <h1 className="text-xs uppercase tracking-[0.25em] font-bold text-foreground">RKMVCC E-CELL</h1>
            <p className="text-[10px] text-muted-foreground">Public Credential Verification</p>
          </div>
        </div>
        <div className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-1 rounded-full">
          Official Registry
        </div>
      </header>

      {/* Main Verification Card */}
      <main className="relative z-10 w-full max-w-md my-auto">
        {loading ? (
          <div className="text-center py-20 text-xs text-muted-foreground">Checking official E-Cell records...</div>
        ) : error || !data ? (
          <div className="p-8 rounded-2xl bg-card border border-red-800 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-red-950/60 border border-red-700 text-red-400 mx-auto flex items-center justify-center">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-foreground">Verification Failed</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {error || 'No active member matches this identification code.'}
            </p>
          </div>
        ) : (
          <div className="p-6 sm:p-8 rounded-2xl bg-card backdrop-blur-xl border border-border shadow-2xl space-y-6">
            {/* Status Stamp */}
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="text-xs uppercase tracking-wider font-bold text-emerald-400">Authentic Member</span>
              </div>
              <span className="text-xs font-mono font-bold text-foreground">{data.member.ecellId}</span>
            </div>

            {/* Member Details */}
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <img
                  src={
                    data.member.photo?.startsWith('http')
                      ? data.member.photo
                      : data.member.photo?.startsWith('/uploads')
                      ? `${serverUrl}${data.member.photo}`
                      : `https://ui-avatars.com/api/?name=${encodeURIComponent(data.member.name)}&background=1e293b&color=cbd5e1`
                  }
                  alt={data.member.name}
                  className="w-24 h-24 rounded-2xl object-cover border-2 border-border bg-secondary shadow-xl"
                />
                <div className="absolute -bottom-1.5 -right-1.5 bg-emerald-600 rounded-full p-1 text-foreground shadow">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>

              <h2 className="mt-4 text-xl font-bold text-foreground">{data.member.name}</h2>
              <span className="mt-1 px-3 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold uppercase tracking-wider">
                {data.member.role}
              </span>
            </div>

            {/* Metadata Badges */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-background border border-border">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Assigned Squad</span>
                <span className="font-semibold text-foreground mt-0.5 block">{data.member.team}</span>
              </div>

              <div className="p-3 rounded-xl bg-background border border-border">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Verified Since</span>
                <span className="font-mono text-foreground mt-0.5 block">
                  {new Date(data.member.memberSince).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Security Notice */}
            <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
              This credential was issued by the Ramakrishna Mission Vivekananda Centenary College Entrepreneurship Cell. It certifies that the holder is an active, verified team member.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center text-[10px] text-muted-foreground">
        &copy; {new Date().getFullYear()} RKMVCC E-Cell Registry. All rights reserved.
      </footer>
    </div>
  );
};
