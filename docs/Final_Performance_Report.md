# Final Performance Test Report — SauceDemo

**Prepared by:** Annick Ujeneza · **Test dates:** 15 and 21 December 2026 · **Tool:** Apache JMeter 5.6.3

## 1. Summary

SauceDemo (https://www.saucedemo.com/) was tested with five workloads, using a six-step user journey from the home page to checkout.

- **Up to 300 users, the site met the response-time and error goals.** For every step, 90% of requests finished within 0.9 seconds (goal: under 2 seconds), and at most 0.01% failed (goal: 1% or less).
- **The breaking point was at about 500 users.** When traffic reached about 130 requests per second, the site began refusing requests with HTTP 429 (Too Many Requests). 74.74% of the stress-test requests failed.
- **The site was stable for 30 minutes** with 100 users. Response times did not rise.
- **The throughput goal of 500 requests per second was not reached.** The site limited our traffic at about 130 requests per second.
- **The results are repeatable.** Baseline, load and peak were run twice, six days apart. The second runs used the test plan rebuilt by hand in JMeter, and their results match the first runs within a few milliseconds.

## 2. Environment

| Item | Value |
|---|---|
| Application | https://www.saucedemo.com/ (public demo site, served by GitHub Pages through a CDN) |
| Test computer | Intel Core i7-10510U (4 cores, 8 threads), 32 GB RAM, Windows 11 Pro |
| Network | Wi-Fi, one internet connection |
| JMeter / Java | 5.6.3 / 17 |
| Think time | 2–5 seconds before each request |
| Test plan | `jmeter/SauceDemo_Performance_Test.jmx`, built by hand in the JMeter window |

## 3. How the tests were run

| Test | Users | Run on | Test plan used |
|---|---:|---|---|
| Baseline | 50 | 21 December 2026 | Rebuilt by hand (current file) |
| Load | 150 | 21 December 2026 | Rebuilt by hand (current file) |
| Peak | 300 | 21 December 2026 | Rebuilt by hand (current file) |
| Stress | 500 | 15 December 2026 | First version of the plan, same design |
| Endurance | 100 | 15 December 2026 | First version of the plan, same design |

The first version of the test plan was created on 15 December. On 21 December I rebuilt it myself in the JMeter window, checked it with 2 users in View Results Tree, and compared it setting by setting with the first version. The journey, checks, think time and workloads are the same; the only difference is that the text check uses "Contains" instead of "Substring", which gives the same result for the text "Swag Labs".

**Why stress and endurance were not repeated:**

- **Stress:** its purpose is to push past the site's limit, and on 15 December it triggered the site's rate limit (HTTP 429). I did not repeat it, to avoid overloading a public site whose owner has not given permission.
- **Endurance:** there was not enough time left to run it again (it takes 31 minutes). Its 15 December result used the same design.

## 4. Results by test

| Test | Users | Duration | Requests | Average | 90th pct | 95th pct | Throughput | Errors | APDEX |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline | 50 | 3 min | 2,239 | 166 ms | 424 ms | 627 ms | 12.6/s | 0.00% | 1.00 |
| Load | 150 | 5 min | 10,969 | 165 ms | 422 ms | 616 ms | 36.8/s | 0.00% | 1.00 |
| Peak | 300 | 5 min | 20,799 | 164 ms | 421 ms | 530 ms | 69.9/s | 0.01% | 1.00 |
| Stress | 500 | 5 min | 31,653 | 267 ms* | 325 ms* | 331 ms* | 106.1/s | **74.74%** | 0.26 |
| Endurance | 100 | 30 min | 48,403 | 155 ms | 398 ms | 593 ms | 26.9/s | 0.02% | 1.00 |

Source: the Total row of each dashboard, `reports/<test>/dashboard/index.html`. Throughput is the average for the whole run, including the ramp-up. The home page counts as one request, although it also downloads three more files (JavaScript, CSS and an icon).

\* Not comparable with the other tests: about three quarters of these responses were short "429" refusals, not real pages.

### Repeatability: first and second runs

| Test | Average (15 Dec → 21 Dec) | 95th pct (15 Dec → 21 Dec) | Errors (15 Dec → 21 Dec) |
|---|---|---|---|
| Baseline (50) | 160 → 166 ms | 591 → 627 ms | 0.00% → 0.00% |
| Load (150) | 157 → 165 ms | 595 → 616 ms | 0.01% → 0.00% |
| Peak (300) | 160 → 164 ms | 586 → 530 ms | 0.02% → 0.01% |

The two sets of runs differ by less than 10 ms on average, so the results do not depend on one lucky run.

## 5. Results by step

90th percentile response time:

| Step | Baseline (50) | Load (150) | Peak (300) | Endurance (100) |
|---|---:|---:|---:|---:|
| T01 Open home page | 865 ms | 847 ms | 844 ms | 694 ms |
| T02 Login | 111 ms | 123 ms | 118 ms | 108 ms |
| T03 Search product (browse list) | 112 ms | 117 ms | 117 ms | 107 ms |
| T04 View product details | 108 ms | 113 ms | 113 ms | 106 ms |
| T05 Add to cart | 108 ms | 111 ms | 111 ms | 106 ms |
| T06 Checkout (3 pages together) | 323 ms | 337 ms | 332 ms | 317 ms |

The home page is the slowest step in every test. The other pages take about 0.1 seconds each.

## 6. Comparison with the goals

| Goal | Target | Result | Met? |
|---|---|---|---|
| Response time | Under 2 seconds | 90th percentile below 0.9 seconds for every step, up to 300 users | Yes |
| Error rate at peak load (300 users) | 1% or less | 0.01% | Yes |
| Error rate beyond capacity (500 users) | 1% or less | 74.74% | No |
| Throughput | 500 requests/s | 69.9/s at 300 users; refused at about 130/s | No |
| Scalability | Stable as users increase | From 50 to 300 users, throughput grew 5.5 times and the average stayed at about 165 ms | Yes, up to 300 users |
| Stability | No slowdown over 30 minutes | Average about 150 ms from minute 5 to the end | Yes |

**About the throughput goal:** with 2–5 seconds of think time, 500 users can send at most about 143 requests per second, so this test could not have reached 500. It did show that the site refuses traffic from one address well before that level.

## 7. Bottlenecks and root causes

### Bottleneck 1: the site limits the number of requests (main finding)

| Evidence from the stress test | Value |
|---|---|
| First HTTP 429 | 118 seconds after the first request, as the test reached 500 users |
| Request rate just before | About 131 per second |
| Response times before the limit | Average 181 ms, 90th percentile 422 ms |
| After the limit | 100% of requests refused until the test ended |
| Recovery | The site answered normally again about 5 minutes after the test |

**Root cause:** the site's CDN rate-limited our connection. The responses were HTTP 429 and named the CDN software (Varnish) as the server. The site was not slowing down before this happened, so there is no sign of an overloaded server.

**The test computer was not the cause.** During the stress test its CPU averaged 42% and peaked at 71%, and its download rate peaked at about 30 Mbps.

All requests came from one internet address. The limit may apply per address, so real users in many places might not reach it. This test cannot confirm that.

### Bottleneck 2: the home page is the heaviest page

It takes about 0.85 seconds at the 90th percentile, compared with about 0.1 seconds for the other pages.

**Root cause:** it downloads about 190 KB, of which about 175 KB is one JavaScript file. The other pages are about 1.4 KB each.

### Minor finding: a few slow home pages

In the 21 December runs, the only failures were 3 home pages in the peak test. They loaded correctly but took 2.1 to 2.9 seconds, just over the 2-second check. The 15 December endurance test had 10 similar failures, all in its first 5 minutes. The cause was not identified; a short network delay is possible.

## 8. Limitations

- **Browser work is not measured.** SauceDemo handles login, cart and checkout inside the browser, so these steps measure page delivery only. SauceDemo has no database queries that this test could reach.
- **There is no product search** in SauceDemo. Browsing the product list was tested instead.
- **The site's own CPU, memory and disk could not be monitored**, because we do not control it. Root causes are based on the responses and on measurements of the test computer.
- **All tests ran from one computer and one connection.** Baseline, load and peak were run twice with matching results; stress and endurance were run once.

## 9. Recommendations

1. Make the home page's JavaScript file smaller or split it (it is already compressed), because it causes most of the home page's loading time.
2. To test above 130 requests per second, use a private copy of the application, or get the site owner's permission and use several computers.
3. Monitor that private copy with Grafana and Prometheus to see CPU, memory and disk use.
4. Keep the GitHub Actions baseline test, so a slower version is noticed early.

## 10. Conclusion

SauceDemo is fast and stable for up to 300 users at the same time, and for 30 minutes of steady use by 100 users. Its practical limit in this test was about 130 requests per second from one connection, where the site refused further traffic instead of slowing down. The response-time goal was met, the error goal was met up to 300 users, and the goal of 500 requests per second was not met. Repeating baseline, load and peak with the hand-built test plan gave the same results.
