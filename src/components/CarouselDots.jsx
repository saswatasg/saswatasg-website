// Dots under a phone carousel (useMobileCarousel): one per card, the current
// one stretched into a pill. Hidden on wider screens, where the cards sit in
// their normal grid.
export default function CarouselDots({ count, active, goTo, label }) {
  if (count < 2) return null;
  return (
    <div className="wb-mc-dots" role="group" aria-label={`${label}: choose a card`}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Show card ${i + 1} of ${count}`}
          aria-current={active === i ? "true" : undefined}
          onClick={() => goTo(i)}
        >
          <span aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
