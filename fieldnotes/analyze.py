"""Private V3.2/V3.3 survey export only. Use a fresh directory for every run."""

import argparse, subprocess, re
from ordinal import polychoric
from audit import D, base, encode, matrix, json, pd, np, Path
from scipy.special import softmax, logsumexp
from scipy.optimize import minimize
from scipy.stats import chi2, binomtest
from sklearn.isotonic import IsotonicRegression
from sklearn.metrics import silhouette_score, adjusted_rand_score
from sklearn.cluster import KMeans, AgglomerativeClustering
from sklearn.preprocessing import StandardScaler
from factor_analyzer import FactorAnalyzer, calculate_kmo, calculate_bartlett_sphericity

parser = argparse.ArgumentParser()
parser.add_argument("csv")
parser.add_argument("--out", required=True, type=Path)
parser.add_argument("--exclude-fast", action="store_true")
parser.add_argument(
    "--cluster", action="store_true", help="Only after factor validation"
)
args = parser.parse_args()
out = args.out.resolve()
if base.parent in [out, *out.parents]:
    raise SystemExit("Keep exports outside the repository")
out.mkdir(mode=0o700, exist_ok=False)
raw = pd.read_csv(args.csv, dtype=str, keep_default_na=False)
pending = []
log = []
rows = []
seen = set()
for i, r in raw.iterrows():
    try:
        s = json.loads(r.payload_json)
        if (
            s.pop("test_flag") is not False
            or s.pop("environment") != "production"
            or s["source"] == "fieldnotesQA"
        ):
            log.append([i + 2, "test or non-production"])
            continue
        t = int(pd.to_datetime(r.received_at_utc, utc=True).timestamp() * 1000)
        if (
            any(
                s[k] != r["response_id" if k == "id" else k]
                for k in ["id", "version", "module", "status", "source"]
            )
            or t < 1797206400000
            or t > pd.Timestamp.now(tz="UTC").timestamp() * 1000 + 300000
        ):
            raise ValueError()
        pending.append((i + 2, s, t))
    except (ValueError, KeyError, TypeError, AttributeError):
        log.append([i + 2, "invalid row or metadata"])
checks = json.loads(
    subprocess.check_output(
        ["node", base / "validate.mjs"],
        input=json.dumps([[s, t] for _, s, t in pending]).encode(),
    )
)
texts = []
for (i, s, t), ok in zip(pending, checks, strict=True):
    if not ok or s["id"] in seen:
        log.append([i, "invalid schema" if not ok else "duplicate"])
        continue
    seen.add(s["id"])
    seconds = (s["completed"] - s["started"]) / 1000
    if seconds < 60:
        log.append(
            [i, "fast excluded" if args.exclude_fast else "fast review, retained"]
        )
        if args.exclude_fast:
            continue
    a = s["answers"]
    text = a.pop("unmet").strip()
    if text:
        texts.append(
            dict(
                id=s["id"],
                review_required=re.sub(
                    r"(?i)\S+@\S+|https?://\S+|(?:\+?\d[\d .()-]{6,}\d)",
                    "[redacted]",
                    text,
                ),
                themes=[],
                sentiment=None,
                new_idea=None,
            )
        )
    rows.append(dict(**s, duration=seconds, has_text=bool(text)))
pd.DataFrame(log, columns=["sheet_row", "reason"]).to_csv(
    out / "quality.csv", index=False
)
if not rows:
    (out / "status.txt").write_text("No valid responses. No estimates generated.")
    print("No valid responses.")
    quit()
(out / "clean.json").write_text(json.dumps(rows))
(out / "text_for_private_review.json").write_text(json.dumps(texts, ensure_ascii=False))
A = pd.DataFrame([{**r, **r["answers"]} for r in rows])
rng = np.random.default_rng(42)


def save(df, name):
    df.to_csv(out / (name + ".csv"), index=False)


def interval(x):
    ci = binomtest(int(sum(x)), len(x)).proportion_ci(method="wilson")
    return [len(x), np.mean(x), ci.low, ci.high]


