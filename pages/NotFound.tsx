import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const NotFound: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center space-y-4">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Page not found</h1>
      <p className="text-slate-500 dark:text-slate-400 text-sm">That link doesn't lead anywhere on this site.</p>
      <Link to="/" className="text-blue-500 hover:text-blue-400 inline-flex items-center gap-2 justify-center">
        <ArrowLeft size={16} /> Back to home
      </Link>
    </div>
  </div>
);

export default NotFound;
