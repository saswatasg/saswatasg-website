import { DESIGN as D } from "./design.js";
export const flavourLabels = {
  Cola: "Cola · Diet Coke / Coke Zero / Pepsi Zero Sugar-style",
  "Lemon-lime": "Lemon-lime · Sprite / 7UP-style",
  "Fruity energy": "Fruity energy drink · Red Bull Sugarfree-style",
};
const categoryExamples = {
  "Regular sugary soft drink": "Coca-Cola / Pepsi / Thums Up / Sprite / 7UP",
  "Diet / zero-sugar soft drink":
    "Diet Coke / Diet Pepsi / Coke Zero / Pepsi Zero Sugar (Pepsi Black)",
  "Energy drink": "Red Bull / Monster / Sting (including sugar-free versions)",
  "Sports / electrolyte drink": "Gatorade / Powerade / Fast&Up ready-to-drink",
  "Protein / dairy drink":
    "Amul High Protein Lassi / protein shakes / flavoured milk",
  "Fibre / prebiotic drink": "Uncanned / prebiotic soda",
  "Packaged juice / tea / coffee":
    "Real / Tropicana / packaged iced tea or cold coffee",
};
const referenceNote =
  " Brands indicate flavour only. No affiliation or exact taste match.";
export const displayOption = (q, o) =>
  q.id === "last" && categoryExamples[o]
    ? o + " — " + categoryExamples[o]
    : q.id === "shelf"
      ? o
          .replace(/^Cola —/, "Cola (Diet Coke / Coke Zero-style) —")
          .replace(
            /^Citrus electrolyte —/,
            "Lemon-lime electrolyte (Sprite / 7UP-style) —",
          )
          .replace(
            /^Fruity energy —/,
            "Fruity energy (Red Bull Sugarfree-style) —",
          )
      : o;