def samples(n):
    for _ in range(500):
        yield rng.integers(n, size=n)


def bounds(x):
    return np.nanpercentile(x, [2.5, 97.5], axis=0)


status = []
A.groupby("module").duration.agg(["size", "median", lambda x: x.quantile(0.9)]).to_csv(
    out / "timing.csv"
)
anchors = [
    "region",
    "age",
    "frequency",
    "last",
    "lastprice",
    "occasion",
    "why",
    "barriers",
    "has_text",
]


def describe(frame, dimensions, name):
    result = []
    for dim in dimensions:
        for group, g in frame.groupby(dim):
            for k in (
                anchors
                + ["sweetener", "milk", "channel", "wtp"]
                + ["f" + str(i) for i in range(8)]
            ):
                if k not in g:
                    continue
                z = g[k].dropna()
                for value in z.explode().unique():
                    result.append(
                        [
                            dim,
                            group,
                            k,
                            value,
                            *interval(
                                [
                                    value in x if isinstance(x, list) else value == x
                                    for x in z
                                ]
                            ),
                        ]
                    )
    save(
        pd.DataFrame(
            result,
            columns=[
                "segment",
                "level",
                "item",
                "answer",
                "eligible_n",
                "share",
                "low",
                "high",
            ],
        ),
        name,
    )


describe(
    A.assign(total="all"), ["total", "module", "source", "region", "age"], "descriptive"
)
C = [r for r in rows if r["module"] == "choice"]
P = A[A.module == "pricing"].copy()
M = A[A.module == "motivation"].copy()
legacy = [r for r in C if r["version"] == "v3.2"]
priority = [r for r in C if r["version"] == "v3.3"]
if priority:
    profiles = []
    for r in priority:
        for j in range(2):
            for item, value in r["answers"]["priority" + str(j)].items():
                profiles.append([r["id"], item, value])
    ratings = pd.DataFrame(profiles, columns=["id", "feature", "rating"])
    summary = []
    for feature, group in ratings.groupby("feature"):
        scores = group.groupby("id").rating.mean()
        summary.append(
            [
                feature,
                len(scores),
                len(group),
                *[(group.rating == n).sum() for n in range(1, 6)],
                scores.mean(),
                scores.median(),
                (scores >= 4).mean(),
            ]
        )
    save(
        pd.DataFrame(
            summary,
            columns=[
                "feature",
                "respondents",
                "exposures",
                "low_1",
                "rating_2",
                "rating_3",
                "rating_4",
                "top_5",
                "mean_per_person",
                "median_per_person",
                "share_person_mean_ge4",
            ],
        ),
        "priority_v33",
    )
else:
    status.append("No V3.3 priority ratings")
if legacy:
    items = sorted(set(sum(D["maxdiff"], [])))
    B = np.zeros((len(legacy), len(items), 2))
    for i, r in enumerate(legacy):
        for j in range(2):
            z = r["answers"]["md" + str(j)]
            for item in D["maxdiff"][(r["md"] + 2 * j) % 12]:
                B[i, items.index(item)] += [
                    int(z["best"] == item) - int(z["worst"] == item),
                    1,
                ]

    def score(b):
        a, n = b.sum(0).T
        return np.divide(a, n, out=np.full_like(a, np.nan), where=n > 0)

    if B.sum(0)[:, 1].min() >= 30:
        lo, hi = bounds([score(B[ix]) for ix in samples(len(legacy))])
        save(
            pd.DataFrame(
                dict(item=items, net=score(B), exposure=B.sum(0)[:, 1], low=lo, high=hi)
            ),
            "maxdiff",
        )
    else:
        status.append("MaxDiff requires 30 exposures per item")


