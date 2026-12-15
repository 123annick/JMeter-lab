# Performance Test Plan

*SauceDemo Web Application | Apache JMeter*

**Document purpose:** Define the scope, approach, resources, schedule, risks, entry/exit rules and deliverables for performance testing of SauceDemo.

| Document item | Detail | Meaning |
|---|---|---|
| Application under test (AUT) | SauceDemo — https://www.saucedemo.com/ | The public demo web application tested in this lab. |
| Testing tool | Apache JMeter 5.6.3; Java 17 | Tool used to send HTTP requests and measure server responses. |
| Test type | Performance testing: baseline, load, peak, stress and endurance | Assess response behavior and reliability under defined workloads. |
| Prepared by | Annick Ujeneza | Person preparing and executing the lab. |
| Document status | Version 2.0 — updated after execution on 15 December 2026 | Plan describes the tests; measured results are in the Final Performance Report. |

**Important execution note:** SauceDemo is a public demonstration website that we do not own. The lab brief names it as the application under test and sets the workloads, so the tests were run against it. This project holds no written permission from the site owner. The stress test reached the site's traffic limit (HTTP 429, Too Many Requests), and testing paused until the site answered normally. Any further load, stress or endurance run should use a local/staging copy or have the owner's permission first.

## 1. Introduction

*What is being tested and why this document exists. A test plan is the game plan for testing: what we test, how, who does it, when, and when we stop.*

This plan describes how the SauceDemo web shop is assessed using Apache JMeter. The purpose is to measure HTTP response behavior under controlled workloads and to see how performance changes as the number of virtual users and the test duration increase. The lab produces a JMeter test plan, raw result files, HTML dashboards and a final report.

| Item | Detail | Meaning |
|---|---|---|
| Purpose | Describe scope, approach, resources, schedule and exit rules for performance testing. | Why the testing is being performed. |
| Application under test (AUT) | SauceDemo — https://www.saucedemo.com/ | The website being assessed. |
| Source of requirements | Performance Testing lab brief: login, product search, product details, cart and checkout; baseline, load, stress and endurance testing. | Where the scenarios and targets come from. |
| Repository / evidence | Project folder containing the JMeter .jmx files, JTL results, HTML dashboards, CI workflow and report. | Where test assets and evidence are kept. |

**Current implementation status:** all six steps of the user journey are scripted and validated, and all five workloads have been run with saved results. An earlier one-user homepage check returned HTTP 200 OK in 523 ms (100 ms connect time, 200 ms latency, 2,723 bytes, zero errors). That was one observation only, not a performance conclusion.

## 2. Test Objectives

*The goals of testing — what we want to prove.*

| Objective | Detail | Meaning |
|---|---|---|
| Baseline | Measure response times and errors with 50 users. | Establish an initial reference point. |
| Load | Observe response times, throughput and errors as users increase to 150 and then 300. | How does the system behave under expected demand? |
| Stress | Increase to 500 users to find where performance degrades or errors increase. | What happens beyond normal expected demand? |
| Endurance | Observe whether response times and errors remain stable for 30 minutes with 100 users. | Does performance remain consistent over time? |
| Reliability | Use assertions and review error rates to identify failed requests. | Are requests completing successfully? |
| Reporting / automation | Generate an HTML dashboard for each run and run the baseline from GitHub Actions. | Can results be repeated and reviewed? |
| Business goal | Provide evidence about the responsiveness and stability of the shopping experience. | Can stakeholders make an informed quality decision? |

**Performance targets from the lab brief**

| Metric | Target | Meaning |
|---|---|---|
| Response time | 90th percentile under 2 seconds for every step (T01 to T06) | 90% of requests must finish within 2 seconds. |
| Throughput | 500 requests per second for all steps together | How much traffic the site can handle. |
| Error rate | No more than 1% for every step (T01 to T06) | Almost all requests must succeed. |
| Scalability | Response time stays stable from 50 to 300 users | More users should not make the site much slower. |

**Note on throughput:** each user waits about 3.5 seconds before each request, so 500 users can send at most about 143 requests per second. The target of 500 would need about 1,750 users, which is more than the workloads in the brief.

## 3. Scope

*The boundary of testing — what we WILL test (in scope) and what we will NOT test (out of scope).*

**In scope**

- Homepage availability and response behavior, including its JavaScript, CSS and images.
- User journey: login, product search (browsing the list), product details, cart and checkout.
- Baseline, load, peak, stress and endurance workload profiles.
- Response time, latency, connection time, throughput, error percentage and response-time percentiles.
- JMeter result collection, HTML dashboard generation, test documentation and final reporting.
- CI execution of the baseline using GitHub Actions.

**Out of scope**

