import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export const AdminComingSoon: React.FC = () => {
  const { pathname } = useLocation();
  return (
    <div className="paper-card rounded-lg p-10 text-center space-y-3 max-w-xl mx-auto">
      <h2 className="font-display text-3xl font-bold text-burgundy">Coming next</h2>
      <p className="font-reading text-charcoal/80">
        The screen for <code className="text-burgundy">{pathname}</code> has not been built yet. Its server API is ready.
      </p>
      <Link to="/admin" className="inline-block text-burgundy underline">Back to the overview</Link>
    </div>
  );
};
