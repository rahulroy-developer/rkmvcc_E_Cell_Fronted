import React, { useState, useEffect } from 'react';
import { IdCard, ShieldCheck, AlertCircle } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { DigitalIdCard } from '../../components/DigitalIdCard';
import api from '../../services/api';

export const MemberIdCardPage = () => {
  const [cardData, setCardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('/');

  useEffect(() => {
    const fetchIdCard = async () => {
      try {
        const res = await api.get('/member/id-card');
        if (res.data?.success) {
          setCardData(res.data.card);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to generate ID card. Please ensure your profile is verified.');
      } finally {
        setLoading(false);
      }
    };

    fetchIdCard();
  }, []);

  return (
    <PortalDashboardLayout role="member">
      <div className="space-y-2 sm:space-y-4">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-sm sm:text-lg font-bold text-foreground flex items-center justify-center gap-1.5">
            <IdCard className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <span>Official Member Credential</span>
          </h1>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">
            Tap card to flip between credentials & security QR code
          </p>
        </div>

        {error ? (
          <div className="p-6 rounded-xl bg-red-950/40 border border-red-800 text-red-300 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        ) : loading ? (
          <div className="text-center py-20 text-xs text-muted-foreground">Generating secure credentials...</div>
        ) : (
          <DigitalIdCard cardData={cardData} />
        )}
      </div>
    </PortalDashboardLayout>
  );
};