def fit(X, y):
    X = X.reshape(-1, 4, X.shape[-1])
    y = y.ravel()
    if (
        np.linalg.matrix_rank((X - X.mean(1, keepdims=True)).reshape(-1, X.shape[-1]))
        < X.shape[-1]
    ):
        return

    def fn(b):
        u = X @ b
        q = softmax(u, axis=1)
        idx = np.arange(len(y)), y
        q[idx] -= 1
        return (logsumexp(u, axis=1) - u[idx]).sum(), np.einsum("ij,ijk->k", q, X)

    f = minimize(fn, np.zeros(X.shape[-1]), jac=True, method="BFGS", tol=1e-5)
    if f.success and np.max(abs(f.x)) < 15 and np.isfinite(f.fun):
        return f


def conjoint():
    y = np.array([[r["answers"]["cbc" + str(j)] for j in range(4)] for r in C])

    def design(cat):
        return np.array(
            [
                [
                    matrix(t, cat)
                    for t in D["blocks"][r["block"]][4 * r["half"] : 4 * r["half"] + 4]
                ]
                for r in C
            ]
        )

    X = design(False)
    Z = design(True)
    linear = fit(X, y)
    flex = fit(Z, y)
    if not linear or not flex:
        return "CBC withheld for rank, convergence or separation"
    p = chi2.sf(max(0, 2 * (linear.fun - flex.fun)), 3)
    cat = p < 0.05
    f = flex if cat else linear
    if cat:
        X = Z
    boots = [b.x for ix in samples(len(C)) if (b := fit(X[ix], y[ix]))]
    if len(boots) < 450:
        return "CBC withheld, fewer than 90% bootstrap fits stable"
    b = np.array(boots)
    lo, hi = bounds(b)
    names = (
        ["buy_ASC"]
        + [
            f"{k}={v}"
            for k, vs in D["levels"].items()
            if cat or k != "price"
            for v in vs[1:]
        ]
        + ([] if cat else ["price/10"])
    )
    save(pd.DataFrame(dict(term=names, estimate=f.x, low=lo, high=hi)), "conjoint")
    if not cat and hi[-1] < 0 and (b[:, -1] < 0).mean() >= 0.99:
        neg = b[b[:, -1] < 0]
        l, h = bounds(-10 * neg[:, 1:-1] / neg[:, [-1]])
        save(
            pd.DataFrame(
                dict(term=names[1:-1], inr=-10 * f.x[1:-1] / f.x[-1], low=l, high=h)
            ),
            "wtp",
        )
    else:
        status.append("WTP withheld, nonlinear or uncertain negative slope")
    obs = np.bincount([r["answers"]["cbc4"] for r in C], minlength=4) / len(C)
    pred = softmax(matrix(D["holdout"], cat) @ f.x)
    save(pd.DataFrame(dict(pred=pred, observed=obs, error=pred - obs)), "holdout")
    portfolio = []
    for arm in range(3):
        task = [
            dict(
                flavour="Cola", protein=5, fibre=5, caffeine=30, extra="None", price=59
            ),
            dict(
                flavour="Fruity energy",
                protein=10,
                fibre=5,
                caffeine=60,
                extra="None",
                price=125,
            ),
        ]
        if arm:
            task.append(
                dict(
                    flavour="Lemon-lime",
                    protein=10,
                    fibre=5,
                    caffeine=30,
                    extra="Electrolytes",
                    price=99 if arm == 1 else 79,
                )
            )
        Xs = matrix(task, cat)
        point = softmax(Xs @ f.x)
        left, right = bounds(softmax(b @ Xs.T, axis=1))
        for opt, share, l, h in zip(
            task + [dict(flavour="opt-out")], point, left, right
        ):
            portfolio.append(dict(scenario=arm, **opt, preference=share, low=l, high=h))
    save(pd.DataFrame(portfolio), "design_grid_scenarios")
    return f"CBC categorical vs linear LR p={p}, categorical={cat}, holdout log loss={-obs @ np.log(pred)}, successes={len(b)}"


