import React, { useState, useEffect } from 'react';
import { IdCard, AlertCircle } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { DigitalIdCard } from '../../components/DigitalIdCard';
import { Skeleton } from '@/components/ui/skeleton';
import { usePortalAuth } from '../../context/PortalAuthContext';
import api from '../../services/api';

export const SharedIdCardPage = () => {
  const { activeUser, activeToken } = usePortalAuth();
  const [cardData, setCardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('/');

  useEffect(() => {
    const fetchIdCard = async () => {
      try {
        const res = await api.get('/profile/id-card', {
          headers: { Authorization: `Bearer ${activeToken}` }
        });
        if (res.data?.success) {
          setCardData(res.data.card);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to generate ID card. Please ensure your profile is verified.');
      } finally {
        setLoading(false);
      }
    };

    if (activeToken) {
      fetchIdCard();
    }
  }, [activeToken]);

  return (
    <PortalDashboardLayout role={activeUser?.role || 'member'}>
      <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-130px)] py-2">
        {/* Removed Heading */}
        {error ? (
          <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2 max-w-sm w-full">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        ) : loading ? (
          <div className="w-full max-w-[340px] flex flex-col gap-3">
            <Skeleton className="w-full h-[500px] rounded-[22px]" />
            <div className="flex gap-2 w-full">
              <Skeleton className="h-[44px] flex-1 rounded-full" />
              <Skeleton className="h-[44px] flex-1 rounded-full" />
            </div>
          </div>
        ) : (
          <DigitalIdCard cardData={cardData} />
        )}
      </div>
    </PortalDashboardLayout>
  );
};
