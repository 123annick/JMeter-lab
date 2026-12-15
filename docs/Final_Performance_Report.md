# Final Performance Test Report — SauceDemo

**Prepared by:** Annick Ujeneza · **Test date:** 15 December 2026 · **Tool:** Apache JMeter 5.6.3

## 1. Summary

SauceDemo (https://www.saucedemo.com/) was tested with five workloads, using a six-step user journey from the home page to checkout.

- **Up to 300 users, the site met the response-time and error goals.** 90% of requests finished within 0.4 seconds (goal: under 2 seconds) and at most 0.02% failed (goal: 1% or less).
- **The breaking point was at about 500 users.** When traffic reached about 130 requests per second, the site began refusing requests with HTTP 429 (Too Many Requests). 74.74% of the stress-test requests failed.
- **The site was stable for 30 minutes** with 100 users. Response times did not rise.
- **The throughput goal of 500 requests per second was not reached.** The site limited our traffic at about 130 requests per second.

## 2. Environment

| Item | Value |
|---|---|
| Application | https://www.saucedemo.com/ (public demo site, served by GitHub Pages through a CDN) |
| Test computer | Intel Core i7-10510U (4 cores, 8 threads), 32 GB RAM, Windows 11 Pro |
| Network | Wi-Fi, one internet connection |
| JMeter / Java | 5.6.3 / 17 |
| Think time | 2–5 seconds before each request |

## 3. Results by test

| Test | Users | Duration | Requests | Average | 90th pct | 95th pct | Throughput | Errors | APDEX |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline | 50 | 3 min | 2,232 | 160 ms | 400 ms | 591 ms | 12.6/s | 0.00% | 1.00 |
| Load | 150 | 5 min | 11,051 | 157 ms | 399 ms | 595 ms | 37.2/s | 0.01% | 1.00 |
| Peak | 300 | 5 min | 20,841 | 160 ms | 397 ms | 586 ms | 69.7/s | 0.02% | 1.00 |
| Stress | 500 | 5 min | 31,653 | 267 ms* | 325 ms* | 331 ms* | 106.1/s | **74.74%** | 0.26 |
| Endurance | 100 | 30 min | 48,403 | 155 ms | 398 ms | 593 ms | 26.9/s | 0.02% | 1.00 |

Source: the Total row of each dashboard, `reports/<test>/dashboard/index.html`. Throughput is the average for the whole run, including the ramp-up. The home page counts as one request, although it also downloads three more files (JavaScript, CSS and an icon).

\* Not comparable with the other tests: about three quarters of these responses were short "429" refusals, not real pages.

## 4. Results by step

90th percentile response time:

| Step | Baseline (50) | Load (150) | Peak (300) | Endurance (100) |
|---|---:|---:|---:|---:|
| T01 Open home page | 822 ms | 820 ms | 827 ms | 694 ms |
| T02 Login | 124 ms | 108 ms | 108 ms | 108 ms |
| T03 Search product (browse list) | 106 ms | 106 ms | 105 ms | 107 ms |
| T04 View product details | 105 ms | 104 ms | 103 ms | 106 ms |
| T05 Add to cart | 105 ms | 105 ms | 103 ms | 106 ms |
| T06 Checkout (3 pages together) | 323 ms | 315 ms | 311 ms | 317 ms |

The home page is the slowest step in every test. The other pages take about 0.1 seconds each.

## 5. Comparison with the goals

| Goal | Target | Result | Met? |
|---|---|---|---|
| Response time | Under 2 seconds | 90th percentile below 0.9 seconds for every step, up to 300 users | Yes |
| Error rate at peak load (300 users) | 1% or less | 0.02% | Yes |
| Error rate beyond capacity (500 users) | 1% or less | 74.74% | No |
| Throughput | 500 requests/s | 69.7/s at 300 users; refused at about 130/s | No |
| Scalability | Stable as users increase | From 50 to 300 users, throughput grew 5.5 times and the average stayed at about 160 ms | Yes, up to 300 users |
| Stability | No slowdown over 30 minutes | Average about 150 ms from minute 5 to the end | Yes |

**About the throughput goal:** with 2–5 seconds of think time, 500 users can send at most about 143 requests per second, so this test could not have reached 500. It did show that the site refuses traffic from one address well before that level.

## 6. Bottlenecks and root causes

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

It takes about 0.8 seconds, compared with 0.1 seconds for the others.

**Root cause:** it downloads about 190 KB, of which about 175 KB is one JavaScript file. The other pages are about 1.4 KB each.

### Minor finding: a few slow home pages

The load, peak and endurance tests had 16 failures in total. All were home pages that loaded correctly but took more than 2 seconds (the slowest took 4.6 seconds). In the endurance test, all 10 happened in the first 5 minutes. The cause was not identified; a short network delay is possible.

## 7. Limitations

- **Browser work is not measured.** SauceDemo handles login, cart and checkout inside the browser, so these steps measure page delivery only. SauceDemo has no database queries that this test could reach.
- **There is no product search** in SauceDemo. Browsing the product list was tested instead.
- **The site's own CPU, memory and disk could not be monitored**, because we do not control it. Root causes are based on the responses and on measurements of the test computer.
- **Each test ran once, from one computer.** Results may differ at another time or place.

## 8. Recommendations

1. Make the home page's JavaScript file smaller or split it (it is already compressed), because it causes most of the home page's loading time.
2. To test above 130 requests per second, use a private copy of the application, or get the site owner's permission and use several computers.
3. Monitor that private copy with Grafana and Prometheus to see CPU, memory and disk use.
4. Keep the GitHub Actions baseline test, so a slower version is noticed early.

## 9. Conclusion

SauceDemo is fast and stable for up to 300 users at the same time, and for 30 minutes of steady use by 100 users. Its practical limit in this test was about 130 requests per second from one connection, where the site refused further traffic instead of slowing down. The response-time goal was met, the error goal was met up to 300 users, and the goal of 500 requests per second was not met.
