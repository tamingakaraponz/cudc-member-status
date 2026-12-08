# CUDC Member Status

**A mobile-first membership status portal for Chulalongkorn University Dance Club.**

A web app that lets the club's roughly 300 members check their own status and activity record. It reads the club's Google Sheets directly, so members never have to dig through the spreadsheet themselves.

**Tech stack:** HTML · CSS · JavaScript · Google Apps Script · Google Sheets  
**Interface:** English · Mobile-first · Responsive desktop

**Live demo:** [tamingakaraponz.github.io/cudc-member-status](https://tamingakaraponz.github.io/cudc-member-status/) (fictional data only; not connected to the club's Google Sheet)

## Screenshots

Captured from a local preview using fictional demo data (no real member data).

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-search.jpg" width="240" alt="Search page on mobile with Last updated shown under the title"><br><sub>Search</sub></td>
    <td align="center"><img src="docs/screenshots/mobile-result.jpg" width="240" alt="Member result card with status, Dancer, Staff and Workshop counts and activities"><br><sub>Member result</sub></td>
    <td align="center"><img src="docs/screenshots/mobile-matches-help.jpg" width="240" alt="Two matching members to choose from, with the help panel open"><br><sub>Duplicate phone + help button</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/screenshots/desktop-choreo.jpg" width="720" alt="Choreo member result on desktop"><br><sub>Desktop · Choreo member</sub></p>

## Problem & solution

Activity and status records are updated in Google Sheets all the time. This project gives members a simple way to look themselves up by student ID or phone number and see the latest recorded data, including when more than one record matches.

## Features

- Search by full student ID or phone number; dashes, spaces, Thai digits and +66 are handled
- Shows the status from the sheet, Dancer / Staff / Workshop counts and the activity list; Choreo members use data from the Choreo tab
- Reads fresh data on every search, with loading, not-found and error states
- Responsive UI in a single violet palette, Plus Jakarta Sans (Noto Sans Thai for Thai text), with the sheet's last-updated date shown on the first screen
- Once a member is found, the search card hides and only the result card remains; a floating "?" button shows contact details
- Activity names use the sheet's column headers exactly as written
- Demo members for testing the deployed site without touching the real sheet (turn off with `DEMO_ENABLED = false` in `Code.gs`)

## How it works

```mermaid
flowchart LR
    A["Member searches"] --> B["HTML / CSS / JavaScript"]
    B -->|"google.script.run"| C["Google Apps Script"]
    C -->|"Read current data"| D["Google Sheets"]
    D --> C
    C -->|"Display fields only"| B
```

## Development & collaboration

Built and refined from the club's requirements: gathering needs, designing mobile-first, trial use, and iterating on feedback. AI assistance was used for development and testing.

## Testing & limitations

- **19 + 11 automated checks** (`test-identifiers.cjs` and `test-demo-members.cjs`) exercise the backend with fictional data and a mocked SpreadsheetApp, covering phone formats, duplicate records, Workshop and Choreo
- A basic `/exec` check sent **10 not-found searches from 10 tabs in one browser**; all returned. This is not a test of 300 concurrent users
- One Workshop result was checked against a sample sheet, and the developer confirmed Choreo was tested; other accounts and real data should be verified before wider rollout
- There is no login: anyone who knows another member's student ID or phone number can view what the site shows for them. The searched number is sent to the backend but never returned in the response
- A blank activity cell does not confirm non-attendance, and Last updated is the value typed into `ชีต4!B10`, not a time the system detects

## Future improvements

- Test concurrent use across varied devices and accounts, recording speed and errors
- Review identity verification with the club admins if access must be limited to each member's own record

## Set up in Google Apps Script

1. Create an Apps Script project with an account that can read the target Google Sheet
2. Copy `Code.gs` into the script file, and create an HTML file named `Index` from `Index.html`
3. To use the same settings, open **Project Settings → Show appsscript.json** and copy `appsscript.json`
4. Check that `CUDC_CONFIG` in `Code.gs` matches the spreadsheet and the `Attendance` tab; the `Choreo` and `ชีต4` tabs must have the structure the code expects
5. **Deploy → New deployment → Web app**, run as the deploying account, choose who can access it, then grant the permissions Google asks for
6. Test with the `/dev` link, and test the `/exec` link with an account that cannot open the sheet, before sharing it with members

The Spreadsheet ID and the LINE contact in the source are visible in this public repository. Change them to your own before reusing the code, and never upload member data files to GitHub.

## Updating the deployed site

After changing the code, paste the changed files into Apps Script and save, then **Deploy → Manage deployments → Edit → New version → Deploy** to update the existing deployment. Pushing to GitHub alone does not update the `/exec` site.

## Tests

With Node.js, run `node test-identifiers.cjs` and `node test-demo-members.cjs` to test searches with fictional data and a mocked SpreadsheetApp. These tests do not confirm the live Google Sheets connection, other users' permissions, or performance under concurrent searches.

### GitHub Pages demo

`docs/index.html` is built from `Index.html` + `Code.gs` by `node tools/build-pages-demo.cjs`. `Code.gs` runs in the browser against an empty fake sheet, so only the demo members below can be found and no real Google Sheets data is accessed. Re-run the command before committing whenever `Index.html` or `Code.gs` changes.

### Demo members

Search the deployed site or the demo with these fictional numbers (they are not in the real sheet):

| Search for | Result |
|---|---|
| `6999999901` | Qualified |
| `6999999902` | Unqualified |
| `6999999903` | Choreo |
| `6999999904` | Not recorded |
| `0999999905` | Two members share this phone; pick one |

Never put real student IDs, phone numbers, names or sheet files in tests, issues or commits to this repository.
