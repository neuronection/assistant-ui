# Publishing & releases

Nobody publishes from a laptop. Every release goes through CI.

## The flow

```text
change src/ → PR with a changeset → merge →
Release (push to main) waits for every required check on that same SHA →
build →
changesets/action opens "Version Packages" PR (pushed as the GitHub App) →
that PR runs its own CI → merge it →
Release publishes → publish-smoke verifies the registry artifact
```

The Release workflow runs on a **push** to `main` and then waits for *every*
context the ruleset requires on that exact commit — `scan` lives in a separate
workflow and would otherwise finish after a publish. This is deliberate: npm
trusted publishing rejects `workflow_run` as a publishing trigger, so the CI
verdict is enforced inside the push run instead of being read from the event.
A `pull_request` event never triggers it (a fork branch called `main` would
otherwise look identical to a push).

1. Make your changes (component + tests + Ladle story).
2. `pnpm changeset` — pick the bump:
   - new component / new optional prop → **minor**
   - bugfix, token-value-only change → **patch**
   - removed/renamed export, changed required prop, DOM/class contract,
     token renames → **major**
3. Open a PR. CI must be green (React 18/19 typecheck, tests, build,
   React×Tailwind smoke matrix, stories build).
4. Merge. The Release workflow opens a **Version Packages** PR that bumps the
   version and writes `CHANGELOG.md`.
5. Merge the Version Packages PR — that merge publishes (CI runs on the merge
   commit, then Release publishes).

## Versioning policy

- During `0.x`: breaking changes may land in a **minor** — read the
  changelog. Consumers are our own apps on Dependabot.
- **1.0.0** is cut once Phase 5's H1 (a11y docs) and H2 (visual-regression
  CI) have landed on top of three production apps; from then on the
  discipline above is enforced verbatim — breaking means **major**.
- Apps may lag at most one major behind.

## Infrastructure notes

- **Trusted publishing** (repo → npmjs.com → the package → Settings → Trusted
  Publisher): provider GitHub, organization/user `neuronection`, repository
  `assistant-ui`, workflow filename `release.yml`. No npm token exists in this
  repository. The job mints a short-lived OIDC token (`id-token: write`) and
  npm authorizes the publish from the workflow identity. npm expires an unused
  trusted-publisher configuration after 48 hours, so configure it immediately
  before a release, and publish something within that window.
- `GITHUB_TOKEN` is automatic — never create it as a secret (GitHub rejects
  `GITHUB_`-prefixed names).
- The org `neuronection` must exist on npmjs.com — a scoped package PUT
  404s when the scope/org doesn't exist.
- Repo setting needed: Settings → Actions → General → Workflow permissions
  → "Allow GitHub Actions to create and approve pull requests" (for the
  Version Packages PR).
- `pnpm/packageManager` in package.json pins pnpm for `pnpm/action-setup`.
- Every workflow action is pinned to a commit SHA with its tag in a comment;
  Dependabot's `github-actions` update keeps the pins current. The gitleaks
  tarball is checked against the release's `checksums.txt` before it runs.
- **Provenance** is attached: the Release job puts a shim first on `PATH` that routes changesets' `pnpm publish` to `npm publish --provenance` (dropping the pnpm-only `--no-git-checks`). npm implements the trusted-publishing OIDC exchange; pnpm 11 does not (`NPM_ID_TOKEN` support starts in pnpm 12.12). `id-token: write` on the job supplies the identity, and there is no auth token in `.npmrc`. `setup-node` therefore does not use `registry-url`.
  Verify with
  `curl -s -o /dev/null -w '%{http_code}' https://registry.npmjs.org/-/npm/v1/attestations/@neuronection%2fassistant-ui@<version>`
  — it must be `200`, not `404`. The `publish-smoke` workflow asserts this.

## Verifying a published version

`publish-smoke` (`workflow_run` on Release, or `workflow_dispatch` with a
`version`) installs the registry tarball into a scratch consumer and asserts:

- the exports map resolves for `.`, `./filters`, `./chat-core` and
  `./styles.css`, with the `.d.ts` files present in the tarball;
- the packages actually import;
- an npm provenance attestation exists, and `npm audit signatures` passes;
- npm's version, the `v<version>` tag and the GitHub release all agree (a
  partial publish — npm ok, tag push failed — is otherwise silent).

It opens an issue when it fails on a real Release. Re-run it for any version:
`gh workflow run publish-smoke.yml -f version=0.91.1`. Versions published before
the provenance fix (0.90.0, 0.91.0) fail the attestation assertion by design.


## Bot identity (why the App exists)

A branch pushed with `GITHUB_TOKEN` starts **no workflow**: the PR shows 0
checks. Dispatching the workflow instead runs the jobs, but GitHub excludes a
`workflow_dispatch` suite from the pull request's status rollup, so the required
checks still never count (measured on the 0.91.1 Version PR).

The fix is an actor that is not `GITHUB_TOKEN`. Create once:

