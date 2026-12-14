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
function finish(id, preference = "", test = false) {
  storage("setItem", JSON.stringify({ done: id, preference, test }));
  progress(1);
  show(
    "Thank you for helping me get this right.",
    `<p>When I started this project, I had a few ideas about what was missing from the drinks shelf. I’d much rather hear what you actually reach for. Thank you for taking the time to tell me.</p>
    <p class="signature">Saswata</p>
    ${preview ? "<p>Preview complete. No answers were sent.</p>" : '<details><summary>Your survey is saved · View reference</summary>To request deletion, email <a href="mailto:saswatasg@gmail.com">saswatasg@gmail.com</a> with this reference.<br><code style="overflow-wrap:anywhere">' + esc(id) + "</code></details>"}
    <section id="followup"></section>`,
    "Complete",
  );
  offerSignup(id, preference, test);
  if (preview) {
    main.insertAdjacentHTML(
      "beforeend",
      '<button class="primary" id="restart">Try another preview</button>',
    );
    $("restart").onclick = start;
  }
}
function progress(fraction) {
  $("bar").style.transform = "scaleX(" + fraction + ")";
}
const arrow =
  '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 10h15M10 3l7 7-7 7"/></svg>';
function start() {
  i = 0;
  session = null;
  storage("removeItem");
  progress(0);
  $("progress").textContent = "1 / up to 18 · 3–5 min";
  main.innerHTML = `<section class="opening">
    <div class="visual"></div>
    <div class="copy">
      <h1 tabindex="-1">What does India drink?</h1>
      <p>Tell us what you pick from the drinks shelf and what you wish you could find there. Rarely buy packaged drinks? You can take part too.</p>
      <p class="terms">For adults living in India. You can stop at any time. No contact details are needed. After the survey, you can choose to hear from us.</p>
      <details><summary>Privacy and study details</summary>
      We ask about habits and preferences. Some people rate the priority of drink features. A draft stays on this device where possible. Reset it anytime before submission. Only submitted answers go to a private Google Sheet for aggregate research.
      Saswata Subhra Sengupta and authorized researchers can access answers, broad age and region, random ID, assignment, timing and recruitment source for up to 12 months. Hosting providers may log IP addresses. Survey answers are never used to sign you up. Optional email signups are stored separately. To request deletion, email <a href="mailto:saswatasg@gmail.com">saswatasg@gmail.com</a> with your reference. Aggregated results cannot be withdrawn.</details>

      <button id="agree">${consent} ${arrow}</button>
      <button id="decline">${common[0].opts[1]}</button>
    </div></section>`;
  main.querySelector(".visual").append($("art").content.cloneNode(true));
  for (const [group, shape, n] of [
    ["flutes", "rib", 21],
    ["rays", "tick", 60],
  ]) {
    for (let j = 0; j < n; j++)
      $(group).insertAdjacentHTML(
        "beforeend",
        `<use href="#${shape}" transform="rotate(${(360 * j) / n})"/>`,
      );
  }
  main.querySelector("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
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
  const auto = x.type === "single" || x.type === "cbc";
  const parts = x.title.split("? · ");
  const help = x.scale
    ? "How much do you agree?"
    : x.id === "last" || x.type === "multi"
      ? ""
      : x.id === "frequency"
        ? "Exclude plain water, alcohol and homemade drinks."
        : x.type === "cbc"
          ? "Hypothetical 250 ml drinks with no added sugar. Any protein comes from milk. Choose as if spending your own money. Brands describe flavour only."
          : x.intro;
  progress(i / qs.length);
  show(
    parts.length === 2 ? parts[0] + "?" : x.title,
    (help ? "<p>" + esc(help) + "</p>" : "") +
      '<div id="options"></div><footer' +
      (auto ? " hidden" : "") +
      ">" +
      (x.type === "multi" ? '<span id="count" role="status"></span>' : "") +
      '<button class="primary" id="next">Continue</button></footer><p role="alert" id="error"></p>',
    i +
      1 +
      " / " +
      qs.length +
      " · ~" +
      (t >= 60 ? Math.ceil(t / 60) + " min" : t + " sec") +
      " left",
  );
  const instruction = parts[1]
    ? (x.type === "cbc"
        ? "Choice "
        : x.type === "priority"
          ? "Set "
          : "Pair ") + parts[1]
    : x.id === "last"
      ? "Pick the closest match"
      : x.type === "multi"
        ? "Choose up to " + x.max
        : auto
          ? "Pick one to continue"
          : "";
  main.insertAdjacentHTML(
    "afterbegin",
    `<nav><button id="back" aria-label="Back">${arrow}Back</button><span>${instruction}</span><button id="reset" aria-label="Reset draft">Reset</button></nav>`,
  );
  let advancing = false;
  const box = $("options"),
    next = $("next"),
    buttons = [];
  if (["region", "age", "lastprice"].includes(x.id)) box.className = "short";
  if (x.type === "multi") box.className = "short multi";
  if (x.id === "last") box.className = "short last";
  function option(html, active, choose, attr = "choice", name) {
    const b = document.createElement("button");
    b.className = attr;
    b.innerHTML = html;
    if (name) b.setAttribute("aria-label", name);
    b.onclick = () => {
      if (!busy && !advancing && b.isConnected) {
        choose();
        if (session) {
          save();
          refresh();
          if (auto) {
            advancing = true;
            // Keep the selected row under the pointer until a second tap has passed.
            setTimeout(() => {
              if (box.isConnected) advance();
            }, 230);
          }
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
    if (x.type === "priority")
      $("rated").textContent =
        x.opts.filter((o) => z?.[o]).length + " of 5 rated";
    next.disabled =
      x.type === "text"
        ? false
        : x.type === "multi"
          ? !z?.length
          : x.type === "priority"
            ? !x.opts.every((o) => z?.[o])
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
    box.className = "text";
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
        `<div><strong>${esc(p.flavour)}</strong><small>${esc(flavourLabels[p.flavour].split(" · ")[1])}</small></div>
        <span class="price">₹${p.price}</span>
        <div class="spec"><span>${p.protein} g protein</span><span>${p.fibre} g soluble fibre</span><span>${p.caffeine} mg caffeine</span><span>${esc(p.extra === "None" ? "No extras" : p.extra)}</span></div>`,
        () => a[x.id] === p.alt,
        () => (a[x.id] = p.alt),
      );
    option(
      "My usual drink / none of these",
      () => a[x.id] === 3,
      () => (a[x.id] = 3),
    );
  } else if (x.type === "priority") {
    box.className = "ratings";
    for (const feature of x.opts) {
      const group = document.createElement("fieldset");
      group.innerHTML = "<legend>" + esc(feature) + "</legend>";
      box.append(group);
      for (let n = 1; n <= 5; n++) {
        option(
          String(n),
          () => a[x.id]?.[feature] === n,
          () => {
            (a[x.id] ??= {})[feature] = n;
          },
          "score",
          feature + ", " + n + " of 5",
        );
        group.append(box.lastElementChild);
      }
    }
    next.insertAdjacentHTML(
      "beforebegin",
      '<span id="rated" role="status"></span>',
    );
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
          else {
            $("error").textContent = "Deselect one to change your choices.";
            return;
          }
          $("error").textContent = "";
        },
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
        "<span>" +
          esc(text).replace(" — ", "<small>") +
          (text.includes(" — ") ? "</small>" : "") +
          "</span>",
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
    if (advancing) return;
    if (confirm("Discard this draft and start again?")) start();
  };
  $("back").onclick = () => {
    if (advancing) return;
    if (i === 1) {
      if (confirm("Withdraw and clear this draft?")) end();
      return;
    }
    i--;
    save();
    render();
  };
  if (!auto) next.onclick = advance;
  function advance() {
    if (next.disabled || busy || !box.isConnected) return;
    if (x.type === "text") {
      a.unmet = (a.unmet || "").trim();
      submit();
    } else {
      i++;
      save();
      render();
    }
  }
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
    finish(session.id, "", session.source === "fieldnotesQA");
    if (Element.prototype.animate) requestAnimationFrame(celebrate);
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
if (draft?.done && !preview) finish(draft.done, draft.preference, draft.test);
else if (draft?.session?.completed) {
  session = draft.session;
  show(
    "Check submission",
    '<p>Confirmation is pending. Retry using the same reference.</p><button id="retry" class="primary">Retry submission</button>',
  );
  $("retry").onclick = submit;
} else if (draft?.session?.started > Date.now() - 6 * 86400000) {
  show(
    "Continue your survey?",
    '<p>Your previous answers are on this device.</p><button id="resume" class="primary">Resume</button> <button id="reset" class="secondary">Reset draft</button>',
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

function celebrate() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const palette = ["#17735a", "#ef7956", "#ebaf2d", "#669da2", "#ec9aab"];
  for (let j = 0; j < 64; j++) {
    const chip = document.createElement("i");
    chip.setAttribute("aria-hidden", "true");
    chip.className = "confetti";
    const side = j % 2 ? 1 : -1;
    chip.style.cssText =
      "position:fixed;z-index:2;pointer-events:none;left:" +
      (side === 1 ? 0 : 99) +
      "%;top:58%;width:7px;height:12px;border-radius:2px;background:" +
      palette[j % 5];
    document.body.append(chip);
    const dx = side * (12 + Math.random() * 65),
      v = 90 + Math.random() * 110;
    const frames = Array.from({ length: 31 }, (_, i) => {
      const t = i / 30;
      return {
        transform:
          "translate(" +
          dx * (1 - (1 - t) ** 2) +
          "vw," +
          (t * (v + 49) * t - v * t) +
          "vh) rotate(" +
          t * 800 * side +
          "deg) rotateY(" +
          t * 990 +
          "deg)",
        opacity: Math.min(1, (1 - t) * 5),
      };
    });
    chip.animate(frames, {
      duration: 1300 + Math.random() * 750,
      delay: Math.random() * 160,
      fill: "both",
    }).onfinish = () => chip.remove();
  }
}

function offerSignup(id, preference, test) {
  const panel = $("followup");
  const remember = (choice) =>
    storage("setItem", JSON.stringify({ done: id, preference: choice, test }));
  function done(choice) {
    remember(choice);
    panel.innerHTML =
      '<p tabindex="-1" role="status">' +
      (choice === "joined"
        ? 'You’re on the list. I’ll only email you about what you selected. To unsubscribe, email <a href="mailto:saswatasg@gmail.com">saswatasg@gmail.com</a>.'
        : "You’re all done. You can close this page.") +
      "</p>";
    panel.firstChild.focus();
  }
  if (preference === "joined" || preference === "declined") {
    done(preference);
    return;
  }
  panel.innerHTML = `<h2>Would you like to hear what happens next?</h2>
 <p>If we develop a drink and it’s ready for sampling, I’d love to invite people who helped shape it first. You can also follow the project by email.</p>
 <div id="invitation"><button class="primary" id="interested">Choose what to hear about</button><button id="declineContact">No thanks</button></div>`;
  $("declineContact").onclick = () => done("declined");
  $("interested").onclick = () => {
    $("invitation").innerHTML =
      `<form id="signup" method="post" autocomplete="off">
    <fieldset><legend>Email me about</legend>
    <label><input type="checkbox" id="updates">Project updates</label>
    <label><input type="checkbox" id="sampling">Early sampling invitations, if available</label></fieldset>
    <label>Email address<input type="email" id="email" autocomplete="email" required maxlength="254" placeholder="you@example.com"></label>
    <label>First name (optional)<input type="text" id="firstName" autocomplete="given-name" maxlength="60"></label>
    <small>By signing up, you agree to emails from Saswata Subhra Sengupta about the topics you select. Your details stay private, separate from your answers, for up to 12 months. Email <a href="mailto:saswatasg@gmail.com">saswatasg@gmail.com</a> to unsubscribe or request deletion. Signing up doesn’t guarantee a sample.</small>
    <p id="contactError" role="alert"></p>
    <button class="primary" id="join">${preview ? "Preview signup" : "Sign me up"}</button>
    <button type="button" id="cancelJoin">No thanks</button>
   </form>`;
    $("updates").focus();
    $("signup").scrollIntoView({ block: "nearest" });
    $("cancelJoin").onclick = () => done("declined");
    let pending = null,
      sending = false;
    $("signup").onsubmit = async (event) => {
      event.preventDefault();
      if (sending) return;
      const error = $("contactError");
      const fail = (message) => {
        error.textContent = message;
        error.scrollIntoView({ block: "nearest" });
      };
      if (!pending) {
        const updates = $("updates").checked,
          sampling = $("sampling").checked;
        if (!updates && !sampling)
          return fail("Select at least one topic, or choose No thanks.");
        const name = $("firstName").value.trim(),
          email = $("email").value.trim();
        if (name && !/^\p{L}[\p{L}\p{M} .’'-]*$/u.test(name))
          return fail("Check your first name or leave it blank.");
        if (preview) {
          panel.innerHTML =
            '<p role="status">Preview only. No contact details were sent.</p>';
          return;
        }
        pending = {
          kind: "signup",
          consent: true,
          consentVersion: "contact-1",
          id: crypto.randomUUID(),
          updates,
          sampling,
          email,
          name,
          test: !!test,
        };
      }
      sending = true;
      const form = $("signup");
      const lock = (value) =>
        form
          .querySelectorAll("button,input")
          .forEach((el) => (el.disabled = value));
      lock(true);
      $("join").textContent = "Saving…";
      error.textContent = "";
      try {
        const r = await fetch("/api/research/beverage-study/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(pending),
          signal: AbortSignal.timeout(24000),
        });
        if (r.status === 422) {
          pending = null;
          lock(false);
          $("join").textContent = "Sign me up";
          fail("Please check your email address and first name.");
          return;
        }
        const result = await r.json();
        if (!r.ok || result.ok !== true || result.id !== pending.id)
          throw Error();
        done("joined");
      } catch {
        $("join").disabled = false;
        $("join").textContent = "Retry signup";
        fail(
          "Your survey is saved. Email signup hasn’t been confirmed. Retry here, or email saswatasg@gmail.com to check or withdraw.",
        );
      } finally {
        sending = false;
      }
    };
  };
}
