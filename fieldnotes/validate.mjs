import { valid } from "../public/research/beverage-study/schema.js";
import { readFileSync } from "node:fs";
const rows = JSON.parse(readFileSync(0, "utf8"));
console.log(JSON.stringify(rows.map(([s, time]) => valid(s, time))));
