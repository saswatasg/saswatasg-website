export const credentialFolder =
  "https://drive.google.com/drive/folders/10Weu4lo2TUPm6WDg6K_midsqgzlGieyC";
const drive = (id) => `https://drive.google.com/file/d/${id}/view`;
const courses = [
  ["Claude 101", "https://verify.skilljar.com/c/4q4uxeondy9i", "May 2026"],
  ["Claude Code 101", "https://verify.skilljar.com/c/6mhstnomr37h", "May 2026"],
  ["Claude Code in Action", drive("1FHD1CQFxMx9Zq3SroetiphFYV4k6VY_7")],
  ["Claude with the Anthropic API", drive("1eH7_7Jlkchlhfm2zNvprrpFkAcPdtX5f")],
  [
    "Introduction to Model Context Protocol",
    drive("1aOMFhJueNsI5eKxu2T2TsJSo_bfs-8a9"),
  ],
  [
    "Model Context Protocol: Advanced Topics",
    drive("1oPPFQ2k2x-AgZF--ClSJn3V3bv1GiNfK"),
  ],
  ["Introduction to Agent Skills", drive("1I6TbCpJcZSpGxdBqPZxkOIdY6LaFslhI")],
  ["Introduction to Subagents", drive("1TOQPvJ8PGEPJJh8dJsNWH6nUsAQ5Trqa")],
  ["Claude Platform 101", drive("1VqyduHFHO0YJMJnCCb5fPC-ff0EvIvM3")],
  ["Introduction to Claude Cowork", drive("1KHS81kEISWLs3ANbd4oIrYK79aS8Cr5P")],
  ["Claude with Amazon Bedrock", drive("1qTZg0ekWb97RtP5bl13106CBJIXF0RKb")],
  ["Claude with Google Vertex AI", drive("1Cpdp65TZzpaEP_HWakPpJjqb7ID5321Z")],
  [
    "AI Fluency: Framework & Foundations",
    drive("10oh19MKgW6MadXswzC0LJBF33VOiRdSx"),
  ],
  [
    "AI Fluency: AI Capabilities & Limitations",
    drive("1iE4cssM6UX3Ul1CPLFYcJxgwxEO0Yg82"),
  ],
  ["AI Fluency for Builders"],
  ["AI Fluency for Students"],
  ["AI Fluency for Educators"],
  ["AI Fluency for Nonprofits"],
  ["AI Fluency for Small Businesses"],
  [
    "Teaching the AI Fluency Framework",
    drive("1BB2EmBUkNdovx63R79C7TCzhwdSCtY0V"),
  ],
];
export const credentials = [
  ...courses.map(([title, url, issued]) => ({
    title,
    url: url || credentialFolder,
    evidenceLabel: url ? "View certificate" : "Evidence folder",
    issuer: "Anthropic Academy",
    kind: "Course completion",
    issued: issued || "2026",
  })),
  {
    title: "Google Analytics Certification (2026)",
    issuer: "Google Skillshop",
    kind: "Certification",
    issued: "1 Sep 2026",
    expires: "1 Sep 2027",
    id: "192905716",
    url: drive("1p0qxXdvO27znLTcpTwzbCFmVSvGO515E"),
  },
  {
    title: "AI-Powered Performance Ads Certification",
    issuer: "Google Skillshop",
    kind: "Certification",
    issued: "1 Sep 2026",
    expires: "1 Sep 2027",
    id: "192945193",
    url: drive("1xEkKjHla81nON-VB8t8ebRShgkLBqDEo"),
  },
  {
    title: "Conversion Optimization Certification Exam",
    issuer: "Google Skillshop",
    kind: "Certification",
    issued: "1 Sep 2026",
    expires: "1 Sep 2027",
    id: "192906830",
    url: drive("1w6z4LSB2PXMZBH2E1Xld3ZttvWmWHOa3"),
  },
  {
    title: "Zoho CRM for Administrators",
    issuer: "Zoho",
    kind: "Training completion",
    issued: "26–30 May 2025",
    url: drive("1vCeQMXlxl2d6w6ti3iGFMx8q3wipkOsR"),
  },
];
