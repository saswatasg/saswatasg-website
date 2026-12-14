import {
  questions,
  assign,
  displayOption,
  flavourLabels,
  valid,
} from "./schema.js";
const $ = (id) => document.getElementById(id),
  main = $("main");
const preview =
  location.hostname !== "saswatasg.com" ||
  new URLSearchParams(location.search).has("preview");
const key = "fn32" + (preview ? "preview" : "live");
const demo = preview ? "Preview only · No answers sent. " : "";
$("notice").textContent = demo;
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
function storage(method, value) {
  try {
    return localStorage[method](key, value);
  } catch {
    $("notice").textContent =
      demo + "Local storage unavailable. Keep this tab open.";
  }
}
let session,
  i = 0,
  busy = false;
const save = () =>
  session && storage("setItem", JSON.stringify({ session, i }));
const source = new URLSearchParams(location.search).get("src") || "direct";
const common = questions({ answers: {} }),
  consent = common[0].opts[0],
  noBuy = common[4].opts[8];
function show(title, body, progress = "") {
  $("progress").textContent = progress;
  main.innerHTML = '<h1 tabindex="-1">' + esc(title) + "</h1>" + body;
  main.firstChild.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function end() {
  storage("removeItem");
  session = null;
  show("Thank you.", "<p>No answers were submitted.</p>");
}
function finish(id) {
  storage("setItem", JSON.stringify({ done: id }));
  $("bar").style.width = "100%";
  show(
    preview ? "Preview complete" : "Thank you for your time.",
    preview
      ? "<p>No answers were sent.</p>"
      : '<p>Your response has been recorded. Keep this reference to request deletion from saswatasg@gmail.com.</p><code style="overflow-wrap:anywhere">' +
          esc(id) +
          "</code>",
    "Complete",
  );
  if (preview) {
    main.insertAdjacentHTML(
      "beforeend",
      '<button class="primary" id="restart">Try another preview</button>',
    );
    $("restart").onclick = start;
  }
}
function start() {
  i = 0;
  session = null;
  storage("removeItem");
  $("bar").style.width = "0%";
  show(
    common[0].title,
    "<p>" +
      common[0].intro +
      '</p><p>After you agree, a draft stays on this device where possible. Only submitted answers go to a private Google Sheet for aggregate research. Some people make product choices and select both most and least important features.</p><details><summary>Privacy, withdrawal and contact</summary>Study owner Saswata Subhra Sengupta and authorized researchers can access answers, broad age and region, random ID, assignment, timing and recruitment source for up to 12 months. Hosting providers may log IP addresses. No marketing. Reset any unfinished draft here. For questions or deletion, email <a href="mailto:saswatasg@gmail.com">saswatasg@gmail.com</a> with your reference. Aggregated results cannot be withdrawn.</details><button id="agree" class="choice">' +
      consent +
      '</button><button class="choice" id="decline">' +
      common[0].opts[1] +
      "</button>",
    "1 / up to 18 · ~3–5 min",
  );
  $("agree").onclick = () => {
    session = assign(
      /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/.test(source) ? source : "direct",
    );
    session.answers.consent = consent;
    i = 1;
    save();
    render();
  };
  $("decline").onclick = end;
}
function render() {
  const a = session.answers,
    qs = questions(session),
    x = qs[i],
    v = a[x.id],
    t = qs.slice(i).reduce((n, q) => n + q.seconds, 0);
  const label =
    x.type === "text"
      ? "Final thought"
      : common.some((q) => q.id === x.id)
        ? "Everyday drinks"
        : "Your preferences";
  $("bar").style.width = (100 * i) / qs.length + "%";
  show(
    x.title,
    (x.intro ? "<p>" + esc(x.intro) + "</p>" : "") +
      '<div id="options"></div><footer><button class="secondary" id="back">Back</button><button class="primary" id="next">Continue</button></footer><p role="alert" id="error"></p><button class="secondary" id="reset">Reset draft</button>',
    i +
      1 +
      " / " +
      qs.length +
      " · ~" +
      (t >= 60 ? Math.ceil(t / 60) + " min" : t + " sec") +
      " left",
  );
  main.insertAdjacentHTML(
    "afterbegin",
    '<div class="label">' + label + "</div>",
  );
  const box = $("options"),
    next = $("next"),
    buttons = [];
  function option(html, active, choose, attr = "choice", name) {
    const b = document.createElement("button");
    b.className = attr;
    b.innerHTML = html;
    if (name) b.setAttribute("aria-label", name);
    b.onclick = () => {
      if (!busy) {
        choose();
        if (session) {
          save();
          refresh();
        }
      }
    };
    buttons.push([b, active]);
    box.append(b);
  }
  function refresh() {
    for (const [b, test] of buttons) {
      b.classList.toggle("on", test());
      b.setAttribute("aria-pressed", test());
    }
    const z = a[x.id];
    next.disabled =
      x.type === "text"
        ? false
        : x.type === "multi"
          ? !z?.length
          : x.type === "maxdiff"
            ? !(z?.best && z?.worst)
            : z === undefined;
    if (x.type === "text")
      next.textContent = preview
        ? "Finish preview"
        : z
          ? "Submit answers"
          : "Skip and submit";
    if (x.type === "multi")
      $("count").textContent = (z?.length || 0) + " / " + x.max + " selected";
  }
  if (x.type === "text") {
    box.innerHTML =
      '<label for="text">Optional · 280 characters</label><textarea id="text" maxlength="280"></textarea>';
    $("text").value = v || "";
    $("text").oninput = (e) => {
      a.unmet = e.target.value;
      save();
      refresh();
    };
  } else if (x.type === "cbc") {
    box.className = "cards";
    for (const p of x.profiles)
      option(
        "<strong>" +
          flavourLabels[p.flavour] +
          '</strong><span class="price">₹' +
          p.price +
          "</span><span>" +
          p.protein +
          " g protein</span><span>" +
          p.fibre +
          " g soluble fibre</span><span>" +
          p.caffeine +
          " mg caffeine</span><span>" +
          (p.extra === "None" ? "No extras" : p.extra) +
          "</span>",
        () => a[x.id] === p.alt,
        () => (a[x.id] = p.alt),
      );
    option(
      "My usual drink / none of these",
      () => a[x.id] === 3,
      () => (a[x.id] = 3),
    );
    box.lastChild.style.cssText =
      "grid-column:1/-1;display:block;min-height:48px";
  } else if (x.type === "maxdiff") {
    box.className = "matrix";
    box.innerHTML = "<b>Feature</b><b>Most</b><b>Least</b>";
    for (const o of x.opts) {
      box.insertAdjacentHTML("beforeend", "<span>" + esc(o) + "</span>");
      for (const k of ["best", "worst"]) {
        const word = k === "best" ? "Most" : "Least";
        option(
          word,
          () => a[x.id]?.[k] === o,
          () => {
            const z = (a[x.id] ??= {}),
              other = k === "best" ? "worst" : "best";
            if (z[other] === o) delete z[other];
            z[k] = o;
          },
          "",
          word + " important, " + o,
        );
      }
    }
  } else if (x.type === "multi") {
    for (const o of x.opts)
      option(
        esc(o),
        () => !!a[x.id]?.includes(o),
        () => {
          const old = a[x.id] || [],
            rest = old.filter((y) => !x.exclusive.includes(y));
          if (old.includes(o)) a[x.id] = old.filter((y) => y !== o);
          else if (x.exclusive.includes(o)) a[x.id] = [o];
          else if (rest.length < x.max) a[x.id] = [...rest, o];
        },
      );
    box.insertAdjacentHTML(
      "beforeend",
      '<small id="count" role="status"></small>',
    );
  } else {
    const opts =
      x.id === "shelf"
        ? [...session.shelfOrder.map((j) => x.opts[j]), x.opts.at(-1)]
        : x.opts;
    for (const o of opts) {
      const text = x.scale
        ? o +
          " · " +
          [
            "Strongly disagree",
            "Disagree",
            "Neither agree nor disagree",
            "Agree",
            "Strongly agree",
          ][+o - 1]
        : displayOption(x, o);
      option(
        esc(text).replace(" — ", "<small>") +
          (text.includes(" — ") ? "</small>" : ""),
        () => a[x.id] === o,
        () => {
          if (x.id === "region" && o === "Outside India") {
            end();
            return;
          }
          if (x.id === "last" && o !== a.last) {
            delete a.lastprice;
            delete a.why;
            if (o === noBuy) {
              a.lastprice = "NA";
              a.why = ["Not applicable"];
            }
          }
          a[x.id] = o;
        },
      );
    }
  }
  refresh();
  $("reset").onclick = () => {
    if (confirm("Discard this draft and start again?")) start();
  };
  $("back").onclick = () => {
    if (i === 1) {
      if (confirm("Withdraw and clear this draft?")) end();
      return;
    }
    i--;
    save();
    render();
  };
  next.onclick = () => {
    if (next.disabled || busy) return;
    if (x.type === "text") {
      a.unmet = (a.unmet || "").trim();
      submit();
    } else {
      i++;
      save();
      render();
    }
  };
}
async function submit() {
  if (busy) return;
  if (/^[=+@-]/.test(session.answers.unmet)) {
    $("error").textContent = "Please start your comment with a word.";
    return;
  }
  session.completed ??= Date.now();
  session.status = "complete";
  if (!valid(session)) {
    $("error").textContent =
      "Draft expired or incomplete. Please reset your draft.";
    return;
  }
  save();
  busy = true;
  show(
    preview ? "Checking preview…" : "Saving…",
    '<p role="alert" id="message"></p><button class="primary" hidden id="retry">Retry submission</button>',
  );
  try {
    if (!preview) {
      const r = await fetch("/api/research/beverage-study/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(session),
        signal: AbortSignal.timeout(24000),
      });
      const reply = await r.json();
      if (!r.ok || reply.ok !== true || reply.id !== session.id) throw Error();
    }
    finish(session.id);
  } catch {
    $("message").textContent =
      "Saving has not been confirmed. Keep this tab open and retry with the same answers.";
    $("retry").hidden = false;
    $("retry").onclick = submit;
  } finally {
    busy = false;
  }
}
let draft;
try {
  draft = JSON.parse(storage("getItem"));
} catch {}
if (draft?.session?.started < Date.now() - 7 * 86400000) {
  storage("removeItem");
  draft = null;
}
if (draft?.done && !preview) finish(draft.done);
else if (draft?.session?.completed) {
  session = draft.session;
  show(
    "Check submission",
    '<p>Confirmation is pending. Retry using the same reference.</p><button id="retry" class="primary">Retry submission</button>',
  );
  $("retry").onclick = submit;
} else if (draft?.session?.started > Date.now() - 6 * 86400000) {
  show(
    "Welcome back",
    '<p>Continue your study on this device.</p><button id="resume" class="primary">Resume</button> <button id="reset" class="secondary">Reset draft</button>',
  );
  $("resume").onclick = () => {
    session = draft.session;
    i = draft.i;
    render();
  };
  $("reset").onclick = () => {
    if (confirm("Clear this draft?")) start();
  };
} else start();
