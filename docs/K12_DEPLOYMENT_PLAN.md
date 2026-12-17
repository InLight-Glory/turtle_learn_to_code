# K–12 deployment plan

## Product truth today

The project now has a connected foundation sequence, concept mastery, mapped
post-foundation language curricula, a portable local server, and a hosted
progress API foundation. It is **not yet ready for nationwide school deployment**.
The remaining work includes curriculum production, instructional validation,
identity/rostering, teacher workflows, accessibility certification, privacy
review, security operations, and measured pilots.

## Curriculum production staircase

Every module should use the same six-part lesson contract:

1. **Retrieve** — one short prompt from a prerequisite lesson.
2. **Explain** — one new idea with worked and non-worked examples.
3. **Question** — students answer a targeted check that proves the explanation landed.
4. **Practice** — guided, then faded-scaffold exercises.
5. **Apply** — reuse the idea in a changed context to prove retention.
6. **Debug** — diagnose a plausible misconception before the module build.

Advancement should require demonstrated evidence, not page visits. Each lesson
needs machine-checkable tests where appropriate, a human-readable rubric, hints
that do not disclose the answer, and an alternate attempt.

## Release phases

### Phase A — foundation hardening

- Remove duplicated foundation challenges and fill K–12 coverage gaps.
- Replace coordinate-only wins with per-challenge validators and tests.
- Add autosave, attempt history, hint use, and misconception tags.
- Meet WCAG 2.2 AA with keyboard, screen-reader, zoom, color, and reduced-motion testing.
- Add unit, API, end-to-end, migration, backup, and restore tests.

### Phase B — first complete language pathway

- Use the completed Python Beginner vertical slice as the pilot pathway before
  expanding all fifteen in parallel.
- Pilot lessons with teachers and students; measure completion, retries,
  misconception recovery, and independent project performance.
- Revise the lesson contract and authoring tools from pilot evidence.

### Phase C — school operations

- District/school/class tenancy and least-privilege teacher/admin roles.
- SSO plus OneRoster or controlled CSV rostering; no student self-registration by default.
- Assignment, due date, accommodations, feedback, and standards-alignment workflows.
- Teacher dashboards that show learning evidence without ranking children publicly.
- Data export, correction, deletion, retention, and guardian/school consent processes.

### Phase D — compliance and reliability gate

- Counsel-led FERPA/COPPA and state student-privacy review; signed data agreements where required.
- Threat model, independent penetration test, dependency/secret scanning, and incident plan.
- Encryption in transit and at rest, tested backups, disaster recovery, audit retention, and key rotation.
- Uptime/error/latency monitoring, support escalation, status communication, and capacity testing.
- Accessibility conformance report and documented browser/device support matrix.

### Phase E — controlled rollout

- One classroom, then one school, then a small district cohort.
- Predefined learning, accessibility, reliability, and support success criteria.
- Independent educator review for age appropriateness, bias, and standards alignment.
- Expand only after each gate has evidence and an accountable owner.

## Architecture direction

Keep one canonical curriculum data model and one progress API contract. Static,
PHP/MySQL, and portable Node deployments should be delivery adapters—not forks
of lesson content. Separate student identity from learning events, minimize
stored personal data, and version lesson definitions so old progress remains
interpretable after curriculum changes.
## Local code execution boundary

The portable Node/Python runner is appropriate for a supervised localhost lab or
offline classroom computer. A hosted district or national service must not reuse
that runner as its security boundary for arbitrary student code. Hosted execution
would need stronger isolation, job controls, abuse monitoring, retention rules,
and independent security review before launch.
