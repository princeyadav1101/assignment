# Incidents

## 0. `npm test` did not run

**How it was found:** Ran `npm test` before changing anything (Node 22.22).

**Cause:** Node 22 does not treat `test/` as a directory to search; it tried to load it as a file.

**Fix:** Use `node --test`, which finds the test files itself.
