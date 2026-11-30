import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FileQuestion, ArrowLeft, Search } from 'lucide-react';
import PageMeta from '@/components/PageMeta';
import { useEntrance } from '@/utils/landing';

const NotFound = () => {
  const enter = useEntrance();
  return (
    <>
      <PageMeta title="Page not found | Saswata S. Sengupta" description="This page could not be found. Explore the work or return to the homepage." noindex={true} />
      <div className="min-h-[70vh] flex items-center justify-center px-4 pt-28 pb-16">
        <motion.div
          initial={enter ? { opacity: 0, y: 20 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white border-2 border-black rounded-2xl p-10 md:p-14 text-center max-w-lg w-full"
          style={{ boxShadow: 'var(--wb-shadow-raised)' }}
        >
          <div className="w-20 h-20 bg-lemon/60 rounded-2xl border-2 border-black flex items-center justify-center mx-auto mb-5 -rotate-2">
            <FileQuestion className="w-10 h-10 text-ink" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-ink text-white text-xs font-black border-2 border-black mb-3">
            404 · Page not found
          </span>
          <h1 className="text-ink text-2xl md:text-3xl font-display font-black tracking-tight">
            This page doesn't exist
          </h1>
          <p className="mt-3 text-sm text-ink font-bold max-w-sm mx-auto">
            The link may have changed. Let’s get you back to the work.
          </p>
          <p className="mt-2 text-sm text-ink/60 font-medium max-w-sm mx-auto">
            Explore case studies, client solutions and independent builds.
          </p>
          <div className="wb-hero-actions">
            <Link to="/work" className="wb-button wb-button-coral">
              <Search size={16} aria-hidden="true" />
              See the work
            </Link>
            <Link to="/" className="wb-button wb-button-paper">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to home
            </Link>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default NotFound;
