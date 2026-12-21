# Manual test checklist

## Environment record

- [ ] Browser and exact version recorded
- [ ] OS/version recorded
- [ ] Python version recorded
- [ ] Server started from `tests/site/`
- [ ] Probe opened at `http://127.0.0.1:8000/probe.html` or `http://localhost:8000/probe.html`
- [ ] No browser extensions or policies changed specifically for this test (record any that are present)

## Fixtures

- [ ] `plain.html`: document and script marker
- [ ] `spa.html`: naive wrapped setter is reverted; native setter path is accepted by the simplified model
- [ ] `frame.html`: same-origin child handshake and DOM access
- [ ] `frame.html`: cross-origin child handshake and DOM restriction
- [ ] `frame.html`: sandbox child handshake and opaque-origin observation
- [ ] `csp.html`: correct SRI resource loads and executes
- [ ] `csp.html`: wrong-hash resource is available over HTTP but does not execute
- [ ] `csp.html`: Unicode text metrics agree with server-generated expected values

## Server

- [ ] `Accept-Encoding: gzip` permits gzip
- [ ] `gzip;q=0` disables gzip
- [ ] `gzip;q=0, *;q=1` keeps gzip disabled (explicit coding preference wins)
- [ ] compressed response Content-Length matches compressed bytes
- [ ] path traversal attempts are rejected

## Reporting

- [ ] Baseline run completed
- [ ] Retest run completed
- [ ] No fixture left in an unexecuted state
- [ ] Browser/environment details recorded alongside exported JSON
- [ ] Failures inspected; do not treat an unexplained improvement as proof of correctness

## Known limitations

- iframe `load` and `error` events are browser-level signals, not definitive network diagnostics; child readiness is confirmed separately through a message.
- A same-origin fetch confirms the bad-hash resource is retrievable, not that every possible browser/network failure mode has been eliminated.
- This harness does not test SEB, proxy interception, TLS interception, browser policy enforcement, or examination workflows.
