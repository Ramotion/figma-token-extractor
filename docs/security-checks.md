# Security Checks

This repository — a set of Node scripts that extract component tokens from Figma SVG exports — follows the internal secure tool
baseline, the same one the design-system repository uses. The goal is to catch
common mistakes early, before they reach the remote repository.

## Local Setup

Install the local pre-commit runner with Python tooling. `pipx` is preferred
because it keeps the CLI isolated from project dependencies:

```sh
pipx install pre-commit
```

If `pipx` is not available, install `pre-commit` with your standard Python
tooling:

```sh
python3 -m pip install --user pre-commit
```

On Windows, `py` may be the available Python launcher:

```sh
py -m pip install --user pre-commit
```

Install the native Gitleaks binary for your OS. See
[Install Gitleaks](#install-gitleaks) for macOS, Linux, and Windows options.

Verify both CLIs before installing the hook:

```sh
pre-commit --version
gitleaks version
```

Install the Git hook after the repository is initialized as a Git working tree:

```sh
pre-commit install
```

To make future cloned or initialized repositories fail commits when
`.pre-commit-config.yaml` exists but `pre-commit install` was forgotten, install
the pre-commit Git template hook once on the machine:

```sh
pre-commit init-templatedir ~/.git-template
```

This does not modify existing clones retroactively. Run `pre-commit install` in
existing working trees.

Run configured hooks manually against staged changes:

```sh
git add .
pre-commit run
```

### After Cloning This Repository

Hooks are not versioned by Git, so every clone needs the install step:

```sh
pipx install pre-commit
# Install gitleaks for your OS. See "Install Gitleaks" below.
pre-commit install
```

If `pre-commit install` fails with `command not found: pre-commit`, install the
CLI first:

```sh
pipx install pre-commit
```

Commits created before the hook was installed are not rechecked automatically.
Run a full working tree scan manually:

```sh
gitleaks dir --redact --verbose .
```

If the manual run finds issues, fix them and create a follow-up commit. GitLab CI
will still run after push, but local hooks catch problems earlier.

## Local Pre-Commit Hygiene Checks

The pre-commit configuration includes managed hooks from
`pre-commit/pre-commit-hooks`. These hooks are installed and cached by
`pre-commit`; developers do not need to install separate OS packages for them.

Configured checks:

- `detect-private-key` blocks committed private key material.
- `check-merge-conflict` blocks unresolved merge conflict markers.
- `check-yaml` validates YAML syntax.
- `check-toml` validates TOML syntax.
- `check-json` validates JSON syntax.

`check-added-large-files` is intentionally not enabled. Add it with a size limit
only when the repository starts committing assets.

## Commit Protection Boundaries

Use these checks as layered controls, not as one interchangeable mechanism:

- Local `pre-commit` hooks block local Git commits only after `pre-commit install`
  was run in the working tree or `pre-commit init-templatedir` was installed on
  the developer machine before cloning.
- GitLab Web IDE, GitLab UI edits, and GitLab API commit creation do not run
  local developer hooks from `.git/hooks`.
- GitLab CI secret detection runs after commits are pushed or merge request
  pipelines are created. This is useful for reporting and remediation, but it is
  not the same as preventing the commit from entering the remote repository.
- GitLab Secret Push Protection, push rules, or custom pre-receive hooks are the
  correct server-side layer when a project must reject secrets before accepting a
  push or Web IDE commit. Availability depends on the GitLab instance, version,
  license tier, and project or group settings.

For team onboarding, install the Git template hook once per developer machine:

```sh
pre-commit init-templatedir ~/.git-template
```

For remote-side enforcement, enable GitLab Secret Push Protection for the
project or group when available, then test it with a disposable fake token in a
temporary branch before relying on it for production repositories.

See [gitlab-secret-push-protection.md](gitlab-secret-push-protection.md) for
setup options, cost considerations, Web IDE behavior, and fallback controls.

## Secret Detection

Secrets are checked with Gitleaks.

### Install Gitleaks

Gitleaks must be available as `gitleaks` in `PATH` before the local pre-commit
hook can run it.

Preferred cross-platform option:

1. Open the official Gitleaks releases page:
   <https://github.com/gitleaks/gitleaks/releases>
2. Download the archive that matches the developer machine:
   `darwin` for macOS, `linux` for Linux, or `windows` for Windows.
3. Extract the archive.
4. Move `gitleaks` or `gitleaks.exe` into a directory that is already in `PATH`,
   or add that directory to `PATH`.
5. Open a new terminal and verify the install:

   ```sh
   gitleaks version
   ```

macOS package manager option:

```sh
brew install gitleaks
gitleaks version
```

Linux release binary example:

```sh
mkdir -p "$HOME/.local/bin"
# Download the Linux archive from the official releases page, then extract it.
tar -xzf gitleaks_<version>_linux_<arch>.tar.gz
mv gitleaks "$HOME/.local/bin/"
gitleaks version
```

Make sure `$HOME/.local/bin` is in `PATH`. If it is not, add it in the shell
profile used by the developer's terminal.

Windows release binary example:

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\bin"
# Download the Windows zip from the official releases page, then extract it.
Move-Item .\gitleaks.exe "$env:USERPROFILE\bin\gitleaks.exe"
gitleaks version
```

Make sure `%USERPROFILE%\bin` is in the user `Path` environment variable, then
restart the terminal.

Docker can be used for manual scans, but it is not the recommended local
pre-commit setup because the configured hook expects a native `gitleaks` command
in `PATH`.

After installing Gitleaks locally, verify it:

```sh
gitleaks version
```

Manual full working tree scan:

```sh
gitleaks dir --redact --verbose .
```

Manual Git history scan:

```sh
gitleaks git --redact --verbose .
```

Docker alternative:

```sh
docker run --rm -v "$PWD:/repo" -w /repo ghcr.io/gitleaks/gitleaks:v8.24.2 git --redact --verbose .
```

The local pre-commit hook runs the installed `gitleaks` binary with
`gitleaks git --pre-commit --staged --redact --verbose`. This scans only the
content staged for commit, so ignored local files such as `.env` do not block a
commit unless they are explicitly staged. The repository-level `.gitleaks.toml`
extends the default Gitleaks rules instead of replacing them. Keep this
configuration unless there is a documented reason to customize it.

This hook uses `language: system`, so it does not build Gitleaks from source and
does not depend on the local Go toolchain.

The `require-local-tools` hook runs first and blocks commits with an explicit
installation message when `gitleaks` is missing.

If an older clone fails while installing a remote Gitleaks hook with a Go error
such as `invalid go version` or `unknown directive: toolchain`, make sure the
latest boilerplate config is used, Gitleaks is installed for your OS, and clear
the old pre-commit environment:

```sh
pre-commit clean
pre-commit run
```

If a real secret is detected:

1. Remove the secret from the repository.
2. Rotate or revoke the exposed credential.
3. Check whether the secret exists in Git history.
4. Open a follow-up task if history cleanup or incident handling is required.

## Forbidden File Checks

The `forbidden-files` GitLab CI job blocks files that should not be committed at
all, even when a secret scanner does not detect a known token pattern inside
them.

The check is implemented in `scripts/ci/check_forbidden_files.py` and currently
blocks common examples such as:

- `.env`, `.env.*`, `.secret`, and `.secrets.*`;
- private key names such as `id_rsa`, `id_ed25519`, `id_ecdsa`, and `id_dsa`;
- certificate and key files such as `*.pem`, `*.key`, `*.p12`, `*.pfx`,
  `*.crt`, `*.cer`, `*.csr`, and `*.jks`;
- local credential files such as `.netrc`, `.pypirc`, and `*.kubeconfig`;
- database and backup files such as `*.dump`, `*.sql.gz`, `*.sqlite`,
  `*.sqlite3`, `*.db`, `*.bak`, and `*.backup`.

Plain `.sql` files are not blocked by default because some tools use SQL files
for migrations or seed scripts. Obvious dump names such as `dump.sql`,
`database.sql`, and `backup.sql` are blocked.

This repository has no npm dependencies, so `.npmrc` is ignored entirely.

Use `.env.example`, `.env.sample`, `.env.template`, or `.env.dist` for
documented placeholder configuration. If a blocked file is a valid false
positive, document the reason in the merge request and update
`scripts/ci/check_forbidden_files.py` deliberately instead of bypassing the
pipeline silently.

## Dependency Vulnerability Scanning

Dependency vulnerabilities are checked in GitLab CI with GitLab Dependency
Scanning when supported manifests or lockfiles are present. OSV-Scanner remains
available as an optional local/manual check because it is useful across many
ecosystems and can be run before pushing.

Install OSV-Scanner locally only when you want to run the optional manual
dependency check. See [Install OSV-Scanner](#install-osv-scanner) for
cross-platform setup options.

### Install OSV-Scanner

OSV-Scanner must be available as `osv-scanner` in `PATH` only when developers
want to run the optional local dependency scan. It is not required for the
configured pre-commit hook.

Preferred cross-platform option:

1. Open the official OSV-Scanner installation page:
   <https://google.github.io/osv-scanner/installation/>
2. Download the release binary for Linux, macOS, or Windows from the linked
   GitHub releases page.
3. Move `osv-scanner` or `osv-scanner.exe` into a directory that is already in
   `PATH`, or add that directory to `PATH`.
4. Open a new terminal and verify the install:

   ```sh
   osv-scanner --version
   ```

Package manager examples:

```sh
brew install osv-scanner
scoop install osv-scanner
winget install Google.OSVScanner
pacman -S osv-scanner
apk add osv-scanner
```

Go install option:

```sh
go install github.com/google/osv-scanner/v2/cmd/osv-scanner@latest
```

This requires Go to be installed and the Go binary install directory to be in
`PATH`.

After installing OSV-Scanner locally, verify it:

```sh
osv-scanner --version
```

Manual scan:

```sh
osv-scanner scan source --recursive --config ./osv-scanner.toml .
```

Manual JSON report:

```sh
osv-scanner scan source --recursive --config ./osv-scanner.toml --format json --output-file osv-scanner-results.json .
```

Docker alternative:

```sh
docker run --rm -v "$PWD:/src" ghcr.io/google/osv-scanner:v2.2.4 scan source --recursive --config /src/osv-scanner.toml /src
```

OSV-Scanner works from supported manifests and lockfiles such as `package-lock.json`,
`pnpm-lock.yaml`, `yarn.lock`, `go.mod`, `Cargo.lock`, `poetry.lock`,
`requirements.txt`, `Gemfile.lock`, `composer.lock`, and similar ecosystem files.

Limitations:

- An empty repository has no dependencies to scan.
- Results are only as precise as the manifests and lockfiles committed by the
  tool.
- Custom or unsupported dependency formats need a project-specific scanning plan.

## GitLab CI

The GitLab pipeline runs two stages: `security` and `test`. The `test` stage
runs `npm test` and `npm run check`, so a broken build fails the pipeline.

The security checks are:

- The `forbidden-files` job blocks environment files, private keys,
  certificates, database dumps, and similar files by path or filename before
  relying on content-based scanners.
- GitLab Secret Detection scans committed code for secrets and publishes a
  native `secret_detection` report that GitLab can show in pipeline security
  views and merge request security widgets when the project tier supports them.
- GitLab Dependency Scanning scans supported dependency manifests and lockfiles
  and publishes a native `dependency_scanning` report for GitLab security views
  when the project tier supports them.
- GitLab SAST jobs are provided by `Jobs/SAST.gitlab-ci.yml` and run where
  GitLab has a matching analyzer for the committed source code.

The CI dependency scan is intentionally GitLab-native so findings can appear in
merge requests, the pipeline Security tab, and vulnerability views where the
project tier supports them. OSV-Scanner is documented as a local fallback for
manual checks and unsupported workflows.

GitLab Web IDE commits are covered by this pipeline after the commit is created.
They do not run local `pre-commit` hooks. If the repository requires blocking
secrets before the remote commit is accepted, use GitLab Secret Push Protection
or another server-side pre-receive control in addition to this CI configuration.

## Dependency Update Automation

Renovate is configured with the recommended preset in `renovate.json`. To use
it, run a Renovate bot and connect it to the GitLab project or group. After the
bot runs, it creates dependency update merge requests and a Dependency Dashboard
issue. Automerge is intentionally not enabled.

## Static Analysis

The baseline static analysis is GitLab SAST, which runs on the committed
TypeScript and JavaScript sources. There is no ESLint configuration yet; add one
only as a deliberate decision, together with the CI job that enforces it.

## Files That Must Not Be Committed

Do not commit:

- `.env`, `.env.*`, or files containing live credentials.
- Private keys, certificates, tokens, API keys, or service account credentials.
- Local IDE settings that are specific to one machine.
- The `input/` SVG exports and `generated/` fragments, which are scratch space,
  dependency folders, cache folders, and logs.
- Production data, customer data, or database dumps.

Lockfiles are allowed and generally expected when a tool has dependencies.

## False Positives

Do not bypass a finding silently.

For Gitleaks:

- Prefer replacing sample-looking values with obvious placeholders such as
  `example-token` or `replace-me`.
- If an allowlist is necessary, add it to `.gitleaks.toml` with a clear reason
  and a link to the issue or merge request that approved the exception.
- Inline `gitleaks:allow` comments should be rare and must explain why the value
  is safe.

For GitLab Dependency Scanning:

- Prefer upgrading or replacing the vulnerable dependency.
- If a vulnerability is not exploitable, document the reason in the merge
  request or GitLab vulnerability workflow.
- Keep lockfiles committed so dependency findings are reproducible.

For Renovate:

- Review generated dependency update merge requests before merging.
- Do not enable automerge by default for internal tools unless the tool has
  reliable tests.
- Keep the generated lockfile changes in the Renovate merge request.

For OSV-Scanner:

- Prefer upgrading or replacing the vulnerable dependency.
- If a vulnerability is not exploitable, add an `osv-scanner.toml` ignore entry
  with the vulnerability ID, reason, owner, and review date.
- Time-bound exceptions should be reviewed before they expire.

For GitLab SAST:

- Review the data flow and affected file before dismissing.
- Record the reason for dismissal in GitLab or in the related merge request.
- If the finding is valid, fix it in the tool that introduced it.

## Adapting This Baseline

Keep the checks in place. When the repository needs a new stack-specific check,
add it as an extra CI job instead of relaxing an existing one, and document the
reason in the merge request.
