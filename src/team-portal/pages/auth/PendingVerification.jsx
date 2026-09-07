import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Clock, CheckCircle2, Shield, ArrowLeft } from 'lucide-react';
import { PortalAuthLayout } from '../../layouts/PortalAuthLayout';

export const PendingVerification = () => {
  const location = useLocation();
  const email = location.state?.email || '';

  return (
    <PortalAuthLayout
      title="Application Under Review"
      subtitle="Your member profile has been registered and is queued for administrative verification."
      role="member"
    >
      <div className="text-center py-6 space-y-6">
        <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center animate-pulse">
          <Clock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-bold text-foreground">Verification in Progress</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
            An administrator is reviewing your application details, social profiles, and statement of intent.
          </p>
          {email && (
            <p className="text-xs font-mono text-emerald-400 bg-background py-1.5 px-3 rounded-lg inline-block border border-border">
              Registered Email: {email}
            </p>
          )}
        </div>

        <div className="p-4 rounded-xl bg-background border border-border text-left space-y-2 text-xs">
          <div className="flex items-start gap-2.5 text-foreground">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>Profile and application answers submitted.</span>
          </div>
          <div className="flex items-start gap-2.5 text-foreground">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>Identity and contact verification initiated.</span>
          </div>
          <div className="flex items-start gap-2.5 text-muted-foreground">
            <Shield className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <span>You will receive an email and can log in once verified by an Admin.</span>
          </div>
        </div>

        <div className="pt-2">
          <Link
            to="/team-portal"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary hover:bg-accent text-foreground text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Portal Gateway</span>
          </Link>
        </div>
      </div>
    </PortalAuthLayout>
  );
};
