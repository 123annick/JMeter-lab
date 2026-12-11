# Final Performance Test Report — SauceDemo

> Fill every `___` with numbers from the HTML Dashboards (`reports/<test>/dashboard/index.html`, Statistics table, **Total** row).
> Only report runs you actually executed; if a run was shortened, write the users/duration you used.

## 1. Executive summary
SauceDemo (https://www.saucedemo.com/) was tested with Apache JMeter 5.6.3 under baseline (50 users), load (150), peak (300),
stress (500) and endurance (100 users, 30 minutes) workloads, using a six-step user journey from the home page to checkout.
Overall result: ___ (for example: response time stayed under 2 s up to ___ users; errors first appeared at ___ users).

## 2. Environment
| Item | Value |
|---|---|
| Application | https://www.saucedemo.com/ (public demo site) |
| JMeter / Java | 5.6.3 / 17 |
| Test machine | ___ (CPU, RAM, Windows version) |
| Network | ___ (e.g. home Wi-Fi, ___ Mbps) |
| Test dates | ___ |
| CI | GitHub Actions, ubuntu-latest runner |

## 3. Test coverage
| Scenario | Executed? | Notes |
|---|---|---|
| T01 Home / login page | ___ | Includes JS, CSS and images |
| T02 Login – products page | ___ | Login logic runs in the browser; page delivery measured |
| T03 Browse products (search substitute) | ___ | Application has no search feature |
| T04 Product details | ___ | |
| T05 Cart | ___ | |
| T06 Checkout (3 pages) | ___ | |

## 4. Results by run
| Run | Users | Duration | Samples | Avg (ms) | 90th pct (ms) | 95th pct (ms) | Throughput (req/s) | Error % | APDEX |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline | 50 | 3 min | | | | | | | |
| Load | 150 | 5 min | | | | | | | |
| Peak load | 300 | 5 min | | | | | | | |
| Stress | 500 | 5 min | | | | | | | |
| Endurance | 100 | 30 min | | | | | | | |

Smoke check (1 user, 1 request, before the main runs): HTTP 200, 523 ms load time, 200 ms latency, 100 ms connect time, 0 errors.

## 5. Slowest transactions (peak load)
| Transaction | Avg (ms) | 90th pct (ms) | Error % |
|---|---:|---:|---:|
| T01 Open home page | | | |
| T06 Checkout | | | |
| ___ | | | |

## 6. Comparison with acceptance criteria
| Criterion | Target | Actual | Pass / Fail |
|---|---|---|---|
| Response time (90th pct, critical transactions) | < 2,000 ms | ___ | ___ |
| Throughput | 500 req/s | ___ | ___ |
| Error rate at maximum load | ≤ 1% | ___ | ___ |
| Scalability (50 → 300 users) | Response time grows slowly | ___ | ___ |

## 7. Findings and bottlenecks
- Response time stayed under 2 s up to ___ users; at ___ users the 90th percentile reached ___ ms.
- Throughput levelled off at about ___ req/s while users kept increasing, marking the capacity limit observed from this test machine.
- Errors first appeared at ___ users and were mainly ___ (e.g. timeouts, 429 Too Many Requests, SLA assertion failures).
- During the 30-minute endurance run, response time stayed flat / rose from ___ ms to ___ ms.

## 8. Root cause analysis
Server CPU, memory and database could not be monitored on this third-party site, so causes are inferred from response patterns:
___ (e.g. "the home page is slowest because it downloads the JavaScript bundle, CSS and images"; "error spikes at 500 users
coincided with 100% CPU on the test laptop, so the load generator, not the site, was the limit").

## 9. Limitations
- JMeter does not execute JavaScript; browser-side login, cart and checkout logic were not measured.
- The application has no product search; product browsing was tested instead.
- All load was generated from one machine and one internet connection.
- The public demo site is shared, so results can vary between runs.

## 10. Recommendations
- Run stress tests from several machines or a cloud load service to remove the single-generator limit.
- Add server monitoring (Grafana + Prometheus) on an environment we control to confirm root causes.
- Pair JMeter with a browser-based tool (e.g. Lighthouse) to measure front-end performance.
- Keep the GitHub Actions baseline running on every change to catch regressions early.

## 11. Conclusion
___ (2–3 sentences: did SauceDemo meet the response-time, throughput and error-rate goals, and up to how many users?)
