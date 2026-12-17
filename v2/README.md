# Coding Champions v2 curriculum shell

This is the non-destructive next-generation learning map. It reads the existing
`data.js` turtle challenges and the existing `localStorage` completion keys, so
learners keep their MVP progress.

What is implemented:

- one ordered foundation sequence with prerequisite locking;
- teacher preview without changing learner progress;
- named concept mastery derived from completed work;
- explicit “builds on” connections;
- five language curricula at Beginner, Intermediate, and Professional levels;
- four stair-step modules and a project outcome per level;
- an iframe lesson wrapper that keeps the learning map one click away.

Python Beginner is a complete 20-lesson vertical slice with four projects and
80 source checks. HTML Beginner is now the second complete 20-lesson vertical
slice, with browser preview, source/DOM checks, and the explain/question ->
practice/apply retention rhythm. The remaining language cards now open through the generic path course engine; deeper hand-authored rubrics and teacher materials remain a production phase.

Run from the repository root with any static server, then open `/v2/`.
## Robot client project generator

Open /v2/project-generator.html for random client briefs across HTML one-page
sites, React components, and Dart/Flutter widgets. Learners code from scratch in
an on-page editor, refresh/test the work, then submit it to the robot client.
The review checks exact required names, selector/token order, taught semantic
structure, layout expectations such as grid or flex, design ranges for palette,
spacing, radius, max-width, and line-height, and awards 100 points only for a
100% review.
## Generic path course engine

Open /v2/course.html?path=PATH_ID for any mapped language path that does
not have a custom page. The engine generates an interactive course from every module in the canonical
curriculum map: five lessons per mapped module,
question checks, code-editor practice, exact-name/order validators, module
builds, saved drafts, wallet awards, and path-progress unlocking from
Beginner to Intermediate to Professional.

Custom vertical slices remain available for Python Beginner and HTML Beginner.
All other Python, HTML, PHP, Dart, and React Beginner/Intermediate/Professional
paths are now interactable through the generic course page. In the current map,
Beginner paths generate 30 lessons and Intermediate/Professional paths generate
35 lessons because challenge modules are included.
## Teacher quality layer

The generic path engine now adds instructional metadata to every generated
lesson: evidence targets, four-level rubrics, common misconceptions, standards
habits, and teacher move notes. The course page shows this quality panel beside
the student practice flow so a teacher can evaluate retention, not only whether
a static robot check passed.
