# Incidents

## 0. `npm test` did not run

**How it was found:** Ran `npm test` before changing anything (Node 22.22).

**Cause:** Node 22 does not treat `test/` as a directory to search; it tried to load it as a file.

**Fix:** Use `node --test`, which finds the test files itself.


## 1. Late-night leads were missing from the summary

**How it was found:** With an AI tool, we read the summary code and added a test with the server clock set to UTC. The test failed.

**Cause:** The start of the day did not say it was India time. The live server uses UTC, so leads from 12:00 AM to 5:29 AM were missed.

**Fix:** The start time now says India time (+05:30). The README was corrected too.


## 2. "Leads today" dropped back to zero

**How it was found:** With an AI tool, we read the server code and added a test with two copies of the app. The copies did not share the count.

**Cause:** Each copy of the server kept its own count in memory. A new or restarted copy started from zero.

**Fix:** The count now comes from the database, using the India date.

## 3. The leads list was very slow

**How it was found:** With an AI tool, we read the leads list code and saw database queries inside a loop. A test counted the queries.

**Cause:** The app made two extra queries for every lead. With 400 leads, that is about 800 queries.

**Fix:** One query now gets everything. An index was also added to make counting notes faster.

## 4. A sales manager could see Accounts leads

**How it was found:** With an AI tool, we checked the access rules and every page that opens a lead. We added a test with a sales manager.

**Cause:** Managers were treated like admins and could see every lead. Also, opening a lead or adding a note did not check access.

**Fix:** Managers now see only their team's leads. Opening a lead and adding a note use the same rule.