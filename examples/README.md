# examples/

A finished, rendered report is the best way to see what this skill produces — but rendered
reports are **real audits of named websites**, so they are **git-ignored** by default
(see `.gitignore`) to avoid publishing a specific company's audit.

To see the output:
- **Generate your own:** follow `../SKILL.md` against any URL.
- **Use the data contract:** `../report-data.example.json` is a complete worked data sheet
  (the measured signals + scores that fill the template).

If you *want* to publish a sample report, drop a `*.standalone.html` / `*.pdf` here and remove the
`examples/*.html` / `examples/*.pdf` lines from `.gitignore`.