1. **Settings → Developer settings → GitHub Apps → New GitHub App**
   - Homepage URL: the repository URL; webhook: off.
   - Repository permissions: **Contents: read & write**, **Pull requests:
     read & write**. Nothing else — neither writer touches
     `.github/workflows/`, and `workflows: write` would let a compromised
     workflow rewrite its own gates.
   - **Where can this GitHub App be installed?** — an org-owned App can keep
     *Only on this account*; a **user-owned** App must be *Any account*, or no
     organization can install it at all (the mistake recorded in the failure table above).
     Owning the App from the `neuronection` org is the tidier option.
   - Install it on `neuronection/assistant-ui`.
2. Generate a private key and store two repository secrets:
   `RELEASE_APP_ID` (the App's ID) and `RELEASE_APP_PRIVATE_KEY` (the `.pem`).

`release.yml` and the `visual-rebaseline` job mint a short-lived installation
token with it (`actions/create-github-app-token`) and push as the App, so the
Version Packages and baselines PRs run their own required checks. `release.yml`
has no CI-dispatch step: the App push starts the suite, and a dispatch would be
a duplicate run. Without the two secrets, a human commit is required — see
below.

Verify the credentials at any time — and prove the App's push really starts CI:

```bash
gh workflow run bot-identity.yml                      # token mints, repo reachable
gh workflow run bot-identity.yml -f probe_pr=true     # + throwaway PR, checks appear, cleanup
```

`bot-identity.yml` also runs weekly: an expired or rotated private key fails
there, instead of surfacing mid-release.

If the token step fails with **`'Issuer' claim ('iss') must be an Integer`**,
`RELEASE_APP_ID` holds the App's *Client ID* (`Iv23…`) rather than its numeric
**App ID**. An inline shape check before every token mint now fails first with
that message (it cannot be a local composite action: those require a checkout,
and the token is minted before checkout).

| Symptom | Cause |
|---|---|
| `Issuer claim ('iss') must be an Integer` | `RELEASE_APP_ID` holds the Client ID (`Iv23…`) or the slug — an inline shape check now names which |
| `Not Found … get-a-repository-installation` | the App is **not installed** on this repository, or is installed with "only select repositories" that exclude it |
| `404` from the Install App page for an org | the App is user-owned and set to **Only on this account**; either switch to **Any account** or own the App from the org |

Verified 2026-11-25: `bot-identity.yml -f probe_pr=true` pushed as
`neuronection-release-bot`, opened a PR, and its 9 checks reported in the PR
rollup — the thing `GITHUB_TOKEN` and `workflow_dispatch` both fail at.

## Recovering a bot PR that shows 0 jobs

Only needed when the App secrets above are absent.

1. **Re-run the workflow** (`gh run rerun <id> --failed`) if a run exists.
2. **Dispatch CI** — `gh workflow run ci.yml --ref <branch>`. The jobs will run
   and pass, but GitHub excludes a `workflow_dispatch` suite from the PR's
   status rollup, so they do **not** satisfy the merge gate; step 3 is still
   required.
3. **Empty commit** on the branch (a real push by a human identity) — the only
   step that unblocks the merge.

## Rolling back a release

- `npm dist-tag add @neuronection/assistant-ui@<previous> latest` — consumers
  get the previous version on the next install.
- **Do not** `npm unpublish` from CI; it is a manual owner decision (72 h
  window) and breaks anyone who already installed the version.
- A partial publish (npm ok, tag/GitHub release missing) is detected by the
  `publish-smoke` parity check; create the missing tag/release, never re-publish
  the same version.

## When publish smoke fails

The version is already on npm — this is an **alert, not a rollback**.

1. **Artifact incomplete** (missing `.d.ts`, broken export): fix forward with a
   patch release. Do not re-publish the same version.
2. **Unusable or wrong contents**: move the tag first —
   `npm dist-tag add @neuronection/assistant-ui@<previous> latest` — then fix
   forward. `npm unpublish` is an owner decision, never a CI step.
3. **Only the parity check failed** (npm ok, tag or GitHub release missing):
   create the missing tag/release; never re-publish the version.
4. **Missing attestation**: the publish ran without `--provenance`. Check the
   Release log for the "Make the publish tool sign its artifacts" step and that
   `id-token: write` is still on the job.

## Required checks

The required contexts for `main` live in repository settings, mirrored in
`.github/required-checks.json`. `scripts/check-required-checks.mjs` (run by
`lint` and `pnpm verify`) fails if a mirrored context no longer matches a job
display name in `.github/workflows/` — a renamed job, especially a matrix row
such as `smoke (react18-tailwind3)`, would otherwise make every PR unmergeable.
Change the ruleset and the mirror in the same step.

## Flaky required checks

A required check that fails and then passes on re-run is a **flake**: re-run it
**once**. If it fails again, treat it as a real race and fix it — the
`auth-gate` status-transition flake was fixed that way. Retrying a second time
hides a bug that will return during a release, when it costs a version.

## When a publish run is red

| Error | Meaning |
|---|---|
| `E404` on `PUT @neuronection/...` | npm org missing on npmjs.com |
| `E403` / "not authorized" | the Trusted Publisher entry does not match `neuronection/assistant-ui` + `release.yml`, or the OIDC token's workflow does not match the configured file |
| "Could not resolve OIDC" / no `ACTIONS_ID_TOKEN_REQUEST_URL` | `id-token: write` is missing on the job, or the trigger was changed back to `workflow_run` |
| "GitHub Actions is not permitted to create or approve pull requests" | Enable the repo setting above, re-run |
