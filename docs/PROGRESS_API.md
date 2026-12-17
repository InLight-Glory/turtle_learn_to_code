# Progress API contract v1

Both server editions expose a revision-safe progress record. The browser sends:

```json
{
  "revision": 3,
  "snapshot": {
    "completedChallenges": ["K_S1C1"],
    "pathProgress": {},
    "wallet": { "points": 5, "lifetimePoints": 5 },
    "profile": { "displayName": "Coder Turtle" }
  }
}
```

The server returns the stored snapshot with the incremented revision. A stale
revision returns HTTP `409`, requiring the client to fetch and reconcile before
trying again. Bodies are capped at 512 KiB and challenge IDs are validated.

The PHP edition identifies authenticated users with an HTTP-only session. The
portable Node edition uses a random local `X-Learner-Id`, because it is intended
for offline or single-machine use rather than district identity management.
## Local lesson execution

The portable Node edition can also expose `POST /api/python/run` when launched
with local Python execution enabled. This route is intentionally separate from
progress storage. It accepts same-origin JSON lesson submissions, runs them with
the restricted localhost Python worker, and returns stdout or a bounded error
result. It should be treated as a single-machine teaching aid, not as a hosted
multi-user code execution boundary.
