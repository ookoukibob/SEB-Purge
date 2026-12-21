# SEB-Purge

> Experimental browser fixture harness — work in progress.

This repository currently hosts an isolated browser-behavior test site under
`tests/site/`. It is intended for testing ordinary browser behavior against
locally served, self-authored fixtures.

## Scope

- No proxy configuration or traffic interception.
- No Safe Exam Browser integration.
- No model/API integration.
- No exam-page modification, answer extraction, or answer submission.
- No claim of compatibility with SEB or any managed/locked-down environment.

See [tests/site/README.md](tests/site/README.md) for setup, fixture inventory,
test limitations, and the current experimental status.

The test harness is exploratory. Results describe only the tested browser,
local server, and fixtures; they are not security guarantees.
