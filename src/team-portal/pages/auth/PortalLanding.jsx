import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Users, UserPlus, ChevronRight } from 'lucide-react';
import { PortalAuthLayout } from '../../layouts/PortalAuthLayout';

export const PortalLanding = () => {
  const portals = [
    {
      role: 'member',
      title: 'Normal Member',
      tag: 'Member Access',
      desc: 'Access your assigned deliverables, submit project work, join Google Meets, and view your verified Digital ID card.',
      link: '/login/member',
      borderHover: 'hover:border-emerald-500/40 hover:shadow-[0_0_25px_rgba(16,185,129,0.12)]',
      iconBox: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
      icon: Users
    },
    {
      role: 'admin',
      title: 'Core Team Admin',
      tag: 'Squad Command',
      desc: 'Assign squad tasks, review member applications, host Google Meets, draft notices, and vote on consensus requests.',
      link: '/login/admin',
      borderHover: 'hover:border-blue-500/40 hover:shadow-[0_0_25px_rgba(37,99,235,0.12)]',
      iconBox: 'bg-blue-500/10 text-blue-400 border-blue-500/25',
      icon: Shield
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
    }
  };

  return (
    <PortalAuthLayout
      title="Team Portal Gateway"
      subtitle="Select your operational tier to continue. Authorized credentials required."
      showBack={false}
    >
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-3"
      >
        {portals.map((p, idx) => {
          const Icon = p.icon;
          return (
            <motion.div
              key={idx}
              variants={itemVariants}
              whileHover={{ y: -3, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
            >
              <Link
                to={p.link}
                className={`block p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] transition-colors duration-150 ease-out group ${p.borderHover}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl border ${p.iconBox} shadow-inner`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground group-hover:text-foreground transition-colors">
                        {p.title}
                      </h3>
                      <span className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground">
                        {p.tag}
                      </span>
                    </div>
                  </div>
                  <div className="p-1 rounded-lg bg-white/[0.04] text-muted-foreground group-hover:text-foreground group-hover:bg-white/[0.08] transition-all duration-150 group-hover:translate-x-0.5">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-muted-foreground leading-relaxed font-normal">
                  {p.desc}
                </p>
              </Link>
            </motion.div>
          );
        })}

        {/* Signup Prompt */}
        <motion.div variants={itemVariants} className="pt-4 border-t border-white/[0.08] text-center">
          <p className="text-xs text-muted-foreground mb-2.5">New recruit joining the E-Cell?</p>
          <Link
            to="/signup"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold active:scale-[0.98] transition-all duration-150 ease-out"
          >
            <UserPlus className="w-4 h-4" />
            <span>Apply as Normal Member</span>
          </Link>
        </motion.div>
      </motion.div>
    </PortalAuthLayout>
  );
};
