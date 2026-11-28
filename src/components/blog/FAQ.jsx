import React from 'react';
import { Helmet } from 'react-helmet-async';
import { headingSlug } from '../../../plugins/heading-slug.mjs';

// Questions and answers, all visible: each question is a heading with its own
// link, each answer a short, self-contained paragraph. Search engines and AI
// answers quote these, and Google requires the FAQPage data below to match
// the visible text exactly, so both are built from the same items.
const FAQ = ({ items, title = 'Frequently asked questions' }) => {
  if (!items || !items.length) return null;

  return (
    <section className="wb-faq" aria-labelledby="faq">
      <h2 id="faq">{title}</h2>
      <ol className="wb-faq-list">
        {items.map((item) => {
          const id = `faq-${headingSlug(item.q)}`;
          return (
            <li key={id} className="wb-faq-item">
              <h3 id={id}>
                <a href={`#${id}`}>{item.q}</a>
              </h3>
              <p>{item.a}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export function FAQJsonLd({ items, url, name }) {
  if (!items || !items.length) return null;
  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          '@id': `${url}#faq`,
          url: `${url}#faq`,
          name: name ? `${name}: frequently asked questions` : 'Frequently asked questions',
          inLanguage: 'en-US',
          isPartOf: { '@id': url },
          author: { '@type': 'Person', '@id': 'https://saswatasg.com/#person', name: 'Saswata S. Sengupta' },
          mainEntity: items.map((item) => ({
            '@type': 'Question',
            name: item.q,
            url: `${url}#faq-${headingSlug(item.q)}`,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        })}
      </script>
    </Helmet>
  );
}

export default FAQ;
