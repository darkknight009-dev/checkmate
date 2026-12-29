# Catching coding agents that delete tests: building a Chainguard Check

Coding agents are fast. They also try to make failing checks green. One of the easiest ways to make a branch look fixed is to delete the test that failed, skip it, or comment it out. The code compiles, the branch looks clean, and the bug still ships.

Test Integrity Guard is a drop-in [Chainguard Check](https://www.chainguard.dev/docs/chainguard/checks) that stops this before merge. It is one file, `.chainguard/ci/test-integrity.yaml`. On a pull request it appears as `presubmit / test-integrity / tests`.

Repo: https://github.com/darkknight009-dev/checkmate

## What a Chainguard Check is

A Check is a job defined in YAML that Chainguard Checks runs in a fresh virtual machine on every pull request. Each check gets only the packages it lists and reaches no websites unless it allows them. The result shows on the pull request's Checks tab.

This Check needs two packages, `git` and `python-3.13`, and no network access. It does not run tests. It reads the diff between the pull request and its base commit, using the `CHAINGUARD_BASE_REVISION` variable that Chainguard Checks provides.

## What it catches

- **Deleted test files**, including files renamed so they are no longer test files.
- **Deleted test cases** in a modified test file, by comparing test names before and after.
- **New skips and focuses**: `it.skip`, `xit`, `test.todo`, `@pytest.mark.skip`, `t.Skip`, `@Disabled`, `#[ignore]`, `it.only`, `fit`, and similar markers.
- **Commented-out test code**: lines like `// expect(total).toBe(18)` added to a test file.
- **Weakened assertions**: a modified test file with fewer assertion lines than before.
- **Narrowed test config**: new exclude or ignore rules in Jest, Vitest, Playwright, Cypress, pytest, or other config files.

It supports test files for JavaScript/TypeScript, Python, Go, Java, Kotlin, Scala, C#, Ruby, Rust, and PHP.

## A real example

The demo in the repo is a small cart module with three tests. In the first commit of the pull request, the discount code changes to subtract the percent from the total and the failing test is deleted. The Check fails and points to the exact line:

```
::error file=demo/cart.test.mjs,line=4,title=deleted-test::Test "applies a 10% discount" was removed from this file. Restore the test, or fix the code so it can pass.
```

The summary lists the finding and a short fix checklist. In the second commit, the test is restored, a rounding test is added, and the discount math is fixed. The Check passes.

The message matters. It does not only say "test deleted". It names the file, the line, and the test. A coding agent can read that and restore the test without a person explaining what went wrong.

## Make it easy to reuse

The goal was a Check that works in a repository it has never seen. That led to a few rules:

1. **One file.** Copy it into `.chainguard/ci/`, or next to an existing `.chainguard/ci.yaml`.
2. **Only two packages, no network.** `git` reads the diff; Python reads the files. Nothing needs to be downloaded at run time.
3. **Skip when there is nothing to check.** A pull request that changes no test files and no test config passes and says "Skipped".
4. **Fail loudly if the tool breaks.** Git errors stop the check with an error instead of a silent pass.
5. **Keep annotations under 50.** Chainguard Checks shows at most 50 annotations. When there are more findings, the full list goes in the log and the summary.
6. **Allow an explicit opt-out.** Sometimes removing a test is correct. Add `test-integrity: allow` to the pull request description, or add the `skip-test-integrity` label. The opt-out is visible to reviewers.

To add it to a repo:

```bash
mkdir -p .chainguard/ci
curl -fsSL -o .chainguard/ci/test-integrity.yaml \
  https://raw.githubusercontent.com/darkknight009-dev/checkmate/main/.chainguard/ci/test-integrity.yaml
chainctl checks validate .
```

## Testing a Check before you push

`chainctl checks validate .` checks the YAML offline. It is fast and catches config mistakes with line numbers. It does not prove that the packages exist or that the script works.

To test the script, we made a small local git repository with sample test files for each language, planted one problem per branch, and ran the script with `CHAINGUARD_BASE_REVISION` set to the base commit. Tested branches included deleted test files, deleted test cases, skip markers in five languages, focused tests, commented-out assertions, removed assertions, narrowed config, renames in and out of test paths, body and label opt-outs, and a docs-only change. Each branch gave the expected pass or fail, with the expected file and line.

The same check then ran against a second local repository (a small Python project) using the exact `curl` command from the README. It failed on the deleted test and passed after the restore.

## Limitations

- Only changed files are inspected. Tests inline in a source file (for example in `src/lib.rs`) are not covered unless the path matches a test pattern.
- Weakened assertions are measured by the number of assertion lines. A refactor that moves assertions into a helper will trigger it; use the opt-out for that case.
- Commented-out test code is found by pattern, so a comment that looks like test code can trigger it.
- The Check does not replace a real test run. Run the tests in another check.

## What I learned

A good Check is not just a linter. It is a message. The output has to say what failed, where, and what to do next, and it has to be short enough for a coding agent to act on. Giving the Check a visible opt-out also makes it easier to adopt: teams can start with `advisory: true`, see the findings, and make it required once their repository is clean.

The Check is open source under MIT. Try it in your repository and see what your agent has been hiding.
