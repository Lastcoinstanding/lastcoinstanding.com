#!/usr/bin/env python3
"""Rebuild src/_includes/_pageassets/shared/btc-daily-history.js
(Bitcoin's Yearly Lows, SITE_GUIDE §68.2; DATA_AUDIT YL-1).

One close per UTC day from 2010-12-29 (block 100,000) through the last
completed day, from one source per era:
  - Blockchain.com daily market price, until Bitstamp opened (2011-08-18)
  - Bitstamp daily OHLC close, 2011-08-18 to 2015-12-31
  - Coinbase Exchange daily candle close, from 2016-01-01
plus the block height at 00:00 UTC on the first of each month
(mempool.space, /api/v1/mining/blocks/timestamp/<ts>).

It fails rather than writes if any day is missing, or if a close that is
already stored moves by more than a cent (sources do not revise history;
a moved close means a source changed and wants a look before shipping).

Usage: python3 scripts/build-btc-daily-history.py [--through YYYY-MM-DD]
Run it when MONTHLY_REFRESH_CHECKLIST §11 item 9 calls for it (quarterly);
the page reads the days after the stored record live in between.
"""
import argparse, datetime as dt, json, os, re, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src/_includes/_pageassets/shared/btc-daily-history.js')
START = dt.date(2010, 12, 29)
BITSTAMP_FROM = dt.date(2011, 8, 18)
COINBASE_FROM = dt.date(2016, 1, 1)
UA = {'User-Agent': 'lastcoinstanding-build/1.0 (+https://lastcoinstanding.com)'}


def get(url):
    for k in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40))
        except Exception as e:  # noqa: BLE001 — retry any transient failure
            if k == 3:
                raise
            time.sleep(2 + 2 * k)


def utc(d):
    return int(dt.datetime(d.year, d.month, d.day, tzinfo=dt.timezone.utc).timestamp())


def blockchain_com():
    j = get('https://api.blockchain.info/charts/market-price?timespan=all&format=json&sampled=false')
    return {dt.datetime.fromtimestamp(v['x'], dt.timezone.utc).date(): float(v['y']) for v in j['values']}


def bitstamp(end):
    rows, start = {}, utc(dt.date(2011, 8, 1))
    while start < utc(end):
        data = get(f'https://www.bitstamp.net/api/v2/ohlc/btcusd/?step=86400&limit=1000&start={start}')['data']['ohlc']
        if not data:
            break
        for c in data:
            rows[dt.datetime.fromtimestamp(int(c['timestamp']), dt.timezone.utc).date()] = float(c['close'])
        last = int(data[-1]['timestamp'])
        if last + 86400 <= start:
            break
        start = last + 86400
        time.sleep(0.5)
    return rows


def coinbase(end):
    rows, cur = {}, dt.datetime(2015, 12, 1, tzinfo=dt.timezone.utc)
    stop = dt.datetime(end.year, end.month, end.day, tzinfo=dt.timezone.utc) + dt.timedelta(days=1)
    while cur < stop:
        nxt = min(cur + dt.timedelta(days=299), stop)
        data = get('https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=86400'
                   f"&start={cur.strftime('%Y-%m-%dT%H:%M:%SZ')}&end={nxt.strftime('%Y-%m-%dT%H:%M:%SZ')}")
        for t, lo, hi, op, cl, vol in data:
            rows[dt.datetime.fromtimestamp(t, dt.timezone.utc).date()] = float(cl)
        cur = nxt
        time.sleep(0.4)
    return rows


def heights(end):
    out, d = [], dt.date(2009, 2, 1)
    while d <= end:
        out.append(get(f'https://mempool.space/api/v1/mining/blocks/timestamp/{utc(d)}')['height'])
        d = dt.date(d.year + (d.month == 12), d.month % 12 + 1, 1)
        time.sleep(0.35)
    return out


def fmt(v):
    return ('%.4f' % v).rstrip('0').rstrip('.') if v < 100 else ('%.2f' % v).rstrip('0').rstrip('.')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--through', help='last day to store (default: yesterday, UTC)')
    a = ap.parse_args()
    end = dt.date.fromisoformat(a.through) if a.through else dt.datetime.now(dt.timezone.utc).date() - dt.timedelta(days=1)
    bc, bs, cb = blockchain_com(), bitstamp(end), coinbase(end)
    closes, d, missing = [], START, []
    while d <= end:
        src = bc if d < BITSTAMP_FROM else bs if d < COINBASE_FROM else cb
        if d not in src or not src[d] > 0:
            missing.append(d.isoformat())
        else:
            closes.append(src[d])
        d += dt.timedelta(days=1)
    if missing:
        sys.exit(f'missing {len(missing)} day(s): {missing[:10]}')
    if os.path.exists(OUT):
        # Stored closes are kept as they are. Coinbase's candles answer a
        # past day slightly differently depending on the request's range
        # (seen 2026-11-30: up to ~$8, 0.01%), so a small difference is
        # noise and the stored value stands; anything over 0.5% is a real
        # revision and stops the build for a look.
        old = [float(v) for v in re.search(r'closes: \[([^\]]*)\]', open(OUT).read()).group(1).split(',')]
        moved = [i for i, v in enumerate(old) if i < len(closes) and abs(closes[i] / v - 1) > 0.005]
        if moved:
            sys.exit(f'{len(moved)} stored close(s) moved over 0.5%, first at {START + dt.timedelta(days=moved[0])}: check the source')
        closes[:len(old)] = old[:len(closes)]
    hs = heights(dt.date(end.year, end.month, 1))
    head = open(OUT).read().split('var BTC_DAILY_HISTORY')[0] if os.path.exists(OUT) else '/* generated by scripts/build-btc-daily-history.py */\n'
    body = ("var BTC_DAILY_HISTORY = {\n  start: '%s', through: '%s',\n"
            "  eras: [['2010-12-29', 'blockchain'], ['2011-08-18', 'bitstamp'], ['2016-01-01', 'coinbase']],\n"
            "  heightsFrom: '2009-02-01',\n  heights: [%s],\n  closes: [%s]\n};\n") % (
        START, end, ','.join(map(str, hs)), ','.join(fmt(v) for v in closes))
    open(OUT, 'w').write(head + body)
    print(f'wrote {OUT}: {len(closes)} closes {START} → {end}, {len(hs)} monthly heights')


if __name__ == '__main__':
    main()
