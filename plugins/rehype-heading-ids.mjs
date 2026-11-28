import { uniqueSlugger } from './heading-slug.mjs';

// Gives every h2 and h3 in an article a stable id, so the contents list,
// shared links and search-result jump links can point at a section.
const textOf = (node) =>
  node.type === 'text'
    ? node.value
    : (node.children || []).map(textOf).join('');

export default function rehypeHeadingIds() {
  return (tree) => {
    const slug = uniqueSlugger();
    const visit = (node) => {
      for (const child of node.children || []) {
        if (child.type === 'element' && (child.tagName === 'h2' || child.tagName === 'h3')) {
          child.properties = child.properties || {};
          if (!child.properties.id) child.properties.id = slug(textOf(child).trim());
        } else {
          visit(child);
        }
      }
    };
    visit(tree);
  };
}