- Security penetration testing, vulnerability scanning and destructive testing.
- Browser rendering and JavaScript execution; JMeter sends HTTP requests and does not render pages like a browser.
- The login check, cart and checkout logic, because SauceDemo runs them inside the browser and sends no request for them. Only the delivery of those pages is measured.
- A product search feature, because SauceDemo does not have one. Browsing the product list is tested instead.
- Server CPU, memory, disk and database monitoring, because we have no access to the servers.

**Reason:** the lab is focused on performance testing with JMeter. Valid request modeling and trustworthy evidence take priority over reporting scenarios that cannot be measured.

## 4. Test Coverage

*The parts of the application and performance behavior that are tested, based on the lab brief.*

| Suite / run | Area | What is covered |
|---|---|---|
| Baseline | Full user journey | 50 users for 3 minutes; record reference response times, throughput and errors. |
| Load | Full user journey | 150 users for 5 minutes; compare with the baseline. |
| Peak | Full user journey | 300 users for 5 minutes; check the targets at the highest expected traffic. |
| Stress | Full user journey | 500 users for 5 minutes; find where the site degrades or fails. |
| Endurance | Full user journey | 100 users for 30 minutes; observe response-time drift, errors and stability. |

**Steps in the user journey**

| Step | Action | HTTP request |
|---|---|---|
| T01 | Open home page | GET `/` and its JavaScript, CSS and images |
| T02 | Login (products page after login) | GET `/?/inventory.html` |
| T03 | Search product (browse list) | GET `/?/inventory.html` |
| T04 | View product details | GET `/?/inventory-item.html&id=0..5` (random product) |
| T05 | Add to cart (cart page) | GET `/?/cart.html` |
| T06 | Checkout | GET `/?/checkout-step-one.html`, `/?/checkout-step-two.html`, `/?/checkout-complete.html` |

**Why the addresses contain** `/?/`**:** SauceDemo is a single-page application. A direct request for `/inventory.html` returns HTTP 404, and the browser is then redirected to `/?/inventory.html`, which returns HTTP 200. The test uses that final address.

Coverage is tracked by execution evidence. A scenario is considered covered only when its JMeter samplers have been validated and its results are saved.

## 5. Test Approach / Strategy

*HOW we test — the levels, kinds of tests and methods used.*

| Area | Approach | Meaning |
|---|---|---|
| Test level | System-level HTTP performance testing with JMeter. | Measure requests sent to the application, rather than visual browser interactions. |
| Test types | Baseline, load, peak, stress and endurance. | The workload patterns used to assess behavior. |
| Techniques | Start with the baseline; increase users in controlled stages; compare results and inspect failed samples. | Build a reference and observe changes as workload changes. |
| Test design | The user journey is written once in a Test Fragment. Five thread groups reuse it through Module Controllers. | One change updates every test. |
| Assertions | Status code is 200; page contains "Swag Labs"; response takes less than 2 seconds. | Detect wrong, broken or slow responses. A slow response counts as an error. |
| Timers / pacing | Uniform Random Timer of 2 to 5 seconds before each request. | Avoid unrealistic back-to-back request bursts. |
| Listeners | Summary Report and Aggregate Report; View Results Tree is disabled and used only for debugging. | Show results inside JMeter. |
| Result analysis | Save .jtl results and generate one HTML dashboard per test run; compare average, median, 90th/95th percentile, min/max, throughput and error percentage. | Turn raw samples into interpretable evidence. |
| Automation | Command-line JMeter run in GitHub Actions for a 2-minute baseline; results uploaded as an artifact. | Repeat the check automatically. |

**Workload profiles**

| Thread group | Users | Ramp-up | Duration |
|---|---|---|---|
| 01 Baseline - Light load | 50 | 30 seconds | 3 minutes |
| 02 Load - Medium load | 150 | 60 seconds | 5 minutes |
| 03 Peak - Peak load | 300 | 90 seconds | 5 minutes |
| 04 Stress - Beyond capacity | 500 | 120 seconds | 5 minutes |
| 05 Endurance - Sustained load | 100 | 60 seconds | 30 minutes |

Only one thread group runs at a time. It is chosen with `-Jtest=`, so each test has its own results and dashboard.

**Risk analysis**

| Risk level | What could go wrong | Why it matters | How testing responds |
|---|---|---|---|
| High | High-volume traffic affects a public demo site. | The tester does not own the service. | Increase users in stages; stop when errors rise sharply; wait for recovery; use a local/staging copy for further load runs. |
| High | Incorrectly modeled requests produce false results. | The test may measure failed or incomplete journeys. | Inspect actual HTTP behavior and validate each sampler with 2 to 3 users before a full run. |
| Medium | The site limits traffic from one address (HTTP 429). | Refusals return quickly and make averages look better than they are. | Report refusals as errors and do not compare those averages with other runs. |
| Medium | Small sample size is treated as conclusive. | A single request cannot represent typical performance. | Run each test for at least 3 minutes and report the sample count. |
| Medium | JMeter GUI listeners consume resources during larger runs. | The generator can distort test results. | Use non-GUI mode for load runs; keep View Results Tree disabled. |

