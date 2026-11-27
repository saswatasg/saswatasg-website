# Adda — illustrated Bengali journal

Updated 9 October 2026. Adda is visually distinct from Workbench. It shares predictable navigation, keyboard behavior, page hierarchy and reliable utilities, rather than Workbench's neo-brutalist geometry.

## Foundations

| Token      | Value   | Use                                        |
| ---------- | ------- | ------------------------------------------ |
| Paper      | #F7F0E6 | Main canvas                                |
| Surface    | #FCF8F0 | Navigation, forms, light objects           |
| Ink        | #342D44 | Primary text                               |
| Mulberry   | #8F3F55 | Primary buttons, selected states, emphasis |
| Indigo     | #343955 | Cinema, footer, dark surfaces              |
| Turmeric   | #CF9A48 | Decorative sunlight and small accents      |
| Eucalyptus | #DFE6DB | Photography and conversation surfaces      |
| Rose       | #EAD4D0 | Personal content and closing invitation    |
| Lilac      | #E8E2ED | Writing and reflection                     |

The final `adda-system.css` explicitly owns both legacy `--paper/--ink/--accent` and Adda-specific tokens. Body copy is muted plum #65576A. Gold is primarily decorative, not white-text button fill.

## Forms and components

Major panels use 28–40px corners, topic scenes 32–48px, inputs 14px, buttons pill corners, and portraits circles. Boundaries are 1px translucent ink; elevation is soft and diffuse. Book spines retain asymmetric 12px/26px corners. No heavy black outlines or hard offset shadows in Adda.

Serif headings and prose use Georgia. Controls and labels use Inter. Bengali wordmark, captions and place note use locally hosted Noto Serif Bengali. English navigation remains explicit and understandable.

Header retains 68px desktop / 64px compact height and the shared home/menu/switch mechanics. Its light rounded surface, mulberry selection and muted hover belong to Adda. Inner pages share breadcrumb, title, short introduction, a relevant original scene and closing invitation. Galleries, manuscript previews, film experiments, About and contact are scoped to this theme. Calendar/chat portals are themed through data-world while preserving their behavior.

## Graphic direction and provenance

Original SVG compositions: alpana-inspired portrait ring, riverboat with stitched hull, arched window with landscape, open manuscript and pencil, cinema projector and tea conversation. Existing user-supplied Kolkata skyline and language-pattern assets are retained. Existing owl, flower and fish graphics are harmonized to the new palette.

Research references (inspiration; images are not copied into the website):

- [D’source — Alpana](https://www.dsource.in/resource/rangoli/types-rangolis/alpana): motif vocabulary.
- [V&A — Kantha](https://www.vam.ac.uk/articles/kantha-a-south-asian-quilting-tradition): stitched rhythm and textile context.
- [Bengal Patachitra — About](https://bengalpatachitra.com/about/): narrative scroll composition.
- [National Museum — Bengal in Frames](https://nationalmuseumindia.gov.in/uploads/events/1612263408_Bengal%20On%20Frames%20-%2014.3%20MB.pdf): broader visual reference.

These are contemporary illustrative interpretations, not claims of traditional artisan authorship. Gallery graphics remain labeled as placeholders; manuscript titles and publication details are not invented.

## Motion

Slow alpana rotation (100s), boat sway (16s), floating flowers/objects (12–16s), steam drift (7s), editorial reveals (1.1s), route entrance (0.8s). Pointer response is subtle and restricted to fine pointers. Text remains static within moving compositions. Reduced motion disables ambient movement and navigation morphing.

Explicit world switches use native View Transitions: match measured navigation, title, portrait/art, introduction, note and exploration surfaces. Keep the outgoing snapshot while lazy destination content and portraits become ready. Destination entrance fades are suppressed during capture. The switch is choreographed over 1.8s on desktop and 1.6s on mobile: a circular ink reveal from the navigation, a lifting/turning portrait, skewed letter reveals, folded paper introductions and a delayed floating note. Original vector scenery blooms in three separately animated layers: concentric rings, 24 alpana-inspired petals on entry to Adda or rectangular rays on entry to Workbench, and scattered dots or triangular fragments. The two directions turn in opposite directions and use their destination palette. Decorative layers are noninteractive, hidden from accessibility and removed at completion. Existing scroll/page memory remains intact. Browsers without native support keep a temporary noninteractive view until the destination is ready, then use a paper sweep and the vector bloom; they do not get equivalent element interpolation. Never await animation frames within the native update callback, because painting can be suspended during capture.

## Boundaries

Workbench's normal visuals remain unchanged. The split entrance remains unchanged and is a later design task. Adda content completeness still depends on original photographs, confirmed book metadata and personal film reflections.
