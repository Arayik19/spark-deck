---
name: ship
description: Run the full pipeline (plan, implement, review/simplify/test in parallel, fix, docs, verify) for a task. Use when asked to ship a task or issue end to end.
argument-hint: <task description>
---

Run the full pipeline for this task: $ARGUMENTS

Follow these stages in order. Subagents can't call each other, so you orchestrate every handoff yourself and pass each agent the context it needs (the task text and, where relevant, the plan).

## 1. Plan

Invoke the `planner` subagent with the task. Show me the plan in a few lines. If it lists open questions that would change the implementation: when a person is in this session, ask them and wait; when running unattended (CI, no one to answer), pick the most reasonable reading, state each assumption in the final report, and continue. If an unanswerable question makes the task meaningless, stop and report why instead of guessing.

## 2. Implement

Implement the plan yourself in this session. Follow the repo's conventions. Don't write tests or docs here; other agents own those.

## 3. Review, simplify, test (parallel)

In a single message, invoke these three subagents at the same time, giving each the original task and the plan:

- `reviewer`
- `simplifier`
- `test-writer`

## 4. Fix

- Apply every "Must fix" item from the reviewer. Re-read the affected code first, because the simplifier may have changed it in parallel.
- Apply "Should fix" items only if they are clearly correct and small. Otherwise list them for me.
- If the test-writer reported suspected source bugs, investigate and fix them or explain why they're not bugs.
- If the reviewer's verdict was that the requirements aren't met, return to step 2 for the missing part, then repeat steps 3 and 4 once. Don't loop more than twice; escalate to me instead.

## 5. Docs

Invoke the `docs` subagent last, so it documents the final code.

## 6. Verify

Run the project's typecheck, lint, and test scripts (read `package.json` for the names). Don't claim success without seeing them pass. If something fails, fix it and rerun.

## Final report

Keep it short:

- What changed (files and one line each)
- Reviewer findings you fixed, and any you deliberately skipped, with why
- Tests added and their status
- Anything I should look at myself
