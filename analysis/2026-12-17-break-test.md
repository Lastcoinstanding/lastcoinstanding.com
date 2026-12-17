# The floor test, R² and what a break shows (2026-12-17)

**Limits first.** Daily data are Blockchain.com market prices (an average across exchanges) from 2010-08-18, with Coinbase UTC closes for the last ~300 days, so they differ from the Floor page's sampled series. The flat-price figures are arithmetic, not forecasts. "Reshuffled returns" keep bitcoin's own average growth. Constants: `shared/power-law-data.js`, a = 1.6e-17, b = 5.77, floor 0.42x. R² is from an ordinary least-squares fit of log price on log days since genesis, one point per day.

- **10% under the floor:** no daily price from 2011-01-01 to 2026-11-18. Deepest before that 7.0% (autumn 2015; 5.1% on the sampled series). From 2026-11-19, 28 closes in a row through 2026-12-16; deepest 38.6% (2026-12-05, $43,021).
- **30 days:** a judgment. Any length from one day up gives the same 2011 to October 2026 history.
- **2010:** `PL_DATA` has three samples more than 10% under, spanning 24 days (days 616 to 640; -28.4%, -35.9%, -42.6%), between samples at -6.4% and -5.4% (48 days apart). Daily data: longest run 22 days, broken by isolated prints. Neither shows more than 30 days.
- **R², whole record:** 0.960 to 2026-11-04 and 0.960 to 2026-12-16. From 2016: 0.88. From 2018: 0.78.
- **Years at a flat price until a refit's R² is under 0.85:** $45K 14.0 (price then 0.010x trend); $20K 6.8; $10K 3.7; $5K 2.2.
- **Refit trend against the reference line:** 0.86x today. At a flat $45K it leaves the 0.68x edge in about 1.2 years.
- **Reshuffled returns:** 2,000 series built from 30-day blocks of the daily returns. R² above 0.85 in 58%, above 0.95 in 7%.

Used on `/the-bitcoin-floor` (the test box and "What a broken floor says about the Power Law").
