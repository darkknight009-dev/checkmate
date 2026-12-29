# Test Integrity Guard

A drop-in [Chainguard Checks](https://www.chainguard.dev/docs/chainguard/checks) check for any repository. It fails a pull request when tests that existed before the pull request are deleted, skipped, focused, commented out, or weakened.

On a pull request it appears as `presubmit / test-integrity / tests`.

It is for teams that use coding agents, and for maintainers who review their pull requests. The Check was written from scratch for this project; it is not a fork of an example Check.

Your coding agent can fix its own work from the annotation: every finding names the file, the line, and what to restore.

## What it catches

| Rule | What it finds |
|---|---|
| `deleted-test-file` | A test file is deleted, or renamed so it no longer matches a test file pattern. |
| `deleted-test` | A single test case is removed from a test file, for example `def test_total` or `test("applies a discount")`. |
| `skipped-test` | A new skip is added: `it.skip`, `xit`, `test.todo`, `@pytest.mark.skip`, `t.Skip`, `@Disabled`, `@Ignore`, `#[ignore]`, `markTestSkipped`, and similar. |
| `focused-test` | A new focus is added: `it.only`, `describe.only`, `fit`, `fdescribe`. Other tests stop running. |
| `commented-test` | Test code or an assertion is added as a comment, for example `// expect(total).toBe(18)`. |
| `weakened-assertions` | A modified test file has fewer assertion lines than before. |
| `weakened-test-config` | A test config file (Jest, Vitest, Playwright, Cypress, pytest, and others) adds an exclude or ignore rule that stops tests from running. |

Every finding is an error and blocks the merge, except deleting a test file that contained no test cases, which is a warning.

The script supports test files for JavaScript/TypeScript, Python, Go, Java, Kotlin, Scala, C#, Ruby, Rust, and PHP.

## Files

```
.chainguard/ci/test-integrity.yaml   the Check
demo/cart.mjs                        a small demo app used for the "best save" pull request
demo/cart.test.mjs                   its tests (run with: node --test demo/cart.test.mjs)
README.md
LICENSE                              MIT
```

`demo/` is only for showing the Check in action. You do not need it when you add the Check to your own repository.

## Add it to your repository

The Check is one file. It needs only `git` and `python-3.13`, and it uses no network access.

### If your repository has no `.chainguard/` config, or already uses `.chainguard/ci/`

```bash
mkdir -p .chainguard/ci
curl -fsSL -o .chainguard/ci/test-integrity.yaml \
  https://raw.githubusercontent.com/darkknight009-dev/checkmate/main/.chainguard/ci/test-integrity.yaml
```

### If your repository uses a single `.chainguard/ci.yaml`

A repository uses either `.chainguard/ci.yaml` or the `.chainguard/ci/` directory, never both. Copy the file next to your `ci.yaml` instead:

```bash
curl -fsSL -o .chainguard/test-integrity.yaml \
  https://raw.githubusercontent.com/darkknight009-dev/checkmate/main/.chainguard/ci/test-integrity.yaml
```

Then check the file before you push. This command works offline:

```bash
chainctl checks validate .
```

Commit, push, and open a pull request to see it run.

### Reuse test

I copied the Check with the `curl` command above into a second repository (a small Python project) and changed nothing in the Check. The results:

- A pull request that changed only `NOTES.md` passed as **Skipped**.
- A pull request that removed `test_empty` from `tests/test_slug.py` failed with `deleted-test` on line 6.
- A pull request that restored the test and added a new one passed as **Test integrity: passed**.

### Make it block merges

Add **Chainguard Checks (presubmit)** as a required status check in a branch protection rule or ruleset for your default branch. Require only the summary check, not the per-check result.

## What to change for your repository

- **Start without blocking.** Add `advisory: true` under `checks.tests` if you want the Check to report findings without failing the pull request at first. Remove it when your repository is clean.
- **Different test file names.** The patterns are in `TEST_DIR_RE` and `TEST_FILE_RES` near the top of the script. Add your own if your tests do not match `.test.js`, `.spec.ts`, `test_*.py`, `*_test.go`, `*Test.java`, `*_spec.rb`, and the other supported patterns.
- **Different test config files.** The patterns are in `JS_CONFIG_RE` and `PY_CONFIG_RE`.
- **Opt-out is on by default.** To remove it, delete the "Skip when the pull request explicitly allows a test change" block at the top of the script, and remove the `PR_LABELS` and `PR_BODY` lines under `vars`.
- **Pin packages.** To pin a package version, add a version constraint after `~`, for example `python-3.13~3.13.x`. Keep the `shell` value the same as the Python package name.

No other changes are needed. The Check needs no secrets and no hosted service.

## Allowing a real test change

Sometimes a pull request must remove or rewrite a test on purpose. To let one through, either:

- add the line `test-integrity: allow` to the pull request description, or
- add the label `skip-test-integrity` to the pull request.

The Check then reports **Skipped** and passes. The opt-out is visible in the pull request, so reviewers can see it. If you edit the description after a run, re-run the Check to pick up the change.

## Supported test files

A changed file is treated as a test file when its path matches one of these:

- the path contains a `test/`, `tests/`, `spec/`, `specs/`, or `__tests__/` directory
- the file is `*.test.*` or `*.spec.*` for JavaScript/TypeScript
- the file is `test_*.py` or `*_test.py`
- the file is `*_test.go`, `*_test.rs`, `*_test.rb`, `*_test.php`, or `*_spec.rb`
- the file is `*Test.java`, `*Tests.java`, `*IT.java`, `*Test.kt`, `*Test.scala`, `*Test.cs`, or `*Test.php`

Snapshot files (`__snapshots__/`, `*.snap`) and mock folders (`__mocks__/`) are ignored.

## How it works

1. The Check reads the files that the pull request changes, using `git diff` between `CHAINGUARD_BASE_REVISION` and `HEAD`.
2. For each changed test file, it compares the tests and assertions in the base commit with the pull request.
3. It looks for new skip, focus, or commented-out test lines in the added lines of the diff.
4. It checks changed test config files for new exclude or ignore rules.
5. Each problem is printed as an annotation with the file and line, followed by a Markdown summary with a fix checklist.

The Check does not run your tests. It inspects the diff. You can run your normal test suite in another check.

When no test file or test config changed, the Check prints **Skipped** and passes. When the tool itself cannot run, it fails with an error instead of passing.

### Safety

- No network access: the config has no `network.egress` key.
- Only two packages: `git` and `python-3.13` from Chainguard's Wolfi packages.
- No credentials. The Check reads only the repository and the pull request description and labels.
- Annotations are capped at 50 per check. The full list is printed in the log and the summary.

## Best save

> The problem in this pull request was planted on purpose to show the Check working.

See [BEST_SAVE_PR_URL](BEST_SAVE_PR_URL).

1. The first commit adds a discount bug to `demo/cart.mjs` and deletes the failing test `applies a 10% discount` from `demo/cart.test.mjs`. The Check fails with `deleted-test` on `demo/cart.test.mjs`, line 4.
2. The second commit restores the test, adds a test for rounding to cents, and fixes the bug. The Check passes.

## Limitations

- Only files the pull request changes are inspected. Tests inline in a source file (for example in `src/lib.rs`) are not checked unless the file path matches a test file pattern.
- Weakened assertions are detected by comparing the number of assertion lines in a modified test file. Moving assertions into a shared helper, or rewriting a test with fewer assertions on purpose, triggers it; use the opt-out for those cases.
- Commented-out test code is detected by pattern, so a comment that looks like test code can trigger it.
- A file renamed with all its tests kept passes. A test file renamed to a path that no longer looks like a test file fails.

## License

MIT. See [LICENSE](LICENSE).
