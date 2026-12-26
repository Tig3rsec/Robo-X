<div align="center">

<img src="icon128.png" width="96" alt="RobotScraper icon">

# RobotScraper

**See what your `robots.txt` reveals, and which of those paths still respond.**

A Chrome extension (Manifest V3) for security researchers, bug bounty hunters and web teams.

![Version](https://img.shields.io/badge/version-1.0-00c853) ![Manifest](https://img.shields.io/badge/Manifest-V3-blue) ![Dependencies](https://img.shields.io/badge/dependencies-none-lightgrey)

</div>

---

## Executive summary

`robots.txt` tells search engines where not to look. It is public, so it can also point people to admin panels, staging sites and internal APIs. It is not an access control.

RobotScraper turns that file into a quick exposure check. In one click it reads the `Disallow` rules, requests each path and shows the HTTP status, so a team can see which "hidden" locations are actually reachable.

| Need | What RobotScraper gives you |
|---|---|
| Speed | Scans the current site as soon as you open the popup |
| Clarity | Color-coded status codes and three headline figures |
| Action | A list of paths returning `200 OK`, openable in one click |
| Evidence | Optional export of the scan summary to a text file |

## Product tour

| Launch | Scan summary | Live results |
|:---:|:---:|:---:|
| <img src="screenshots/01-home.png" width="260" alt="Launch screen"> | <img src="screenshots/02-scan-summary.png" width="260" alt="Scan summary with status codes"> | <img src="screenshots/03-live-results.png" width="260" alt="List of reachable URLs"> |

<sub>Screenshots show the extension scanning a local demo site (`demo.test`) with sample data.</sub>

## Features

- **Automatic target detection** from the active tab, or enter any domain
- **`Disallow` parsing** with a status check on every listed path
- **Progress bar and metrics:** paths found, paths accessible, scan time
- **Live Results tab** with **Open All Live URLs**
- **Save results** to `robots_<domain>.txt`
- **No build step and no third-party libraries**

## Installation

1. Download or clone this project.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the `RoboX` folder.
5. Pin **RobotScraper** to the toolbar.

## Usage

1. Visit a site you are authorized to test.
2. Click the RobotScraper icon. **The scan starts immediately.**
3. To scan another domain, type it (for example `example.com`) and click **Initiate Scan**.
4. To export, tick **Save results to file** before clicking **Initiate Scan**.

## Reading the results

| Status | Meaning | Suggested follow-up |
|---|---|---|
| `200` | Reachable | Confirm the content is meant to be public |
| `403` | Forbidden | Access is blocked; the path is still disclosed |
| `404` | Not found | Consider removing the stale rule |
| `410`, `500` | Gone or server error | Review and clean up |
| `ERR` | Request failed | Check connectivity and retry |

A `200` is a lead to verify, not proof of a vulnerability. Some sites return `200` for error pages.

## How it works

```
Active tab / typed domain
        │
        ▼
GET https://<domain>/robots.txt
        │
        ▼
Extract Disallow paths ──► HEAD each path ──► Status, metrics, live list
```

| File | Role |
|---|---|
| `manifest.json` | Extension configuration and permissions |
| `popup.html` | Interface layout |
| `popup.css` | Visual theme |
| `popup.js` | Scan logic and export |

## Permissions and privacy

| Permission | Purpose |
|---|---|
| `tabs`, `activeTab` | Read the current tab's address and open result links |
| `http://*/*`, `https://*/*` | Request `robots.txt` and listed paths on any domain |
| `https://api.allorigins.win/*` | Declared, but not used by the current code |

The code contains no analytics and sends scan results to no external service. Scan requests go to the target domain, which can log them.

## Current limitations

- Scans over HTTPS only
- Checks `Disallow` rules only, ignoring `Allow` and `Sitemap`, across all user agents
- Wildcard rules such as `/*.pdf$` are requested literally
- Paths are checked one at a time, so large files take longer
- Results are cleared when the popup closes

## Proposed roadmap

- [ ] Parse `Sitemap` entries and handle wildcards
- [ ] Parallel requests with rate limiting
- [ ] CSV and JSON export
- [ ] Narrower permissions

## Responsible use

Use RobotScraper only on systems you own or have explicit permission to test, and follow the scope rules of any bug bounty program. You are responsible for how you use it.

## Author

**D4RK TIG3R**

[GitHub](https://github.com/D4RKTIG3R) · [Twitter](https://twitter.com/D4RKTIG3R) · [Bugcrowd](https://bugcrowd.com/D4RKTIG3R) · [HackerOne](https://hackerone.com/D4RKTIG3R)
