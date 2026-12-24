# specs folder

Each feature gets its own folder with 3 files:

```
specs/
  01-accounts/
    spec.md    WHAT we build and WHY (rules, acceptance criteria)
    plan.md    HOW we build it (files, data, functions, tests)
    tasks.md   Small steps in order, each with a check
  02-driver-registration/
  03-rides/
  04-search-book/
  05-deploy-fixes/
```

- `_templates/` has empty files to copy when a feature branch starts.
- Rules are numbered R1, R2 ... across the whole project and never renumbered.
- Acceptance criteria are numbered like `R8-a` and become tests named the same way.
- Status: Draft = being written, Checked = checked against the brief, Done = merged.
- Copy the template files into the feature folder at the start of the branch, then fill them.
