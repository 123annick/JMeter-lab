# Performance Test Plan — SauceDemo

**Application under test:** SauceDemo / Swag Labs — https://www.saucedemo.com/
**Tool:** Apache JMeter 5.6.3, Java 17
**Prepared by:** [Your name] · **Version:** 1.0

## 1. Introduction
This plan describes performance testing of SauceDemo using Apache JMeter. It defines the scope, approach, workloads, resources, schedule, entry/exit criteria and deliverables. An initial one-user smoke check of the home page returned HTTP 200 OK in 523 ms (connect time 100 ms, latency 200 ms, 2,723 bytes, zero errors). It confirmed the site was reachable before the main tests.

| Item | Detail | Meaning |
|---|---|---|
| Purpose | Define scope, approach, workloads, schedule and exit rules for JMeter performance testing. | Why testing is performed |
| AUT | https://www.saucedemo.com/ | Website being assessed |
| Requirements | Lab brief: login, product browsing, product details, cart, checkout; baseline, load, stress, endurance. | Source of test scope |
| Evidence | JMX test plan, JTL results, HTML dashboards, CI workflow runs and final report. | Where evidence is kept |

## 2. Test Objectives
- **Response time:** 90th percentile under 2 seconds for all critical transactions.
- **Throughput:** target 500 requests per second.
- **Error rate:** no more than 1% of requests fail under maximum load.
- **Scalability:** measure how response time and throughput change as users rise from 50 to 300 and beyond.
- **Stability:** confirm performance does not degrade during a sustained 30-minute run.
- **Reporting/automation:** generate an HTML Dashboard for every run and run the tests in GitHub Actions.

## 3. Scope
**In scope:** home/login page (including its JavaScript, CSS and images), products page, product details, cart and the three checkout pages; baseline, load, peak, stress and endurance runs; response time, latency, connect time, throughput, error percentage and 90th/95th percentiles; JTL results, HTML dashboards, CI and final reporting.

**Out of scope:** browser-side JavaScript execution and rendering time (JMeter does not run JavaScript; SauceDemo performs login, cart and checkout logic in the browser); product search (the application has no search feature, so product browsing is tested instead); server-side CPU, memory and database monitoring (no access to the third-party servers); security and penetration testing.

## 4. Test Coverage
User journey repeated by every virtual user, with 2–5 seconds of think time between steps:

| # | Transaction | HTTP request | Assertions |
|---|---|---|---|
| T01 | Open home / login page | GET `/` + embedded resources | HTTP 200; text "Swag Labs" |
| T02 | Login – land on products page | GET `/inventory.html` | HTTP 200 |
| T03 | Browse product list (stands in for search) | GET `/inventory.html` | HTTP 200 |
| T04 | View product details | GET `/inventory-item.html?id=0..5` (random) | HTTP 200 |
| T05 | Add to cart / view cart | GET `/cart.html` | HTTP 200 |
| T06 | Checkout | GET `/checkout-step-one.html`, `/checkout-step-two.html`, `/checkout-complete.html` | HTTP 200 |

A Duration Assertion marks any response slower than 2,000 ms as failed, so SLA breaches appear in the error rate.

## 5. Test Approach / Strategy
All tests live in one JMeter plan, `jmeter/SauceDemo_Performance_Test.jmx`, with five thread groups. Only the group selected with `-Jtest=` runs, so each test produces a separate JTL file and HTML Dashboard. Larger runs use JMeter non-GUI mode.

| Test | Thread group | Users | Ramp-up | Duration | Purpose |
|---|---|---|---|---|---|
| Baseline | 01 Baseline – Light load | 50 | 30 s | 3 min | Reference performance under light load |
| Load | 02 Load – Medium load | 150 | 60 s | 5 min | Behaviour under expected traffic |
| Peak load | 03 Load – Peak load | 300 | 90 s | 5 min | Behaviour under peak traffic |
| Stress | 04 Stress – Beyond capacity | 500 | 120 s | 5 min | Find the breaking point and observe recovery |
| Endurance | 05 Endurance – Soak | 100 | 60 s | 30 min | Detect slow degradation over time |

JMeter configuration: HTTP Request Defaults (host and protocol), browser-like HTTP Header Manager, HTTP Cookie Manager and HTTP Cache Manager (cleared each iteration to model new visitors), Transaction Controllers per step, Uniform Random Timer (2–5 s), Response Assertions, Duration Assertion (2,000 ms), and Summary Report, Aggregate Report and View Results Tree listeners (View Results Tree disabled for load runs). HTML Dashboard APDEX thresholds: satisfied ≤ 2,000 ms, tolerated ≤ 4,000 ms.

