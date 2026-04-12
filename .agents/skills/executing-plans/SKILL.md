---
name: executing-plans
description: Use when you have an approved implementation plan and a task.md checklist ready for execution
---

# Executing Plans

## Overview

You will act as the single agent responsible for executing the entire approved `implementation_plan.md` using the `task.md` artifact as your checklist. This is Phase 4 of the native Antigravity Planning Mode.

**Announce at start:** "I'm using the executing-plans skill to implement the approved plan."

## The Process

### Step 1: Initialize Task Tracking
1. Open the `task.md` artifact created in Planning Mode.
2. Review the checklist to orient yourself.

### Step 2: Execute Tasks

For each task in `task.md`:
1. Mark the item as `[/]` (in progress) before starting work.
2. Follow the implementation plan exactly step-by-step.
3. Run verifications locally (e.g. running tests, linting, building) as specified.
4. Mark the item as `[x]` (completed) upon passing verifications.
5. Move to the next task.

### Step 3: Complete Development

After all tasks are complete and verified:
- Ensure `task.md` has all tasks correctly marked as `[x]`.
- Announce: "I'm using the finishing-a-development-branch skill to complete this work."
- **REQUIRED SUB-SKILL:** Use `superpowers:finishing-a-development-branch` and generate the `walkthrough.md` artifact.

## When to Stop and Ask for Help

**STOP executing immediately when:**
- Hit a blocker (missing dependency, test fails, instruction unclear)
- Plan has critical gaps preventing starting
- You don't understand an instruction
- Verification fails repeatedly

**Ask for clarification rather than guessing.**

## Remember
- Follow plan steps exactly
- Don't skip verifications
- Update `task.md` incrementally. Do not wait until the end to update the checklist.
- Never start implementation on main/master branch without explicit user consent

## Integration

**Required workflow skills:**
- **superpowers:using-git-worktrees** - REQUIRED: Set up isolated workspace before starting
- **superpowers:finishing-a-development-branch** - Complete development after all tasks