status.append(
    conjoint()
    if len(C) >= 200
    else "CBC requires 200 choice completions plus rank and convergence checks"
)
if len(P):
    describe(P, ["arm", "price", "concept"], "pricing_balance")
    P["top2"] = P.wtp.isin(["Definitely would", "Probably would"])
    P["premium"] = P.shelf.str.startswith("Fruity energy")
    P["buy"] = ~P.shelf.str.startswith("My usual")
    P["revenue"] = P.shelf.str.extract(r"₹(\d+)")[0].fillna(0).astype(float)
    save(
        P.groupby(["concept", "price", "wtp"]).size().reset_index(name="count"),
        "intent",
    )
    save(
        pd.DataFrame(
            [
                [c, p, *interval(g.top2)]
                for (c, p), g in P.groupby(["concept", "price"])
            ],
            columns=["concept", "price", "n", "top2", "low", "high"],
        ),
        "cells",
    )
    if (
        P.groupby("price").size().reindex(D["levels"]["price"], fill_value=0).min()
        >= 30
    ):
        prices = np.array(D["levels"]["price"])

        def curve(g):
            return (
                IsotonicRegression(increasing=False, out_of_bounds="clip")
                .fit(g.price, g.top2.astype(int))
                .predict(prices)
            )

        q = curve(P)
        l, h = bounds([curve(P.iloc[ix]) for ix in samples(len(P))])
        save(pd.DataFrame(dict(price=prices, intent=q, low=l, high=h)), "pooled_intent")
        econ = []
        for margin in [0.15, 0.30]:
            for tax in [0.05, 0.40]:
                for cost in [20, 40, 60]:
                    value = q * (prices * (1 - margin) / (1 + tax) - cost)
                    econ.append(
                        [
                            margin,
                            tax,
                            cost,
                            prices[value.argmax()] if value.max() > 0 else None,
                            value.max(),
                        ]
                    )
        save(
            pd.DataFrame(
                econ,
                columns=["margin", "tax", "cost", "best_price", "max_contribution"],
            ),
            "illustrations",
        )
    else:
        status.append("Intent curve requires 30 per pooled price")
    if P.groupby("arm").size().reindex(range(3), fill_value=0).min() >= 30:
        stats = []
        for arm, g in P.groupby("arm"):
            z = g[["premium", "buy", "revenue"]].to_numpy(float)
            z = np.column_stack((z, z[:, 2] * 0.7 / 1.4 - 40 * z[:, 1]))
            b = np.array([z[ix].mean(0) for ix in samples(len(z))])
            if arm == 0:
                control = b
                mean = z.mean(0)
            for k, name in enumerate(
                ["premium", "buy", "revenue", "illustrative_contribution"]
            ):
                stats.append(
                    [
                        arm,
                        name,
                        len(z),
                        z[:, k].mean(),
                        *bounds(b[:, k]),
                        z[:, k].mean() - mean[k],
                        *np.percentile((b - control)[:, k], [1.25, 98.75]),
                    ]
                )
        save(
            pd.DataFrame(
                stats,
                columns=[
                    "arm",
                    "outcome",
                    "n",
                    "mean",
                    "low",
                    "high",
                    "diff",
                    "adj_lo",
                    "adj_hi",
                ],
            ),
            "shelf",
        )
    else:
        status.append("Shelf comparisons require 30 per arm")
else:
    status.append("No pricing module data")


