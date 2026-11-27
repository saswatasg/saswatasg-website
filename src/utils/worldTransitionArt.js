// Temporary, original vector scenery captured as independent transition layers.
// It never enters the accessibility tree or the destination page layout.
export function createWorldTransitionArt(direction) {
  if (!document.createElementNS) return () => {};
  const ns = "http://www.w3.org/2000/svg";
  const layers = [];
  const toAdda = direction === "to-adda";
  const colours = toAdda
    ? ["#8f3f55", "#cf9a48", "#8d9d82"]
    : ["#d95b39", "#f5cc58", "#191916"];
  const svg = (name) => {
    const node = document.createElementNS(ns, "svg");
    node.setAttribute("viewBox", "0 0 1000 1000");
    node.setAttribute("aria-hidden", "true");
    node.setAttribute("focusable", "false");
    node.classList.add("world-transition-art");
    node.style.viewTransitionName = name;
    document.body.append(node);
    layers.push(node);
    return node;
  };
  const shape = (parent, tag, attributes) => {
    const node = document.createElementNS(ns, tag);
    Object.entries(attributes).forEach(([key, value]) =>
      node.setAttribute(key, String(value)),
    );
    parent.append(node);
    return node;
  };
  const rings = svg("world-rings");
  [190, 280, 380].forEach((radius, index) => {
    shape(rings, "circle", {
      cx: 500,
      cy: 500,
      r: radius,
      fill: "none",
      stroke: colours[index],
      "stroke-width": index === 1 ? 3 : 1.4,
      "stroke-dasharray": index === 1 ? "2 15" : "none",
    });
  });
  const petals = svg("world-petals");
  for (let index = 0; index < 24; index++) {
    const turn = index * 15;
    shape(
      petals,
      toAdda ? "ellipse" : "rect",
      toAdda
        ? {
            cx: 500,
            cy: 230,
            rx: 15,
            ry: 50,
            fill: index % 3 ? "none" : colours[1],
            stroke: colours[0],
            "stroke-width": 1.8,
            transform: `rotate(${turn} 500 500)`,
          }
        : {
            x: 488,
            y: 182,
            width: 24,
            height: index % 2 ? 65 : 110,
            fill: index % 3 ? "none" : colours[1],
            stroke: colours[0],
            "stroke-width": 2,
            transform: `rotate(${turn} 500 500)`,
          },
    );
  }
  const fragments = svg("world-fragments");
  for (let index = 0; index < 12; index++) {
    shape(fragments, toAdda ? "circle" : "path", {
      ...(toAdda
        ? { cx: 500, cy: 88, r: index % 2 ? 7 : 13 }
        : {
            d: "M 490 70 L 516 120 L 476 106 Z",
          }),
      fill: colours[index % 3],
      transform: `rotate(${index * 30} 500 500)`,
    });
  }
  const remove = () => layers.forEach((layer) => layer.remove());
  remove.layers = layers;
  return remove;
}
