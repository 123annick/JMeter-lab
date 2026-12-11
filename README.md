# SauceDemo Performance Testing Lab (Apache JMeter)

Performance, scalability and reliability testing of [SauceDemo / Swag Labs](https://www.saucedemo.com/) with Apache JMeter 5.6.3,
including HTML Dashboard reports and a GitHub Actions pipeline.

## Project structure

| Path | Contents |
| --- | --- |
| `jmeter/SauceDemo_Performance_Test.jmx` | **Main JMeter test plan**: 6-step user journey, 5 thread groups (baseline, load, peak, stress, endurance), assertions, think time, listeners |
| `jmeter/SauceDemo_Smoke_Check.jmx` | 1-user, 1-request check that the site is reachable before a real run |
| `docs/Performance_Test_Plan.md` / `.pdf` | Performance Test Plan documentation |
| `docs/Final_Performance_Report.md` | Final performance report summary |
| `reports/<test>/` | `<test>.jtl` raw results and `dashboard/index.html` HTML Dashboard for each run |
| `scripts/run_test.bat` / `run_test.sh` | Run one test and generate its dashboard |
| `.github/workflows/performance-tests.yml` | CI/CD: GitHub Actions pipeline |

## User journey (each virtual user, 2-5 s think time between steps)

| # | Transaction | Request |
| --- | --- | --- |
| T01 | Open home / login page | `GET /` + embedded JS, CSS, images |
| T02 | Login - land on products page | `GET /inventory.html` |
| T03 | Browse product list | `GET /inventory.html` |
| T04 | View product details | `GET /inventory-item.html?id=0..5` |
| T05 | Add to cart / view cart | `GET /cart.html` |
| T06 | Checkout | `GET /checkout-step-one.html`, `/checkout-step-two.html`, `/checkout-complete.html` |

Assertions: HTTP 200 on every request, page text "Swag Labs" on the home page, and an SLA check that flags any response over 2,000 ms.

## Load profiles

| Test | Thread group | Users | Ramp-up | Duration | Command |
| --- | --- | --- | --- | --- | --- |
| Baseline | 01 Baseline - Light load | 50 | 30 s | 3 min | `scripts\run_test.bat baseline` |
| Load | 02 Load - Medium load | 150 | 60 s | 5 min | `scripts\run_test.bat load` |
| Peak load | 03 Load - Peak load | 300 | 90 s | 5 min | `scripts\run_test.bat peak` |
| Stress | 04 Stress - Beyond capacity | 500 | 120 s | 5 min | `scripts\run_test.bat stress` |
| Endurance | 05 Endurance - Soak | 100 | 60 s | 30 min | `scripts\run_test.bat endurance` |

Only one thread group runs at a time (chosen with `-Jtest=`), so each test gets its own dashboard.
Smaller run: add users and seconds, e.g. `scripts\run_test.bat stress 100 120`.

## Requirements

- Java 17 (Java 8+ works)
- Apache JMeter 5.6.3, with `jmeter` on PATH or `JMETER_HOME` set, e.g. `set JMETER_HOME=C:\Tools\apache-jmeter-5.6.3`

## Run manually (without the script)

```
jmeter -n -t jmeter/SauceDemo_Performance_Test.jmx -Jtest=baseline -l reports/baseline/baseline.jtl -e -o reports/baseline/dashboard
```

`-Jtest=` accepts `baseline`, `medium` (load), `peak`, `stress`, `endurance`. Optional: `-Jusers=N -Jduration=SECONDS -Jrampup=SECONDS`.

## CI/CD (GitHub Actions)

The workflow installs Java and JMeter, runs a test in non-GUI mode, generates the HTML Dashboard, fails the build if more than 1% of
requests fail (not applied to stress), and uploads the dashboard as a build artifact.

- Automatic: a 2-minute baseline runs whenever the test plan or workflow changes.
- Manual: **Actions > Performance Tests (JMeter) > Run workflow**, then pick the test.

## Known limitations

- SauceDemo is a single-page app: login, cart and checkout logic run in the browser (JavaScript). JMeter measures how fast the
  server delivers each page and its files, not browser-side processing.
- SauceDemo has no product search, so browsing the product list stands in for "product search".
- SauceDemo is a shared public demo site; server CPU, memory and database could not be monitored.
- All load comes from one machine, which can limit results at high user counts.
