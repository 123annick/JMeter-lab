# SauceDemo Performance Testing Lab (Apache JMeter)

Performance, scalability and reliability testing of [SauceDemo / Swag Labs](https://www.saucedemo.com/) with Apache JMeter 5.6.3,
including HTML Dashboard reports and a GitHub Actions pipeline.

## Where each deliverable is

| Deliverable | File |
| --- | --- |
| Performance Test Plan documentation | `docs/Performance_Test_Plan.md` and `docs/SauceDemo_Performance_Test_Plan.pdf` |
| JMeter test plan | `jmeter/SauceDemo_Performance_Test.jmx` |
| HTML Dashboards | `reports/<test>/dashboard/index.html` for baseline, load, peak, stress and endurance |
| CI/CD integration | `.github/workflows/performance-tests.yml` |
| Final performance report | `docs/Final_Performance_Report.md` |

Supporting files: `scripts/` runs a test, `jmeter/report.properties` holds the report settings, and
`jmeter/SauceDemo_Smoke_Check.jmx` is a one-request check that the site is up.

## How the JMeter test plan works

The plan has four parts, in this order:

1. **Shared settings** - the site address, browser headers and cookies. They apply to every request.
2. **User Journey** - the steps of one visit, written once in a Test Fragment.
3. **Five thread groups** - one per test. Each one only sets its users, ramp-up and duration, then runs the User Journey
   through a Module Controller.
4. **Listeners** - Summary Report, Aggregate Report and View Results Tree (off, for debugging only).

### The user journey

| # | Step | Request |
| --- | --- | --- |
| T01 | Open home page | `/` plus its JavaScript, CSS and images |
| T02 | Login | `/?/inventory.html` |
| T03 | Search product (browse list) | `/?/inventory.html` |
| T04 | View product details | `/?/inventory-item.html&id=0..5` (random product) |
| T05 | Add to cart | `/?/cart.html` |
| T06 | Checkout | `/?/checkout-step-one.html`, `/?/checkout-step-two.html`, `/?/checkout-complete.html` |

- **Timer:** each user waits 2 to 5 seconds before each request.
- **Assertions:** status is 200, the page contains "Swag Labs", and the response takes less than 2 seconds.
- **Why `/?/`:** SauceDemo is a single-page app. Asking for `/inventory.html` directly returns 404, and the browser is then
  redirected to `/?/inventory.html`, which returns 200. The test uses that final address.

### The five tests

| Test | Users | Ramp-up | Duration | Command |
| --- | --- | --- | --- | --- |
| Baseline | 50 | 30 s | 3 min | `scripts\run_test.bat baseline` |
| Load | 150 | 60 s | 5 min | `scripts\run_test.bat load` |
| Peak | 300 | 90 s | 5 min | `scripts\run_test.bat peak` |
| Stress | 500 | 120 s | 5 min | `scripts\run_test.bat stress` |
| Endurance | 100 | 60 s | 30 min | `scripts\run_test.bat endurance` |

Only one thread group runs at a time, so each test gets its own dashboard. The number of users is written like this:

```
${__jexl3("${__P(test,baseline)}" == "peak" ? ${__P(users,300)} : 0)}
```

It reads: if the chosen test is `peak`, use 300 users; otherwise use 0. The script chooses the test with `-Jtest=peak`.

## Run a test

You need Java 8 or newer (17 was used) and Apache JMeter 5.6.3. Tell the script where JMeter is, then run a test:

```
set JMETER_HOME=C:\Tools\apache-jmeter-5.6.3
scripts\run_test.bat baseline
```

In PowerShell, use `$env:JMETER_HOME = "C:\Tools\apache-jmeter-5.6.3"` for the first line. On Linux or macOS, put `jmeter` on PATH
and use `./scripts/run_test.sh baseline`.

For a smaller run, add users and seconds: `scripts\run_test.bat stress 100 120`. Each run replaces that test's previous results.

## CI/CD (GitHub Actions)

The workflow installs Java and JMeter, runs a test, creates the HTML Dashboard and saves it as a downloadable artifact. The build
fails if more than 1% of requests fail (not checked for stress, where failures are expected).

- **Automatic:** a 2-minute baseline runs when the test plan, scripts or workflow change.
- **By hand:** Actions > Performance Tests (JMeter) > Run workflow, then pick a test.

## Known limitations

- Login, cart and checkout logic run in the browser (JavaScript). JMeter measures how fast the server delivers the pages, not
  that browser work.
- SauceDemo has no product search, so browsing the product list stands in for it.
- SauceDemo is a public site we do not control, so its CPU, memory and disk could not be monitored.
- All load comes from one computer and one internet connection, which can limit results at high user counts.
