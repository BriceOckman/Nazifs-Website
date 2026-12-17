"""Placeholder search script: checks R(3,3) > 5 by brute force."""
from itertools import combinations, product

n = 5
edges = list(combinations(range(n), 2))
for colouring in product([0, 1], repeat=len(edges)):
    col = dict(zip(edges, colouring))
    if not any(col[(a, b)] == col[(a, c)] == col[(b, c)] for a, b, c in combinations(range(n), 3)):
        print("Found a 2-colouring of K5 with no monochromatic triangle")
        break
