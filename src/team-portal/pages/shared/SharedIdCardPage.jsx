import React, { useState, useEffect } from 'react';
import { IdCard, AlertCircle } from 'lucide-react';
import { PortalDashboardLayout } from '../../layouts/PortalDashboardLayout';
import { DigitalIdCard } from '../../components/DigitalIdCard';
import { usePortalAuth } from '../../context/PortalAuthContext';
import api from '../../services/api';

export const SharedIdCardPage = () => {
  const { activeUser, activeToken } = usePortalAuth();
  const [cardData, setCardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
      <div className="space-y-6 pb-20">
        <div className="text-center sm:text-left">
          <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center sm:justify-start gap-2">
            <IdCard className="w-6 h-6 text-primary" />
            <span>Official Digital Credential</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Tap the card to flip between front credentials and the authenticating security QR code.
          </p>
        </div>

        {error ? (
          <div className="p-6 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-3">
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
