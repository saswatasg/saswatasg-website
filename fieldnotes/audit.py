import json, sys, itertools, collections
from pathlib import Path
import numpy as np, pandas as pd

base = Path(__file__).resolve().parent
D = json.loads(
    (base.parent / "public/research/beverage-study/design.js")
    .read_text()
    .split("=", 1)[1]
    .strip()
    .rstrip(";")
)


def encode(p, cat=False):
    return (
        [1]
        + [
            int(p[k] == v)
            for k, vs in D["levels"].items()
            if cat or k != "price"
            for v in vs[1:]
        ]
        + ([] if cat else [p["price"] / 10])
    )


def matrix(task, cat=False):
    rows = [encode(p, cat) for p in task]
    return np.array(rows + [[0] * len(rows[0])], float)


if __name__ == "__main__":
    root = Path(sys.argv[1])
    tasks = [t for b in D["blocks"] for t in b]
    assert len(D["blocks"]) == 36 and all(len(b) == 8 for b in D["blocks"])
    assert all(len(t) == 3 for t in tasks)
    df = pd.DataFrame(
        [
            dict(block=i, task=j, alternative=k, **p)
            for i, b in enumerate(D["blocks"])
            for j, t in enumerate(b)
            for k, p in enumerate(t)
        ]
    )
    pd.testing.assert_frame_equal(
        df, pd.read_csv(root / "conjoint_design.csv", keep_default_na=False)
    )
    report = {
        "profiles": len(df),
        "half_blocks": 72,
        "holdout_in_training": D["holdout"] in tasks,
        "duplicates": sum(
            x == y for t in tasks for x, y in itertools.combinations(t, 2)
        ),
        "price_only_dominance": sum(
            all(x[k] == y[k] for k in x if k != "price") and x["price"] != y["price"]
            for t in tasks
            for x, y in itertools.combinations(t, 2)
        ),
    }
    for cat in (False, True):
        X = np.array([matrix(t, cat) for t in tasks])
        Z = (X - X.mean(axis=1, keepdims=True)).reshape(-1, X.shape[-1])
        info = Z.T @ Z / len(Z)
        report["categorical" if cat else "linear"] = {
            "parameters": Z.shape[1],
            "rank": int(np.linalg.matrix_rank(Z)),
            "condition": np.linalg.cond(Z),
            "null_D_error_per_task": np.exp(-np.linalg.slogdet(info)[1] / len(info)),
            "diagonal_bound_efficiency": np.exp(
                (np.linalg.slogdet(info)[1] - np.log(np.diag(info)).sum()) / len(info)
            ),
            "half_ranks": [
                int(np.linalg.matrix_rank(y)) for y in Z.reshape(72, 16, -1)
            ],
        }
        if not cat:
            C = np.corrcoef(Z[:, 1:], rowvar=False)
            report["contrast_correlations"] = C.round(4).tolist()
    for k, vs in D["levels"].items():
        assert set(vs) == set(df[k])
        report[k] = {
            "counts": df[k].value_counts().to_dict(),
            "half_unique": df.groupby(["block", df.task // 4])[k]
            .nunique()
            .value_counts()
            .to_dict(),
        }
    pairs = collections.Counter(
        p for group in D["maxdiff"] for p in itertools.combinations(sorted(group), 2)
    )
    report["maxdiff"] = {
        "exposures": dict(collections.Counter(sum(D["maxdiff"], []))),
        "pairs": len(pairs),
        "pair_frequency": dict(collections.Counter(pairs.values())),
    }
    print(json.dumps(report, indent=2))