def factors():
    x = M[["f" + str(i) for i in range(8)]].to_numpy(float)
    if np.any(x.std(0) == 0) or np.linalg.matrix_rank(np.corrcoef(x.T)) < 8:
        return "Constant or singular items"
    kmo = calculate_kmo(x)[1]
    p = calculate_bartlett_sphericity(x)[1]
    if kmo < 0.6 or p >= 0.05:
        return f"KMO {kmo} or Bartlett {p} inadequate"

    def eig(z):
        return np.linalg.eigvalsh(np.corrcoef(z.T))[::-1]

    ref = np.percentile(
        [
            eig(np.column_stack([rng.permutation(col) for col in x.T]))
            for _ in range(500)
        ],
        95,
        axis=0,
    )
    k = int(np.cumprod(eig(x) > ref).sum())
    status.append(
        f"Pearson exploratory fallback, KMO {kmo}, Bartlett p {p}, parallel factors {k}"
    )
    if not 1 <= k <= 3:
        return "No supported low dimensional solution"
    model = FactorAnalyzer(n_factors=k, rotation="oblimin" if k > 1 else None).fit(x)
    R = polychoric(x)
    if R is not None:
        save(pd.DataFrame(R), "polychoric")
        ordinal = FactorAnalyzer(
            n_factors=k, rotation="oblimin" if k > 1 else None, is_corr_matrix=True
        ).fit(R)
        save(
            pd.DataFrame(
                ordinal.loadings_, index=["f" + str(i) for i in range(8)]
            ).reset_index(),
            "ordinal_loadings",
        )
        status.append(
            "Ordinal loadings use Pearson parallel-analysis dimension for sensitivity. Check congruence before accepting scores."
        )
    else:
        status.append(
            "Ordinal estimates withheld for sparse, boundary or non-positive definite results"
        )
    L = abs(model.loadings_)
    save(
        pd.DataFrame(
            model.loadings_, index=M.filter(regex="^f[0-7]$").columns.sort_values()
        ).reset_index(),
        "loadings",
    )
    for j in range(k):
        a = x[:, (L[:, j] >= 0.4) & ((L >= 0.3).sum(1) == 1)]
        n = a.shape[1]
        if n < 3 or a.sum(1).var() == 0:
            return "Too few distinct indicators"
        alpha = n / (n - 1) * (1 - a.var(0).sum() / a.sum(1).var())
        status.append(f"Factor {j} alpha {alpha}")
        if alpha < 0.7:
            return "Reliability gate failed"
    if not args.cluster or len(M) < 300:
        return "Clustering requires manual validation and 300 motivation rows"
    if R is not None:
        from scipy.optimize import linear_sum_assignment

        A1 = model.loadings_
        A2 = ordinal.loadings_
        congruence = abs(A1.T @ A2) / np.outer(
            np.linalg.norm(A1, axis=0), np.linalg.norm(A2, axis=0)
        )
        if congruence[linear_sum_assignment(-congruence)].min() < 0.9:
            return "Ordinal sensitivity failed"
    z = StandardScaler().fit_transform(model.transform(x))
    idx = rng.permutation(len(z))
    tr, te = np.split(idx, [int(0.7 * len(z))])
    results = []
    for n in range(2, 6):
        km = KMeans(n, n_init=20, random_state=3).fit(z[tr])
        y = km.predict(z)
        if len(set(y[te])) != n:
            continue
        stability = [
            adjusted_rand_score(
                y[te],
                KMeans(n, n_init=10, random_state=3)
                .fit(z[rng.choice(tr, len(tr))])
                .predict(z[te]),
            )
            for _ in range(50)
        ]
        results.append(
            [
                n,
                silhouette_score(z[te], y[te]),
                np.median(stability),
                adjusted_rand_score(y, AgglomerativeClustering(n).fit_predict(z)),
                adjusted_rand_score(
                    y,
                    KMeans(n, n_init=20, random_state=3).fit_predict(
                        StandardScaler().fit_transform(x)
                    ),
                ),
                np.bincount(y).min() / len(y),
            ]
        )
        if (
            min(results[-1][2:5]) >= 0.7
            and results[-1][1] >= 0.35
            and results[-1][-1] >= 0.1
        ):
            describe(M.assign(cluster=y), ["cluster"], f"candidate_{n}")
    save(
        pd.DataFrame(
            results,
            columns=[
                "k",
                "holdout_silhouette",
                "bootstrap_ari",
                "ward_ari",
                "items_ari",
                "min_share",
            ],
        ),
        "stability",
    )
    return "Candidate profiles require independent reachability review"


status.append(
    factors()
    if len(M) >= 200
    else "Factor exploration requires 200 motivation completions"
)
(out / "status.txt").write_text("\n".join(status))
