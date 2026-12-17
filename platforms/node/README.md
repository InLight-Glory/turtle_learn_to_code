# Portable Node edition

This edition has no npm dependencies. It serves the full repository, opens the
v2 learning map, persists local progress, and can run the restricted Python
Beginner subset entirely on the local computer.

## Development

    $env:CC_ENABLE_PYTHON = "1"
    $env:CC_PYTHON = "C:\path\to\python.exe"
    node platforms/node/server.js

Python execution is accepted only while the server is bound to loopback. Omit
the environment variables to run the site with source checks only.

## Build a self-contained Windows folder

    powershell -ExecutionPolicy Bypass -File platforms/node/build-portable.ps1

The builder copies Node, the application, a reduced Python standard library, and
the restricted worker. The tested bundle was approximately 120 MB. Recipients
do not install Node or Python; they double-click start.cmd.

If Python is not on PATH, pass
-PythonExecutable C:\path\to\python.exe. Use -WithoutPython for the smaller
source-check-only package.

A portable runtime is platform-specific. Windows, macOS, and Linux packages
must be built for their matching platform even though the Node server is
cross-platform.

## API routes

- GET /api/health
- POST /api/learner
- GET /api/progress with X-Learner-Id
- PUT /api/progress with revision and snapshot
- POST /api/python/run for same-origin local lesson execution

## Runner boundary

The runner uses a restricted AST and built-in allowlist, virtual read-only
lesson files, a 20,000-character code limit, at most two concurrent jobs, a
2.5-second process limit, and bounded output. Imports other than random,
dunder access, unrestricted attributes, and real filesystem access are blocked.

This is defense-in-depth for a localhost, single-user teaching tool. It is not
an isolation boundary for a public or multi-tenant code execution service.