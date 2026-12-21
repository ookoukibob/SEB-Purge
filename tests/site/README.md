# Browser fixture test site

> Experimental, local-only browser behavior harness. Not a SEB test suite.

## Run

Requires Python 3.10+; no third-party packages are needed.

```bash
cd tests/site
python serve.py --port 8000
```

Open `http://127.0.0.1:8000/probe.html`. Keep the page on that hostname for the whole run. The iframe fixture deliberately uses `localhost` as its alternate hostname (or vice versa) to create a different origin while reaching the same local server.

## What it covers

- Basic document and JavaScript execution.
- A small controlled-input state model (not React internals).
- Same-origin, cross-origin, and sandboxed iframe behavior.
- Subresource Integrity (SRI) success/failure observations.
- Unicode code-point, UTF-16 code-unit, and UTF-8 byte counts for a large DOM text node.
- A local HTTP server's static-file handling and gzip negotiation.

## Explicit exclusions

This site does not configure or use a proxy, intercept traffic, connect to SEB, modify an exam page, call an AI/model API, extract exam content, or submit answers. The planned panel stub is intentionally excluded because it belongs to the separate page-integration path, not this standalone fixture harness. It is not intended to test or defeat browser lockdown or examination controls.

## Important interpretation limits

- A script element's `error` event alone does not prove SRI blocked the script. The SRI fixture also performs a same-origin fetch check for the bad-hash resource; the result is reported separately.
- An iframe `load` event alone does not prove the child document executed. The frame fixture uses a child-to-parent ready message and checks the sending `contentWindow`.
- The Unicode metrics `big-codepoints`, `big-utf16-units`, and `big-utf8-bytes` measure only the text content of `#big`, not the HTTP response body.
- `spa.html` is a simplified controlled-input model, not a reproduction of React or any other framework's internals.
- `report.js` maintains one active run per page. Runs are serial; same-page concurrent runs are unsupported.
- The probe page and fixtures may have different origins (notably `127.0.0.1` and `localhost`). Their localStorage areas are therefore independent. The consolidated report is persisted only by the probe page.
- The server supports gzip negotiation for test purposes; it is not a production web server.

## Status

Experimental. No browser baseline is implied by committing these files. Record browser name/version, OS, server command, and date when collecting results. A green result means only that the specific fixture assertion passed in that run.