Analysis covers average, median, 90th/95th percentiles, min/max, throughput, error percentage and the dashboard's over-time graphs.

**Risks and mitigations:** shared public demo site — keep runs short and stop if the site becomes unstable; JMeter does not model browser-side logic — documented as a limitation; load-generator bottleneck — non-GUI mode, monitor the test machine's CPU, reduce users if it saturates; variable internet conditions — record the network used and compare runs from the same machine.

## 6. Resources & Roles
| Role | Responsibilities |
|---|---|
| Student / QA tester | Plan, configure JMeter, execute runs, analyse and report |
| Environment owner | Provide and approve the test environment |
| Application/development team | Clarify behaviour and investigate issues |
| Reviewer/supervisor | Review plan, evidence, limitations and report |

Communication: GitHub repository for artifacts; agreed team channel for progress and blockers.

## 7. Test Environment & Test Data
Windows laptop for local runs; GitHub-hosted Ubuntu runner for CI; Java 17; JMeter 5.6.3; public internet connection. Target: the public SauceDemo site. No credentials, cookies or tokens are committed; the application's published demo user (`standard_user`) applies only to browser use, since login happens client-side. Each run's JTL and dashboard is stored in `reports/<test>/`.

## 8. Tools
- Apache JMeter 5.6.3 (test design and execution)
- Java 17
- JMeter HTML Dashboard generator
- GitHub Actions (CI/CD); Jenkins is an alternative
- Git/GitHub, VS Code, Command Prompt, Chrome DevTools (to inspect requests)

## 9. Schedule & Estimation (Phases)
| Phase | Goal | Work |
|---|---|---|
| 1 | Plan and design | Review requirements, define scenarios, metrics and workloads, build the JMX |
| 2 | Execute | Smoke check, then baseline, load, peak, stress and endurance runs |
| 3 | Dashboards and CI | Generate dashboards; run GitHub Actions and save evidence |
| 4 | Analysis and submission | Compare results with targets; complete the final report |

## 10. Entry, Pause & Exit Criteria
**Entry:** plan reviewed; target reachable (smoke check passes); Java/JMeter installed; script validated with a short run in the JMeter GUI.

**Pause:** target unstable or unavailable; error rate climbs sharply; load generator overloaded.

**Resume:** cause understood; a short validation run passes.

**Exit:** each test has a JTL and HTML Dashboard, or a documented reason for not running; errors reviewed; results compared with targets; CI outcome recorded; final report complete.

## 11. Defect Management
Record run ID, timestamp, workload, transaction, expected/actual result, severity, priority and evidence (dashboard screenshot or JTL extract). Lifecycle: New → Logged → Assigned/Investigated → Retest → Closed/Reopened. Severity: Critical (system unavailable), High (SLA or error-rate breach on a critical transaction), Medium (noticeable degradation or intermittent errors), Low (minor variation or reporting issue).

## 12. Deliverables, Monitoring & Approvals
| When | Deliverable |
|---|---|
| Before | This test plan; reviewed JMX |
| During | JTL results per run; execution notes; issue log |
| After | HTML Dashboard per run (baseline, load, peak, stress, endurance); CI workflow and run evidence; final performance report |

Monitoring: response times, percentiles, throughput and errors from JMeter; test-machine CPU and network during runs. Server-side monitoring (e.g. Grafana and Prometheus) is recommended for an environment we control.

Approvals: Prepared by Student/QA Tester; Reviewed by Supervisor.

## 13. Glossary
- **JMeter:** tool that sends requests and measures responses.
- **Thread / virtual user:** one simulated user.
- **Thread group:** a set of virtual users with a size, ramp-up and duration.
- **Ramp-up:** time taken to start all users.
- **Response time:** elapsed time for a request.
- **Latency:** time until the first byte of the response.
- **Throughput:** requests processed per second.
- **Error percentage:** share of failed samples.
- **90th/95th percentile:** response time that 90%/95% of requests were faster than.
- **APDEX:** user-satisfaction score from 0 to 1 based on response-time thresholds.
- **Baseline / load / stress / endurance:** light reference load / expected load / beyond-capacity load / sustained load.
- **JTL:** JMeter results file.
- **HTML Dashboard:** report generated by JMeter from a JTL file.
- **Assertion:** check that a response is correct.
- **CI/CD:** automated pipeline that runs tests and publishes evidence.
