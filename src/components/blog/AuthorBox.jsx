import React from 'react';
import { Link } from 'react-router-dom';
import { Linkedin, Github, AtSign } from 'lucide-react';
// Served from public/: small enough that Vite would inline it into the bundle.
const portraitAvif = '/img/portrait-96.avif';
const portraitWebp = '/img/portrait-96.webp';

const Portrait = ({ size, eager = false }) => (
  <picture className="shrink-0">
    <source srcSet={portraitAvif} type="image/avif" />
    <img
      src={portraitWebp}
      alt="Saswata S. Sengupta"
      width={size}
      height={size}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className="rounded-full border-2 border-black bg-lemon object-cover"
      style={{ width: size, height: size }}
    />
  </picture>
);

// "byline" sits under the article title; the default box closes the article.
const AuthorBox = ({ variant = 'full' }) => {
  if (variant === 'byline') {
    return (
      <div className="wb-byline flex items-center gap-3 mb-8">
        <Portrait size={40} eager />
        <p className="text-sm leading-snug text-ink/70">
          By{' '}
          <Link to="/about" rel="author" className="font-bold text-ink hover:text-coral transition-colors">
            Saswata S. Sengupta
          </Link>
          <span className="block text-xs text-ink/60">Product Manager, AI &amp; Growth</span>
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-4 border-2 border-black rounded-2xl bg-canvas p-4 md:p-5 my-8">
      <Portrait size={56} />
      <div className="min-w-0">
        <p className="font-display font-black text-ink text-sm md:text-base">
          <Link to="/about" rel="author" className="hover:text-coral transition-colors">
            Saswata S. Sengupta
          </Link>
        </p>
        <p className="text-xs md:text-sm text-ink/70 font-medium leading-snug">
          Product Manager at Upcore Technologies, building AI agents and outbound systems for 23+ clients.
          Before that, growth PM at Sierra Living Concepts, where checkout abandonment fell from 73.1% to 53.9%.
          MBA, IIT Jodhpur. I write about work I have shipped, with the numbers and their limits.
        </p>
        <div className="flex items-center gap-3 mt-2">
          <a href="https://www.linkedin.com/in/saswatasg/" target="_blank" rel="noopener noreferrer me" className="flex items-center gap-1 text-xs font-bold text-purple hover:text-ink transition-colors">
            <Linkedin className="w-3.5 h-3.5" aria-hidden="true" /> LinkedIn
          </a>
          <a href="https://x.com/saswatasg" target="_blank" rel="noopener noreferrer me" className="flex items-center gap-1 text-xs font-bold text-purple hover:text-ink transition-colors">
            <AtSign className="w-3.5 h-3.5" aria-hidden="true" /> X
          </a>
          <a href="https://github.com/saswatasg" target="_blank" rel="noopener noreferrer me" className="flex items-center gap-1 text-xs font-bold text-purple hover:text-ink transition-colors">
            <Github className="w-3.5 h-3.5" aria-hidden="true" /> GitHub
          </a>
        </div>
      </div>
    </div>
  );
};

export default AuthorBox;