**Project risks and mitigations**

| Risk | Mitigation |
|---|---|
| Public target is slow or unavailable | Record the time; retry at low volume; do not increase load to force a response. |
| Request sequence is unclear | Do not guess addresses; inspect and validate requests before adding a step. |
| Test generator becomes a bottleneck | Use non-GUI execution and monitor the laptop's CPU and network. |
| Results are incomplete or overwritten | Use a separate JTL file and dashboard folder for each test. |
| Time is limited | Prioritize the baseline, then the other workloads, dashboards, CI and final report; disclose anything not executed. |

## 6. Resources & Roles

*WHO does what in the testing team.*

| Role | Responsibilities | Meaning |
|---|---|---|
| Test lead / student tester | Prepare and maintain this plan, configure JMeter, execute runs, analyze results and prepare the final report. | Plans, performs and reports the lab. |
| Environment owner | Approve the target and workload, and coordinate monitoring. For SauceDemo this is the site owner, who was not contacted as part of this project. | Authorizes the system under test. |
| Application / development team | Clarify expected application behavior and assist with defects or environment issues. | Supports investigation and fixes. |
| Reviewer / supervisor | Review scope, evidence, limitations and final report. | Checks the quality of the submission. |

**Communication**

| Channel | Used for | Meaning |
|---|---|---|
| Project repository / GitHub | Store JMX files, documentation, workflow and reports; record changes and execution evidence. | Shared source of truth. |
| Slack / agreed team channel | Share progress, blocking issues, test windows and CI outcomes. | Day-to-day coordination. |

## 7. Test Environment & Test Data

*WHERE testing happens — the computer, operating system, application and data used.*

| Item | Detail | Meaning |
|---|---|---|
| Hardware / OS | Windows 11 laptop (Intel Core i7-10510U, 32 GB RAM) for local runs; GitHub-hosted Linux runner for the CI baseline. | Computer and operating system. |
| Java and tool | Java 17; Apache JMeter 5.6.3. | Runtime and performance-testing tool. |
| Network / URL | Wi-Fi and public internet; https://www.saucedemo.com/. | Connection and target address. |
| Test data | Random product numbers 0 to 5. No passwords, cookies, session IDs or tokens are used or stored. | Input data used by requests. |
| Browser investigation | Chrome DevTools may be used to inspect application behavior; JMeter itself sends HTTP requests and does not automate Chrome. | Supporting analysis tool. |
| Result storage | Separate JTL file and HTML dashboard folder for each test in `reports/`. | Keeps each run's evidence distinct. |
| Environment reset | Cookies are cleared on every loop, so each loop is a new visitor. The journey stores no data on the server. | Prevents one test affecting another. |

## 8. Tools

*The software used to organise and carry out the testing.*

- **Performance testing:** Apache JMeter 5.6.3.
- **Runtime:** Java 17.
- **Reporting:** JMeter .jtl results and built-in HTML Dashboard generator.
- **CI/CD:** GitHub Actions workflow; Jenkins is an alternative if selected.
- **Source control:** Git and GitHub.
- **Supporting tools:** Visual Studio Code, Windows Command Prompt/PowerShell and Chrome Developer Tools.

## 9. Schedule & Estimation (Phases)

*WHEN each activity happens and how long it should take. The phases are sequenced so that later tests depend on validated earlier work.*

| Phase | Goal | Work in the phase | Evidence |
|---|---|---|---|
| Phase 1 | Plan and baseline | Review requirements; create the JMeter plan; validate requests with 2 to 3 users; run the baseline (3 minutes). | Test plan, .jmx, baseline JTL. |
| Phase 2 | Workload scenarios | Run load, peak and stress (5 minutes each) and endurance (30 minutes). | Separate JTL files. |
| Phase 3 | Dashboards and CI | Generate an HTML dashboard for each run; configure and run the GitHub Actions baseline workflow. | HTML reports and CI run/artifact. |
| Phase 4 | Analysis and submission | Compare results with targets; document limitations, findings and recommendations; complete the final report. | Final report and complete project folder. |

**Estimation method:** phases are sequential. The five tests take about 48 minutes of running time, plus pauses between runs and any wait for the site to recover.

## 10. Entry, Pause & Exit Criteria

*The rules for when testing can START, when it should PAUSE and RESUME, and when it is FINISHED.*

**Entry criteria — testing can start when:**

