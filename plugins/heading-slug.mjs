// One slug rule for article headings, shared by the MDX build (which puts the
// id on each heading) and tools/generate-static-files.mjs (which lists the
// headings for the "On this page" contents). Both must agree, or the contents
// links point nowhere.
export function headingSlug(text) {
  return (
    String(text)
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 64)
      .replace(/-$/, '') || 'section'
  );
}

// Plain text of a markdown heading line: links, code and emphasis removed.
export function headingText(markdown) {
  return String(markdown)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

// Unique ids in document order, matching what the rehype plugin assigns.
export function uniqueSlugger() {
  const seen = new Map();
  return (text) => {
    const base = headingSlug(text);
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return count ? `${base}-${count + 1}` : base;
  };
}
