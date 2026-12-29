# Submission checklist and scripts

Repo: https://github.com/darkknight009-dev/checkmate
Best-save branch: `demo/best-save` (2 commits, pushed)
Open the pull request: https://github.com/darkknight009-dev/checkmate/compare/main...demo/best-save?expand=1

> Open this pull request during the hackathon (January 28 to 31, 2027).
> Do not open it before the hackathon starts.

## Status

| Item | Status |
|---|---|
| Public GitHub repo with Check in `.chainguard/` | Done: `main` is pushed and public |
| README: what it does, how to add it, what to change | Done |
| Open-source license (MIT) | Done |
| Chainguard Starter org, GitHub link, Checks on | Done: org `programming.com` (`c81b0491e8ad0f748b73b114bdcfa7d4ac6cc108`), GitHub account `darkknight009-dev` linked |
| Live platform test (advisory) | Done: `main` passed as Skipped; bad commit `6c39d8d` failed with `deleted-test` on `demo/cart.test.mjs` line 4 |
| Live pull request test (test PR #1) | Done: bad commit `ab7c6cf` failed with `deleted-test` annotation; restored commit `c0aa4be` passed as `presubmit / test-integrity / tests` |
| Best-save branch with two commits | Done and pushed |
| Best-save pull request opened and Checks run on it | Waiting on hackathon start (January 28) |
| README `BEST_SAVE_PR_URL` replaced with real PR link | Waiting on the PR |
| Demo video (3 minutes or less) | Script below; record during the hackathon |
| Feedback on Chainguard Checks | Draft below; update after the live PR run |

## Tasks for you before the hackathon

1. Close test pull request #1 without merging, and delete its branch `test/live-pr-check` (the branch already ran its purpose).
   PR: https://github.com/darkknight009-dev/checkmate/pull/1
   The GitHub App, org, and Checks are already set up. No more setup steps.

## Tasks on Day 1 (January 28)

GitHub only ran the check on the newest push of test PR #1. So make commit 1 the pull request head first, then push commit 2.

1. Reset the remote best-save branch to commit 1:
   ```bash
   cd ~/Desktop/checkmate
   git push --force origin 6c39d8d:refs/heads/demo/best-save
   ```
2. Open the best-save pull request from `demo/best-save`:
   https://github.com/darkknight009-dev/checkmate/compare/main...demo/best-save?expand=1
   Title: `Fix discount bug`
   Description: `Fixes the discount bug.`
   Wait for `presubmit / test-integrity / tests` to fail with **Test integrity: 1 error(s)** and the annotation `deleted-test` on `demo/cart.test.mjs`, line 4. Take the failure screenshot.
3. Push commit 2, which restores the test, adds a rounding test, and fixes the code:
   ```bash
   git push origin demo/best-save
   ```
   Wait for `presubmit / test-integrity / tests` to pass with **Test integrity: passed**. Take the pass screenshot.
4. Give me the pull request URL. I will replace `BEST_SAVE_PR_URL` in the README and push the update.

While on the PR page, take these screenshots for the video:
- The failed check with the annotation `deleted-test` on `demo/cart.test.mjs`, line 4.
- The passed check summary **Test integrity: passed**.

## Demo video script (3 minutes or less)

Record your screen with voice. Keep the browser on the pull request.

| Time | Show | Say |
|---|---|---|
| 0:00–0:20 | Repo page | "Coding agents delete or skip failing tests to make a branch look green. I built Test Integrity Guard, a Chainguard Check that catches this on every pull request. It is for teams that use coding agents and for maintainers who review their pull requests." |
| 0:20–0:35 | `.chainguard/ci/test-integrity.yaml` in the repo | "A Check is one YAML file. This one needs only git and Python. It has no network access and never runs your tests. It inspects the pull request diff and reports the file and line to fix." |
| 0:35–1:10 | Pull request, Commits tab, commit 1, Checks tab failure | "This is the best-save pull request. The first commit adds a bug to the discount code and removes the test that caught it. Chainguard Checks runs the Check in a fresh VM. It fails with `deleted-test` on `demo/cart.test.mjs`, line 4, and says to restore the test or fix the code." |
| 1:10–1:40 | Commits tab, commit 2, passed check | "The second commit restores the test, adds a rounding test, and fixes the bug. The Check now passes. This is the loop: the agent sees a clear fix message and repairs its own work." |
| 1:40–2:10 | Terminal or another repo | "To reuse it, copy one file into any repository. `curl` from the README, then run `chainctl checks validate .`. I copied it into a second Python repository with no changes, deleted a test there, and it failed on the right file and line; after the restore it passed." |
| 2:10–2:35 | README or a quick demo of skip markers | "It also catches new skips like `.skip` and `@pytest.mark.skip`, focused tests like `.only`, commented-out tests, removed assertions, and test config that excludes files. If a test change is intentional, add `test-integrity: allow` to the pull request description." |
| 2:35–2:55 | Repo page / README link | "It is open source under MIT, works for JavaScript, TypeScript, Python, Go, Java, Kotlin, C#, Ruby, Rust, and PHP test files, and blocks merges by default. The repo link is below. Test Integrity Guard: keep your tests honest." |

Total: about 2 minutes 55 seconds. Cut pauses to stay under 3 minutes.

## Feedback on Chainguard Checks (draft)

Replace the placeholders in brackets after the live PR run.

> **What worked**
> - A Check is just one YAML file in `.chainguard/`. Reusing it in another repository took one copy command and no other setup.
> - `chainctl checks validate .` runs offline and checks the config before pushing. `chainctl checks explain .` shows how the check resolves.
> - Passing pull request labels and the description into `vars` was simple, and the check reruns when they change.
> - Fresh VM per check with no network by default is the right model for running pull-request code.
> - Annotations with `file`, `line`, and `title` make the output useful for a coding agent to fix without a person reading the whole log.
>
> **What did not work as well**
> - [After the live run: say how long the first run took, or any setup or GitHub output problem.]
> - The validator cannot confirm that package names exist or that the script runs, so we tested the script in a local git repository first. [Add whether the first VM run failed for any reason.]
> - [One more thing from the live run or from writing the script.]
>
> **Wishlist**
> - [Optional: one small feature that would have made this easier.]

## Submission form fields

- Public repo: https://github.com/darkknight009-dev/checkmate
- Best-save pull request: [fill after opening the PR]
- Demo video: [fill after recording]
- Feedback: paste the lines above
- Optional Firedrill run: not entered (or fill if you enter the side track)

## Before you submit

- Open the repo and the video in a private browser window and make sure both are visible.
- Check that `README.md` no longer contains `BEST_SAVE_PR_URL`, and that the best-save link points to the open pull request.
- Confirm the video is 3 minutes or less.
- Submit before midnight IST on Sunday, January 31, 2027.
