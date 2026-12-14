"""Two-step polychoric estimates, conditional normal integration by quadrature."""

import numpy as np
from scipy.special import ndtr, ndtri
from scipy.optimize import minimize_scalar


def polychoric(x):
    x = x.astype(int) - 1
    counts = np.array([np.bincount(col, minlength=5) for col in x.T])
    if counts.min() < 10:
        return None
    nodes, weights = np.polynomial.legendre.leggauss(48)
    edges = ndtri(np.cumsum(counts, axis=1)[:, :-1] / len(x))
    corr = np.eye(x.shape[1])
    for i, j in zip(*np.triu_indices(len(corr), 1)):
        tab = np.zeros((5, 5))
        np.add.at(tab, (x[:, i], x[:, j]), 1)
        cut = np.r_[-9, edges[i], 9]
        dx = np.diff(cut)[:, None] / 2
        z = cut[:-1, None] + (1 + nodes) * dx
        w = np.exp(-z * z / 2) * weights * dx / np.sqrt(2 * np.pi)

        def nll(r):
            cdf = ndtr((edges[j] - r * z[:, :, None]) / np.sqrt(1 - r * r))
            cdf = np.einsum("ij,ijk->ik", w, cdf)
            mass = np.diff(np.column_stack([np.zeros(5), cdf, w.sum(1)]), axis=1)
            return -(tab * np.log(mass.clip(1e-15))).sum()

        est = minimize_scalar(nll, bounds=(-0.98, 0.98), method="bounded")
        if not est.success or abs(est.x) > 0.965:
            return None
        corr[i, j] = corr[j, i] = est.x
    return corr if np.linalg.eigvalsh(corr).min() > 0.01 else None
