# GitLab Secret Push Protection

This document helps developers and GitLab administrators decide whether to use
GitLab Secret Push Protection in addition to this repository's local
`pre-commit` hooks and CI security scans.

## Why This Exists

Local `pre-commit` hooks protect only local Git commits after the hook is
installed. They do not run for commits created in GitLab Web IDE, GitLab UI, or
the GitLab API.

The pipeline Secret Detection job runs after GitLab accepts a commit or merge
request pipeline. It can report leaked secrets, but it does not prevent the
secret from entering the remote repository.

GitLab Secret Push Protection is the server-side layer for blocking supported
secret patterns before GitLab accepts a push or Web IDE commit.

## Availability And Cost

GitLab currently documents Secret Push Protection as a GitLab Ultimate feature
for GitLab.com, GitLab Self-Managed, and GitLab Dedicated.

Before relying on it, verify the current GitLab plan and instance version:

- GitLab Secret Push Protection:
  <https://docs.gitlab.com/user/application_security/secret_detection/secret_push_protection/>
- Project security settings API:
  <https://docs.gitlab.com/api/project_security_settings/>

For GitLab Self-Managed and GitLab Dedicated, an instance administrator must
allow Secret Push Protection before project owners can enable it.

## Recommended Decision

Use the free/local baseline when the project can tolerate post-commit detection:

- `.gitignore` blocks common local secret files from accidental `git add .`.
- Local `pre-commit` plus Gitleaks blocks local commits after developers install
  the hook.
- GitLab CI Secret Detection reports leaks after push or merge request creation.

Add GitLab Secret Push Protection when the project needs remote-side prevention:

- Developers use GitLab Web IDE, GitLab UI edits, or API-created commits.
- The repository handles credentials, production configuration, customer data,
  deployment automation, or privileged internal tooling.
- The team needs GitLab to reject supported secret patterns before accepting
  them into the remote repository.

If GitLab Ultimate is not available, consider self-managed alternatives such as
custom pre-receive hooks, stricter protected branch rules, required merge
requests, and security approval policies. These do not fully replace Secret Push
Protection, but they reduce the chance that a secret reaches protected branches.

## Enable In A Project

Prerequisites:

- Project role: `Security Manager`, `Maintainer`, or `Owner`.
- For GitLab Self-Managed or GitLab Dedicated: the instance administrator has
  allowed Secret Push Protection.

UI path:

```text
Project > Secure > Security configuration > Secret push protection
```

Turn on the `Secret push protection` toggle and test it in a temporary branch
with a disposable fake token before rolling it out broadly.

## Enable With The API

Project-level API example:

```sh
curl --request PUT \
  --header "PRIVATE-TOKEN: <token>" \
  --data "secret_push_protection_enabled=true" \
  --url "https://gitlab.example.com/api/v4/projects/<project_id>/security_settings"
```

Use a token owned by a user with `Maintainer` or `Owner` permissions. Never
commit this token or paste a real token into examples, issues, or merge request
descriptions.

For group-wide rollout, use the GitLab group security settings API when it is
available on the instance. Roll out gradually and document any excluded projects.

## Web IDE Behavior

GitLab Web IDE commits do not run this repository's local `pre-commit` hook.
When Secret Push Protection is enabled and supported by the GitLab version, the
server-side check can block Web IDE commits before they are accepted.

On older GitLab versions, Web IDE support depended on feature flags. Verify the
instance version before relying on Web IDE blocking behavior. GitLab 17.11 made
the relevant Web IDE push support generally available according to GitLab's
documentation history.

## Known Limits

Secret Push Protection is not a complete secret-management strategy:

- It detects selected high-confidence secret patterns, not every possible secret.
- It can be skipped with GitLab-supported bypass mechanisms, which should be
  monitored through audit logs.
- It has coverage limits for large files, large diffs, binary files, excluded
  paths, and some unchanged or moved content.
- It should be used with pipeline Secret Detection for defense in depth.
- Any real secret that was committed or pushed must still be rotated or revoked.

## Operational Checklist

1. Confirm whether the GitLab plan includes Ultimate features.
2. Confirm the GitLab instance version and Web IDE support.
3. For Self-Managed or Dedicated, ask an administrator to allow Secret Push
   Protection at the instance level.
4. Enable the setting for one pilot project.
5. Test a blocked push and a blocked Web IDE commit with disposable fake data.
6. Document the response process for blocked pushes and false positives.
7. Roll out to the group or remaining projects if the pilot is acceptable.
