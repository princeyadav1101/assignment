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


## 5. Notes showed up empty

**How it was found:** With an AI tool, we read the database migration files. A test with an old note showed that its text was not copied.

**Cause:** The migration made a new column for note text, but its condition was wrong, so nothing was copied. The old text was still safe.

**Fix:** A new migration copies the old text into the new column. The old migration was not edited because it had already run on the live site. The sample data script was fixed too.


## 6. Some leads and thank-you emails came twice

**How it was found:** With an AI tool, we saw that each form had a submission ID that the server never checked. A test sent the same form twice at once.

**Cause:** Each tap on Send made a new lead and a new email.

**Fix:** The database now blocks a repeated submission ID, and only a new lead gets an email. The Send button is turned off while sending. Old duplicates are not deleted. If an email fails, the lead is still saved, but the email is not sent again.

## Noticed but not changed

- There is no real login, so anyone can act as any user.
- The daily summary link is not protected and shows lead names and emails.
- The sales head's summary also includes Accounts leads. This should be confirmed.