export function questions(st) {
  const qs = [],
    add = (id, title, opts, extra = {}) =>
      qs.push({ id, title, opts, type: "single", seconds: 9, ...extra });
  add(
    "consent",
    "Help shape the next generation of drinks. Are you 18+ and willing to participate?",
    ["I am 18+ and agree to participate", "I do not agree / am under 18"],
    {
      seconds: 20,
      intro:
        "Estimated 3–5 minutes. Help us understand everyday choices and gaps in packaged drinks. This voluntary study is for adults living in India. Stop anytime. We ask about habits and preferences, with no name, email or phone requested.",
    },
  );
  add("region", "Where do you currently live?", [
    "Kolkata",
    "Delhi NCR",
    "Mumbai",
    "Bengaluru",
    "Hyderabad",
    "Pune",
    "Other urban India",
    "Rural India",
    "Outside India",
  ]);
  add("age", "Which age group are you in?", [
    "18–24",
    "25–34",
    "35–44",
    "45–54",
    "55+",
    "Prefer not to say",
  ]);
  add(
    "frequency",
    "In the last 7 days, how many ready-to-drink packaged beverages did you have?",
    ["None", "1", "2–3", "4–6", "7 or more"],
    {
      intro:
        "Count soft drinks, energy drinks, packaged juice, protein drinks and similar products. Exclude plain water, alcohol and homemade drinks.",
    },
  );
  add(
    "last",
    "What was the last packaged drink you bought for yourself?",
    [
      "Regular sugary soft drink",
      "Diet / zero-sugar soft drink",
      "Energy drink",
      "Sports / electrolyte drink",
      "Protein / dairy drink",
      "Fibre / prebiotic drink",
      "Packaged juice / tea / coffee",
      "Other",
      "I haven’t bought one in the past 30 days",
    ],
    {
      intro:
        "Choose the category of your most recent purchase. Familiar brands are examples only; select the category even if you bought a different brand.",
      seconds: 15,
    },
  );
  add("lastprice", "How much did you pay for that single bottle or can?", [
    "Under ₹30",
    "₹30–49",
    "₹50–69",
    "₹70–99",
    "₹100–125",
    "Over ₹125",
    "Don’t remember / not applicable",
  ]);
  add(
    "occasion",
    "When do you usually reach for a packaged drink?",
    [
      "With meals",
      "For refreshment or a treat",
      "While working or studying",
      "Before / after exercise",
      "While travelling or outdoors",
      "Socialising",
      "Other",
      "I rarely or never drink them",
    ],
    {
      type: "multi",
      max: 3,
      exclusive: ["I rarely or never drink them"],
      seconds: 13,
      intro: "Choose up to 3 situations.",
    },
  );
  add(
    "why",
    "What mattered most when you chose your last drink?",
    [
      "Taste / flavour",
      "Price / value",
      "Habit / familiar brand",
      "Convenience / availability",
      "Low sugar / calories",
      "Protein / other nutrition",
      "Energy / alertness",
      "Hydration",
      "Other",
      "Not applicable",
    ],
    {
      type: "multi",
      max: 2,
      exclusive: ["Not applicable"],
      seconds: 12,
      intro: "Choose up to 2 reasons.",
    },
  );
  add(
    "barriers",
    "Which problems have you personally experienced with packaged drinks in the past 30 days?",
    [
      "Too sweet or unpleasant aftertaste",
      "Too much sugar or calories for me",
      "Too expensive for what I get",
      "Not enough useful nutrition",
      "Unpleasant texture / heaviness",
      "Gas, bloating or other digestive discomfort",
      "Unclear ingredients or claims",
      "Hard to find a suitable drink",
      "Other",
      "None / haven’t consumed any",
    ],
    {
      type: "multi",
      max: 3,
      exclusive: ["None / haven’t consumed any"],
      seconds: 15,
      intro: "Choose up to 3. Select only things you have experienced.",
    },
  );
  const factors = [
    "I check the nutrition label before choosing a drink.",
    "I actively look for drinks with useful nutritional benefits.",
    "I try to limit the added sugar in my drinks.",
    "I compare ingredients when choosing between drinks.",
    "I compare prices before buying a drink.",
    "I switch brands if a similar drink costs less.",
    "I usually stick to drinks within my normal spending limit.",
    "Even a small price increase can change which drink I buy.",
  ];
  if (st.module === "choice") {
    for (let i = 0; i < 5; i++) {
      const t = i === 4 ? D.holdout : D.blocks[st.block][st.half * 4 + i];
      add("cbc" + i, `Which drink would you buy? · ${i + 1} of 5`, null, {
        type: "cbc",
        seconds: 25,
        profiles: st.positions[i].map((j) => ({ ...t[j], alt: j })),
        intro:
          "Hypothetical 250 ml fizzy drinks. No added sugar. Any protein comes from milk. If safely developed, choose with your own money." +
          referenceNote,
      });
    }
    for (let i = 0; i < 2; i++)
      add(
        (st.version === "v3.3" ? "priority" : "md") + i,
        st.version === "v3.3"
          ? `How important is each feature? · ${i + 1} of 2`
          : `Which matters most and least? · ${i + 1} of 2`,
        D.maxdiff[(st.md + i * 2) % 12],
        {
          type: st.version === "v3.3" ? "priority" : "maxdiff",
          seconds: st.version === "v3.3" ? 24 : 18,
          intro:
            st.version === "v3.3"
              ? "Rate each feature from 1 (low priority) to 5 (top priority). You can use a number more than once."
              : "Choose one most important and one least important feature.",
        },
      );
  }
  if (st.module === "motivation") {
    for (const i of st.factorOrder)
      add("f" + i, factors[i], ["1", "2", "3", "4", "5"], {
        type: "single",
        scale: true,
        seconds: 8,
        intro:
          "How much do you agree? 1 = Strongly disagree · 5 = Strongly agree",
      });
  }
  if (st.module === "pricing") {
    add(
      "wtp",
      "Would you buy this for ₹" + st.price + "?",
      [
        "Definitely would",
        "Probably would",
        "Might or might not",
        "Probably would not",
        "Definitely would not",
      ],
      {
        seconds: 20,
        intro:
          flavourLabels[st.concept] +
          " · 5 g milk-derived protein · 5 g soluble fibre · 30 mg caffeine · 250 ml · no added sugar. Hypothetical, not a real purchase." +
          referenceNote,
      },
    );
    add(
      "shelf",
      "Which would you pick from this shelf?",
      st.arm === 0
        ? [
            "Cola — ₹59 · 5g protein",
            "Fruity energy — ₹125 · 12g protein",
            "My usual drink / none",
          ]
        : [
            "Cola — ₹59 · 5g protein",
            "Citrus electrolyte — ₹" +
              (st.arm === 1 ? 99 : 109) +
              " · 8g protein",
            "Fruity energy — ₹125 · 12g protein",
            "My usual drink / none",
          ],
      {
        seconds: 24,
        intro:
          "All hypothetical 250 ml drinks have 5 g soluble fibre, no added sugar and milk-derived protein. Cola / citrus: 30 mg caffeine; energy: 60 mg. Lemon-lime includes electrolytes; others do not." +
          referenceNote,
      },
    );
    add(
      "sweetener",
      "If taste and price were identical, which sweetener would you prefer?",
      [
        "Conventional approved zero-sugar sweetener",
        "Stevia",
        "Monk fruit (if permitted)",
        "No preference",
        "I would avoid all",
        "Not familiar enough to say",
      ],
    );
    add("milk", "Would milk-derived protein affect whether you buy a drink?", [
      "No",
      "I prefer to avoid dairy",
      "I must avoid dairy",
      "Not sure",
    ]);
    add(
      "channel",
      "Where would you normally buy a packaged drink?",
      [
        "Local shop / kirana",
        "Supermarket",
        "Quick commerce",
        "Café / restaurant",
        "Gym / sports venue",
        "Online brand store",
        "Other",
        "I rarely buy them",
      ],
      {
        type: "multi",
        max: 2,
        exclusive: ["I rarely buy them"],
        seconds: 12,
        intro: "Choose up to 2.",
      },
    );
  }
  add(
    "unmet",
    "If you could change one thing about packaged drinks, what would it be?",
    null,
    {
      type: "text",
      optional: true,
      seconds: 15,
      intro: "Optional. One short sentence is plenty. No personal details.",
    },
  );

  return qs.filter(
    (x) =>
      st.answers.last !== qs[4].opts[8] || !["lastprice", "why"].includes(x.id),
  );
}
const range = (n) => Array.from({ length: n }, (_, i) => i);
function random(n) {
  const u = new Uint32Array(1),
    limit = 2 ** 32 - (2 ** 32 % n);
  do {
    crypto.getRandomValues(u);
  } while (u[0] >= limit);
  return u[0] % n;
}
function shuffle(n) {
  let a = range(n);
  for (let i = n - 1; i; i--) {
    let j = random(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const probabilities = { choice: 0.45, motivation: 0.3, pricing: 0.25 };
export function assign(source = "direct") {
  const r = random(100),
    module = r < 45 ? "choice" : r < 75 ? "motivation" : "pricing",
    arm = random(3);
  const s = {
    version: "v3.3",
    consentVersion: "2026-12-14",
    designVersion: D.version,
    id: crypto.randomUUID(),
    module,
    probability: probabilities[module],
    started: Date.now(),
    source,
    answers: {},
  };
  if (module === "choice")
    Object.assign(s, {
      block: random(36),
      half: random(2),
      md: random(12),
      positions: range(5).map(() => shuffle(3)),
    });
  if (module === "pricing")
    Object.assign(s, {
      arm,
      price: D.levels.price[random(5)],
      concept: D.levels.flavour[random(3)],
      shelfOrder: shuffle(arm ? 3 : 2),
    });
  if (module === "motivation") s.factorOrder = shuffle(8);
  return s;
}
const obj = (x) => !!x && Object.getPrototypeOf(x) === Object.prototype;
const keys = (x, k) =>
  obj(x) &&
  JSON.stringify(Object.keys(x).sort()) === JSON.stringify([...k].sort());
const index = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
const perm = (a, n) =>
  Array.isArray(a) &&
  a.length === n &&
  new Set(a).size === n &&
  a.every((x) => index(x, n));
export function valid(s, now = Date.now()) {
  if (
    !obj(s) ||
    !obj(s.answers) ||
    !["choice", "motivation", "pricing"].includes(s.module)
  )
    return false;
  const fields =
    s.module === "choice"
      ? ["block", "half", "md", "positions"]
      : s.module === "pricing"
        ? ["arm", "price", "concept", "shelfOrder"]
        : ["factorOrder"];
  if (
    !keys(s, [
      "version",
      "consentVersion",
      "designVersion",
      "id",
      "module",
      "probability",
      "started",
      "completed",
      "status",
      "source",
      "answers",
      ...fields,
    ])
  )
    return false;
  if (
    !["v3.2", "v3.3"].includes(s.version) ||
    s.status !== "complete" ||
    s.consentVersion !== "2026-12-14" ||
    s.designVersion !== D.version ||
    s.probability !== probabilities[s.module] ||
    typeof s.id !== "string" ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
      s.id,
    ) ||
    typeof s.source !== "string" ||
    !/^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/.test(s.source)
  )
    return false;
  if (
    !Number.isSafeInteger(s.started) ||
    !Number.isSafeInteger(s.completed) ||
    s.completed < s.started ||
    s.completed > now + 300000 ||
    s.started < now - 7 * 86400000
  )
    return false;
  if (
    s.module === "choice" &&
    !(
      index(s.block, 36) &&
      index(s.half, 2) &&
      index(s.md, 12) &&
      Array.isArray(s.positions) &&
      s.positions.length === 5 &&
      s.positions.every((a) => perm(a, 3))
    )
  )
    return false;
  if (s.module === "motivation" && !perm(s.factorOrder, 8)) return false;
  if (
    s.module === "pricing" &&
    !(
      index(s.arm, 3) &&
      D.levels.price.includes(s.price) &&
      D.levels.flavour.includes(s.concept) &&
      perm(s.shelfOrder, s.arm ? 3 : 2)
    )
  )
    return false;
  const a = s.answers,
    qs = questions(s);
  if (
    !keys(a, [
      ...qs.map((x) => x.id),
      ...(a.last === qs[4].opts[8] ? ["lastprice", "why"] : []),
    ]) ||
    a.consent !== qs[0].opts[0] ||
    a.region === "Outside India"
  )
    return false;
  if (
    a.last === qs[4].opts[8] &&
    (a.lastprice !== "NA" ||
      !Array.isArray(a.why) ||
      a.why.length !== 1 ||
      a.why[0] !== "Not applicable")
  )
    return false;
  return qs.every(({ id, type, opts, max, exclusive }) => {
    const v = a[id];
    if (type === "text")
      return (
        typeof v === "string" &&
        v.length <= 280 &&
        !/^\s*[=+@-]/u.test(v) &&
        !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)
      );
    if (type === "cbc") return index(v, 4);
    if (type === "priority")
      return (
        keys(v, opts) &&
        opts.every((o) => Number.isInteger(v[o]) && v[o] >= 1 && v[o] <= 5)
      );
    if (type === "maxdiff")
      return (
        keys(v, ["best", "worst"]) &&
        v.best !== v.worst &&
        opts.includes(v.best) &&
        opts.includes(v.worst)
      );
    if (type === "multi")
      return (
        Array.isArray(v) &&
        v.length > 0 &&
        v.length <= max &&
        new Set(v).size === v.length &&
        v.every(
          (o) => opts.includes(o) && (v.length === 1 || !exclusive.includes(o)),
        )
      );
    return opts.includes(v);
  });
}