- This test plan and the lab requirements have been reviewed.
- The target URL is reachable and the test environment is identified.
- Java 17 and Apache JMeter 5.6.3 are installed and working.
- A short validation run with 2 to 3 users has no errors.
- For any further load, stress or endurance run: the target is a local/staging copy, or the owner has given permission.

**Pause testing when:** the target becomes unstable or unavailable; more than 20% of requests fail; or the load generator is overloaded.

**Resume testing when:** the cause is understood, the site answers normally again, and the next workload is well below the level that failed.

**Exit criteria — testing is complete when:**

- Each planned run is either executed with saved evidence or explicitly marked not executed with a reason.
- Each executed run has its JTL result file and corresponding HTML dashboard.
- Errors and assertion failures are reviewed and explained.
- Results are compared with the performance targets.
- The CI workflow has been run and its outcome recorded, or its limitation is documented.
- The final performance report and all five grading deliverables are assembled.

## 11. Defect Management

*How performance issues and unexpected results are recorded, followed up and closed. A performance defect is behavior that does not meet an agreed response, reliability or throughput expectation.*

**Issue life cycle**

- **New:** An unexpected response, assertion failure or performance threshold breach is observed; rerun once at low volume to rule out a transient environment issue.
- **Logged:** Record run ID, timestamp, environment, workload, affected sampler, expected and actual result, severity, priority and supporting JTL/dashboard evidence.
- **Assigned / Investigated:** The issue is reviewed to identify whether it is application, network, test-data or load-generator related.
- **Retest:** Repeat the affected scenario under the same conditions after a change.
- **Closed / Reopened:** Close when evidence confirms the issue is resolved; reopen if it persists.

| Severity — how BAD the problem is | Meaning |
|---|---|
| Critical | Application unavailable or a critical user journey cannot complete. |
| High | Major response-time or error-rate breach affecting login, cart or checkout. |
| Medium | Noticeable degradation or intermittent errors with a workaround. |
| Low | Minor variation, reporting issue or non-blocking observation. |

| Priority — how SOON it should be addressed | Meaning |
|---|---|
| Highest | Stop the test or address immediately if safety, authorization or environment stability is at risk. |
| High | Investigate before accepting the performance result. |
| Medium | Address in the next test iteration. |
| Low | Record for later improvement. |

## 12. Deliverables, Monitoring & Approvals

*The documents produced, how progress is checked, and who signs the plan off.*

| When | Deliverable |
|---|---|
| Before testing | Performance Test Plan (this document); reviewed JMeter test plan. |
| During testing | JMeter .jmx files; .jtl result files for baseline, load, peak, stress and endurance. |
| After testing | Separate HTML Dashboard for each executed run; GitHub Actions workflow and run evidence; Final Performance Report; README. |

**Monitoring & control** — Track each run against its profile, target, start/end time and evidence. Review response times, percentiles, throughput and errors, and monitor the laptop's CPU and network. GitHub Actions runs only a 2-minute, 50-user baseline by default and uploads its JTL and dashboard as an artifact.

**Approvals**

| Role | Signature | Date |
|---|---|---|
| Prepared by: Student / QA Tester | | |
| Reviewed by: Test Lead / Supervisor | | |
| Authorized by: Environment Owner (for further load/stress/endurance runs) | | |

## 13. Glossary

*Short meanings of the performance-testing words used in this plan.*

| Term | Meaning |
|---|---|
| Apache JMeter | A tool that sends requests to an application and measures their responses. |
| Baseline test | A low-load test used as an initial performance reference. |
| Concurrent / virtual users | Simulated users making requests during the same period. |
| Thread group | A set of virtual users with a size, ramp-up and duration. |
| Ramp-up period | Time JMeter takes to start the configured virtual users. |
| Test Fragment / Module Controller | Steps written once, and the element that reuses them. |
| Response time / Load time | Elapsed time measured for a request to complete. |
| Latency | Time from sending a request until the first response data is received. |
| Connect time | Time spent establishing the network connection. |
| Throughput | Number of requests processed per unit of time. |
| Error percentage | Percentage of samples that failed. |
| Percentile (90th / 95th) | A response-time threshold at or below which 90% or 95% of samples completed. |
| Load testing | Testing expected or planned user demand. |
| Stress testing | Increasing workload beyond normal levels to observe degradation or failure behavior. |
| Endurance testing | Running a workload for an extended period to observe stability. |
| HTTP 429 | "Too Many Requests": the site refuses traffic because a limit was reached. |
| JTL file | JMeter results file containing sample measurements. |
| HTML Dashboard | JMeter's generated report summarizing test results and charts. |
| Assertion | A check that compares the actual response with an expected condition. |
| CI/CD | Automated workflow that runs checks when code or project changes are pushed. |
| Load generator | The machine running JMeter and generating the requests. |
| Authorized environment | A target system for which the owner has explicitly approved the test and workload. |
