// PL_DATA + constants + plPrice() now live in shared/power-law-data.js (loaded before this file via njk page_scripts)
// ═══════ CHART ═══════
(function(){
  var ctx = document.getElementById('powerLawChart');
  if(!ctx) return;

  // Prepare datasets
  var actualPrices = PL_DATA.map(function(d){ return {x: d[0], y: d[1]}; });
  
  // Generate trend/floor/ceiling lines
  var minD = PL_DATA[0][0], maxD = PL_DATA[PL_DATA.length-1][0];
  // Extend trend lines slightly into future (2 more years)
  var futureD = maxD + 730;
  var trendLine = [], floorLine = [], ceilLine = [];
  for(var d = minD; d <= futureD; d += 30){
    var tv = plPrice(d);
    trendLine.push({x: d, y: tv});
    floorLine.push({x: d, y: tv * PL_FLOOR});
    ceilLine.push({x: d, y: tv * PL_CEIL});
  }

  lcsWhenNear(ctx, function(){ new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [
        {
          label: 'BTC Price',
          data: actualPrices,
          pointRadius: 1.5,
          pointBackgroundColor: 'rgba(247,147,26,0.6)',
          pointBorderWidth: 0,
          order: 2
        },
        {
          label: 'Trend (Fair Value)',
          data: trendLine,
          type: 'line',
          borderColor: '#e09422',
          borderWidth: 2,
          pointRadius: 0,
          borderDash: [],
          fill: false,
          order: 3
        },
        {
          label: 'Floor (0.42x)',
          data: floorLine,
          type: 'line',
          borderColor: 'rgba(76,175,80,0.6)',
          borderWidth: 1.5,
          pointRadius: 0,
          borderDash: [6,3],
          fill: false,
          order: 4
        },
        {
          label: 'Upper band (3×)',
          data: ceilLine,
          type: 'line',
          borderColor: 'rgba(192,57,43,0.5)',
          borderWidth: 1.5,
          pointRadius: 0,
          borderDash: [6,3],
          fill: false,
          order: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: 'logarithmic',
          title: {display: true, text: 'Year (log scale — days since Genesis Block, Jan 3 2009)', color: '#877e6f', font: {size: 11}},
          grid: {color: 'rgba(255,255,255,0.04)'},
          ticks: {
            color: '#877e6f',
            font: {size: 10},
            callback: function(v){
              var yr = 2009 + v/365.25;
              var rounded = Math.round(yr);
              if(Math.abs(yr - rounded) < 0.3 && rounded >= 2010 && rounded <= 2028 && rounded % 2 === 0) return rounded.toString();
              return '';
            },
            maxTicksLimit: 12
          },
          afterBuildTicks: function(axis){
            // Override with year-based ticks for clearer labeling
            var yearTicks = [];
            for(var y = 2010; y <= 2028; y += 2){
              yearTicks.push({value: (y - 2009) * 365.25});
            }
            axis.ticks = yearTicks.map(function(t){return {value: t.value}});
          }
        },
        y: {
          type: 'logarithmic',
          title: {display: true, text: 'Price USD (log scale)', color: '#877e6f', font: {size: 11}},
          grid: {color: 'rgba(255,255,255,0.04)'},
          ticks: {
            color: '#877e6f',
            font: {size: 10},
            callback: function(v){
              if([0.01,0.1,1,10,100,1000,10000,100000,1000000].indexOf(v) >= 0){
                return '$' + (v>=1000 ? (v/1000)+'K' : v < 1 ? v : v.toLocaleString());
              }
              return '';
            }
          }
        }
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: '#908880',
            font: {size: 11, family: 'Inter'},
            boxWidth: 12,
            padding: 16,
            usePointStyle: true,
            pointStyle: 'line'
          }
        },
        tooltip: {
          backgroundColor: 'rgba(10,9,8,0.95)',
          titleColor: '#f2eee8',
          bodyColor: '#d0c8c0',
          borderColor: 'rgba(247,147,26,0.3)',
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            title: function(items){
              var d = items[0].raw.x;
              var date = new Date((GENESIS_TS + d*86400)*1000);
              return date.toLocaleDateString('en-US', {year:'numeric', month:'short', day:'numeric'});
            },
            label: function(item){
              var d = item.raw.x, p = item.raw.y;
              var tv = plPrice(d), fv = tv*PL_FLOOR, cv = tv*PL_CEIL;
              var ratio = (p/tv).toFixed(2);
              var lines = [];
              var doublingFactor = Math.pow(2, 1/PL_B);
              var daysToDouble = Math.round(d * (doublingFactor - 1));
              var yearsToDouble = (daysToDouble/365.25).toFixed(1);
              if(item.datasetIndex === 0){
                lines.push('Price: $' + p.toLocaleString(undefined,{maximumFractionDigits:2}));
                lines.push('Trend: $' + Math.round(tv).toLocaleString());
                lines.push('Floor: $' + Math.round(fv).toLocaleString());
                lines.push('Position: ' + ratio + 'x trend');
                lines.push('Days to double: ' + daysToDouble.toLocaleString() + ' (' + yearsToDouble + ' yrs)');
              } else if(item.datasetIndex === 1){
                lines.push('Trend: $' + Math.round(p).toLocaleString());
                lines.push('Floor: $' + Math.round(fv).toLocaleString());
                lines.push('Upper band: $' + Math.round(cv).toLocaleString());
                lines.push('Days to double: ' + daysToDouble.toLocaleString() + ' (' + yearsToDouble + ' yrs)');
              } else {
                return [];
              }
              return lines;
            }
          }
        }
      },
      interaction: {
        mode: 'nearest',
        intersect: false,
        axis: 'x'
      }
    }
  }); });
})();

// ═══════ TABS ═══════
(function(){
  // Hash-based redirect: the projection real-estate calculator that
  // previously lived at /the-power-law.html#calculator now lives at
  // /bitcoin-vs-real-estate.html#projection (Phase 4 restructure commits
  // 0b2d203 + 36c13a0; canonicalized to the short hash in commit TBD).
  // Carry inbound deep-links over so users arriving from old bookmarks
  // or external links still land on the tool.
  if(location.hash === '#calculator'){
    location.replace('/bitcoin-vs-real-estate#projection');
    return;
  }

  var btns = document.querySelectorAll('.tab-btn');
  btns.forEach(function(b){
    b.addEventListener('click', function(){
      btns.forEach(function(x){x.classList.remove('active')});
      b.classList.add('active');
      document.querySelectorAll('.tab-content').forEach(function(t){t.classList.remove('active')});
      var tab = document.getElementById('tab-' + b.dataset.tab);
      if(tab) tab.classList.add('active');
      // preserve any query state (e.g. the OOS ?fit= param) when rewriting the hash
      history.replaceState(null, '', location.pathname + location.search + '#' + b.dataset.tab);
    });
  });
  // Init from hash
  var hash = location.hash.replace('#','');
  if(hash){
    var target = document.querySelector('[data-tab="'+hash+'"]');
    if(target) target.click();
  }
})();

// ═══════ CAGR COMPARISON CHART ═══════
(function(){
  var ctx = document.getElementById('cagrChart');
  if(!ctx) return;

  var targetYear = 2035;
  var targetDays = (targetYear - 2009) * 365.25;
  var targetPrice = plPrice(targetDays);

  var years = [];
  var cagrValues = [];
  var sp500Line = [];

  for(var y = 2015; y <= 2030; y++){
    var startDays = (y - 2009) * 365.25;
    var startPrice = plPrice(startDays);
    var yrsHeld = targetYear - y;
    if(yrsHeld <= 0) continue;
    var cagr = (Math.pow(targetPrice / startPrice, 1/yrsHeld) - 1) * 100;
    years.push(y.toString());
    cagrValues.push(+cagr.toFixed(1));
    sp500Line.push(10);
  }

  lcsWhenNear(ctx, function(){ new Chart(ctx, {
    type: 'bar',
    data: {
      labels: years,
      datasets: [
        {
          label: 'Bitcoin Power Law CAGR to 2035',
          data: cagrValues,
          backgroundColor: 'rgba(247,147,26,0.5)',
          borderColor: 'rgba(247,147,26,0.8)',
          borderWidth: 1,
          borderRadius: 3
        },
        {
          label: 'S&P 500 Historical Avg (~10%)',
          data: sp500Line,
          type: 'line',
          borderColor: 'rgba(150,150,150,0.6)',
          borderWidth: 2,
          borderDash: [6,3],
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: {color: 'rgba(255,255,255,0.04)'},
          ticks: {color: '#877e6f', font: {size: 10}},
          title: {display: true, text: 'Year of Bitcoin purchase', color: '#877e6f', font: {size: 11}}
        },
        y: {
          grid: {color: 'rgba(255,255,255,0.04)'},
          ticks: {color: '#877e6f', font: {size: 10}, callback: function(v){return v+'%'}},
          title: {display: true, text: 'Implied CAGR to 2035', color: '#877e6f', font: {size: 11}},
          beginAtZero: true
        }
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {color: '#908880', font: {size: 11, family: 'Inter'}, boxWidth: 12, padding: 16}
        },
        tooltip: {
          backgroundColor: 'rgba(10,9,8,0.95)',
          titleColor: '#f2eee8',
          bodyColor: '#d0c8c0',
          borderColor: 'rgba(247,147,26,0.3)',
          borderWidth: 1,
          padding: 12,
          callbacks: {
            label: function(item){
              if(item.datasetIndex === 0) return 'Bitcoin CAGR: ' + item.raw + '%';
              return 'S&P 500 avg: ~10%';
            }
          }
        }
      }
    }
  }); });
})();

// ═══════ OUT-OF-SAMPLE CHART (v2: reader-driven fit window) ═══════
// The reader chooses the training cutoff; the regression, projection, and
// readout recompute live. Default cutoff = end-2017 (the documented refit,
// commit 6604126). The fit is always log-log OLS over PL_DATA[first .. cutoff]:
// unchanged math from v1 — only the cutoff is now a control instead of a
// hardcoded constant. Nothing here writes to shared state (canonical PL_A/PL_B
// are untouched); the fitted (a,b) are page-local and presentation-only.
(function(){
  var ctx = document.getElementById('oosChart');
  if(!ctx) return;
  function $(id){ return document.getElementById(id); }

  // ── URL state: ?fit=YYYY-MM means "train through the end of that month". ──
  var DEFAULT_FIT = '2017-12';
  var MIN_YM = '2013-01', MAX_YM = '2024-12'; // bounds keep a visible OOS tail
  function ymValid(ym){ return /^(\d{4})-(0[1-9]|1[0-2])$/.test(ym||''); }
  function ymToIndex(ym){ var p=ym.split('-'); return (+p[0])*12 + (+p[1]-1); }
  function indexToYm(i){ var y=Math.floor(i/12), m=(i%12)+1; return y+'-'+(m<10?'0':'')+m; }
  function ymToCutoffDays(ym){
    var p = ym.split('-'), y = +p[0], m = +p[1];
    // cutoff = first day of the following month, so the whole month is included
    var secs = Date.UTC(m===12 ? y+1 : y, m===12 ? 0 : m, 1) / 1000;
    return Math.floor((secs - GENESIS_TS) / 86400);
  }
  var MIN_I = ymToIndex(MIN_YM), MAX_I = ymToIndex(MAX_YM);

  function readFitFromUrl(){
    try{
      var v = new URLSearchParams(location.search).get('fit');
      if(v && ymValid(v)){ var i = ymToIndex(v); if(i>=MIN_I && i<=MAX_I) return v; }
    }catch(e){}
    return DEFAULT_FIT;
  }
  function writeFitToUrl(ym){
    try{
      var u = new URL(location.href);
      if(ym === DEFAULT_FIT) u.searchParams.delete('fit');
      else u.searchParams.set('fit', ym);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }catch(e){}
  }

  // ── log-log least squares over the training window (first sample .. cutoff) ──
  function fit(cutoffDays){
    var sumX=0,sumY=0,sumXY=0,sumX2=0,n=0,first=null,lastTrain=null;
    for(var i=0;i<PL_DATA.length;i++){
      var d=PL_DATA[i];
      if(d[0]<=cutoffDays && d[1]>0){
        var lx=Math.log(d[0]), ly=Math.log(d[1]);
        sumX+=lx; sumY+=ly; sumXY+=lx*ly; sumX2+=lx*lx; n++;
        if(first===null) first=d[0];
        lastTrain=d[0];
      }
    }
    var b=(n*sumXY-sumX*sumY)/(n*sumX2-sumX*sumX);
    var a=Math.exp((sumY-b*sumX)/n);
    return {a:a, b:b, n:n, first:first, lastTrain:lastTrain};
  }

  var maxD = PL_DATA[PL_DATA.length-1][0] + 365;
  var latest = PL_DATA[PL_DATA.length-1]; // [day, actual price]
  // Full-series self-fit (window = 100%): same OLS method, every sample. The
  // readout compares a window's implied-today trend against THIS, so the delta
  // isolates "what did the extra years change" (not channel position).
  var fullFit = fit(latest[0]);
  var fullImpliedToday = fullFit.a * Math.pow(TODAY_DAYS, fullFit.b);
  var curYm = readFitFromUrl();
  var f = fit(ymToCutoffDays(curYm));

  function earlyPlPrice(days){ return f.a * Math.pow(days, f.b); }
  function buildLine(){ var arr=[]; for(var d=f.first; d<=maxD; d+=30) arr.push({x:d,y:f.a*Math.pow(d,f.b)}); return arr; }
  function trainScatter(){ var co=ymToCutoffDays(curYm); return PL_DATA.filter(function(d){return d[0]<=co;}).map(function(d){return {x:d[0],y:d[1]};}); }
  function testScatter(){ var co=ymToCutoffDays(curYm); return PL_DATA.filter(function(d){return d[0]>co;}).map(function(d){return {x:d[0],y:d[1]};}); }

  // exponent 'a' as "m.mm×10⁻ⁿ" using the same superscript style as page prose
  function fmtA(a){
    var exp = Math.floor(Math.log10(a));
    var mant = a / Math.pow(10, exp);
    var sup = String(exp).replace('-', '−');
    return mant.toFixed(2) + '×10' + sup.split('').map(function(c){
      return {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','−':'⁻'}[c]||c;
    }).join('');
  }

  var chart = null;
  lcsWhenNear(ctx, function(){ chart = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [
        {
          label: 'Training data (fit window)',
          data: trainScatter(),
          pointRadius: 2,
          pointBackgroundColor: 'rgba(150,150,150,0.5)',
          pointBorderWidth: 0,
          order: 2
        },
        {
          label: 'Out-of-sample prices (after cutoff)',
          data: testScatter(),
          pointRadius: 1.8,
          pointBackgroundColor: 'rgba(247,147,26,0.7)',
          pointBorderWidth: 0,
          order: 2
        },
        {
          label: 'Regression fitted to the training window only',
          data: buildLine(),
          type: 'line',
          borderColor: 'rgba(76,175,80,0.8)',
          borderWidth: 2.5,
          pointRadius: 0,
          fill: false,
          order: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: 'logarithmic',
          title: {display: true, text: 'Year (log scale)', color: '#877e6f', font: {size: 11}},
          grid: {color: 'rgba(255,255,255,0.04)'},
          ticks: {
            color: '#877e6f', font: {size: 10},
            callback: function(v){
              var yr = 2009 + v/365.25;
              var r = Math.round(yr);
              if(Math.abs(yr-r)<0.3 && r>=2010 && r<=2028 && r%2===0) return r.toString();
              return '';
            },
            maxTicksLimit: 12
          },
          afterBuildTicks: function(axis){
            var ticks = [];
            for(var y=2010;y<=2028;y+=2) ticks.push({value:(y-2009)*365.25});
            axis.ticks = ticks.map(function(t){return {value:t.value}});
          }
        },
        y: {
          type: 'logarithmic',
          title: {display: true, text: 'Price USD (log scale)', color: '#877e6f', font: {size: 11}},
          grid: {color: 'rgba(255,255,255,0.04)'},
          ticks: {
            color: '#877e6f', font: {size: 10},
            callback: function(v){
              if([0.01,0.1,1,10,100,1000,10000,100000,1000000].indexOf(v)>=0){
                return '$'+(v>=1000?(v/1000)+'K':v<1?v:v.toLocaleString());
              }
              return '';
            }
          }
        }
      },
      plugins: {
        legend: {
          display: true, position: 'top',
          labels: {color:'#908880',font:{size:11,family:'Inter'},boxWidth:12,padding:16,usePointStyle:true}
        },
        tooltip: {
          backgroundColor:'rgba(10,9,8,0.95)',titleColor:'#f2eee8',bodyColor:'#d0c8c0',
          borderColor:'rgba(247,147,26,0.3)',borderWidth:1,padding:12,displayColors:false,
          callbacks: {
            title: function(items){
              var d = items[0].raw.x;
              var date = new Date((GENESIS_TS+d*86400)*1000);
              return date.toLocaleDateString('en-US',{year:'numeric',month:'short'});
            },
            label: function(item){
              var p = item.raw.y, d = item.raw.x;
              var earlyPred = earlyPlPrice(d);
              if(item.datasetIndex <= 1){
                return ['Price: $'+p.toLocaleString(undefined,{maximumFractionDigits:2}),
                        'Early model prediction: $'+Math.round(earlyPred).toLocaleString(),
                        'Ratio: '+(p/earlyPred).toFixed(2)+'x prediction'];
              }
              return 'Model: $'+Math.round(p).toLocaleString();
            }
          }
        }
      }
    }
  }); });

  // ── readout: fitted (a,b), implied trend today, Δ vs the full-data self-fit,
  //    plus a live drive-home sentence and a channel-position line. ──
  function pctStr(v){ return (v>=0?'+':'−') + Math.abs(Math.round(v)) + '%'; }
  function updateReadout(){
    var impToday = f.a * Math.pow(TODAY_DAYS, f.b);
    var delta = (impToday / fullImpliedToday - 1) * 100;   // trend-vs-trend, not channel
    var within = Math.abs(delta);
    var yearsOOS = Math.max(0, Math.round((latest[0] - ymToCutoffDays(curYm)) / 365.25));
    var mult = (typeof TODAY_PRICE === 'number' && TODAY_PRICE > 0) ? (TODAY_PRICE / impToday) : null;

    if($('oosB'))       $('oosB').textContent = f.b.toFixed(3);
    if($('oosA'))       $('oosA').innerHTML   = fmtA(f.a);
    if($('oosImplied')) $('oosImplied').textContent = '$' + Math.round(impToday).toLocaleString();
    if($('oosDelta')){
      $('oosDelta').textContent = pctStr(delta);
      $('oosDelta').className = 'oos-ro-val ' + (within <= 12 ? 'pos' : 'neg'); // small Δ = stable
    }
    if($('oosFitLabel')) $('oosFitLabel').textContent = curYm;

    // A1 detail + A2 drive-home, adaptive so it stays true on the bad windows too
    if($('oosDrive')){
      var lead = 'This window\'s trend puts today at <strong>$' + Math.round(impToday).toLocaleString() +
                 '</strong> — versus <strong>$' + Math.round(fullImpliedToday).toLocaleString() +
                 '</strong> from the full-data fit (Δ ' + pctStr(delta) + '). ';
      var yrTxt = yearsOOS <= 1 ? 'the out-of-sample years since' : (yearsOOS + ' years of out-of-sample data');
      var tail;
      if(within <= 12){
        tail = 'A fit that saw nothing after ' + curYm + ' lands ' +
               (within < 1 ? 'within 1%' : 'within ' + Math.round(within) + '%') +
               ' of the trend fitted on everything since — ' + yrTxt + ' have barely moved the line.';
      } else if(within <= 100){
        tail = 'A fit ending ' + curYm + ' sits ' + pctStr(delta) +
               ' off the full-data trend — the years since have moved the line materially.';
      } else {
        tail = 'A fit ending ' + curYm + ' misses the full-data trend by ' + pctStr(delta) +
               ' — too little, too-early data to pin the exponent, so the extra years change it enormously.';
      }
      $('oosDrive').innerHTML = lead + tail;
    }

    // A3 channel position, in the site's vocabulary, adapting above/below
    if($('oosChannel')){
      if(mult === null){ $('oosChannel').textContent = ''; }
      else {
        var where = mult >= 1.2 ? 'well above the line' :
                    mult >= 1    ? 'just above the line' :
                    mult >= 0.85 ? 'right around the line' :
                    'deep in its channel';
        $('oosChannel').innerHTML = 'Today\'s price sits at <strong>' + mult.toFixed(2) +
          '×</strong> this fitted trend — ' + where + '.';
      }
    }
  }

  function highlightPreset(){
    var chips = document.querySelectorAll('.oos-preset');
    for(var i=0;i<chips.length;i++) chips[i].classList.toggle('active', chips[i].getAttribute('data-ym')===curYm);
  }

  function apply(ym, fromSlider){
    if(!ymValid(ym)) return;
    var i = ymToIndex(ym);
    if(i<MIN_I) ym = MIN_YM; else if(i>MAX_I) ym = MAX_YM;
    curYm = ym;
    f = fit(ymToCutoffDays(curYm));
    if(chart){ // built lazily (lcsWhenNear); when it is, it reads curYm
      chart.data.datasets[0].data = trainScatter();
      chart.data.datasets[1].data = testScatter();
      chart.data.datasets[2].data = buildLine();
      chart.update('none');
    }
    updateReadout();
    writeFitToUrl(curYm);
    highlightPreset();
    if(!fromSlider && slider) slider.value = String(ymToIndex(curYm));
  }

  // ── wire the slider + preset chips ──
  var slider = $('oosFit');
  if(slider){
    slider.min = String(MIN_I); slider.max = String(MAX_I); slider.step = '1';
    slider.value = String(ymToIndex(curYm));
    slider.addEventListener('input', function(){ apply(indexToYm(+slider.value), true); });
  }
  var chips = document.querySelectorAll('.oos-preset');
  for(var c=0;c<chips.length;c++){
    chips[c].addEventListener('click', function(){ apply(this.getAttribute('data-ym'), false); });
  }

  // first paint reflects the (possibly URL-restored) cutoff
  updateReadout();
  highlightPreset();
  // refresh the channel-position line when the live spot resolves (A3 is live)
  if(typeof fetchTodayPrice === 'function'){ fetchTodayPrice(function(){ updateReadout(); }); }
})();


// ═══════ LIVE DOUBLING STAT STRIP (item c) ═══════
// Age and doubling interval computed live from TODAY_DAYS at the canonical
// exponent — never hardcode the age. interval = age × (2^(1/b) − 1).
(function(){
  if(!document.getElementById('plStatStrip')) return;
  var age = TODAY_DAYS;
  var interval = age * (Math.pow(2, 1/PL_B) - 1);
  var a = document.getElementById('statAge');
  var dbl = document.getElementById('statDouble');
  if(a) a.textContent = age.toLocaleString();
  if(dbl) dbl.innerHTML = '~' + Math.round(interval).toLocaleString() +
    ' days <span class="pl-stat-sub">&asymp; ' + (interval/365.25).toFixed(2) + ' yr</span>';
  // Keep the doubling tooltip honest in both channel states. Default markup is
  // the below-trend wording; swap the middle clause if price is above trend.
  var tip = document.getElementById('statDoubleTip');
  if(tip && typeof TODAY_PRICE === 'number' && TODAY_PRICE > 0){
    var mult = TODAY_PRICE / plPrice(age);
    if(mult >= 1){
      tip.innerHTML = 'The ~820 days is how long the trend line takes to double — not today\'s price. ' +
        'Price trades above or below the trend at any given moment; from today\'s above-trend price, a ' +
        'doubling of the trend would take longer than the headline number suggests, and a drift back toward ' +
        'the line is a scenario, not a schedule.';
    }
  }
})();


// ═══════ TIME ABOVE vs BELOW TREND (item d) ═══════
// Candor device, not a confidence device: bitcoin has spent MORE time below
// trend than above; the near-zero mean log-deviation is a few violent
// overshoots balancing many quiet undershoots. Substrate: the ~12-day PL_DATA
// samples since mid-2010 (the Doubling Ladder owns the month-end treatment).
(function(){
  var el = document.getElementById('tbSplit');
  if(!el) return;
  var above=0, total=0, sumLogDev=0;
  for(var i=0;i<PL_DATA.length;i++){
    var d=PL_DATA[i];
    if(d[1]>0){ var tr=plPrice(d[0]); if(d[1]>=tr) above++; total++; sumLogDev+=Math.log(d[1]/tr); }
  }
  var pa = above/total*100, pb = 100-pa, mean = sumLogDev/total;
  function set(id,v){ var n=document.getElementById(id); if(n) n.textContent=v; }
  function w(id,v){ var n=document.getElementById(id); if(n) n.style.width=v; }
  set('tbAbovePct', pa.toFixed(0)+'%'); set('tbBelowPct', pb.toFixed(0)+'%');
  w('tbAboveBar', pa.toFixed(1)+'%'); w('tbBelowBar', pb.toFixed(1)+'%');
  set('tbSamples', total.toLocaleString());
  set('tbMean', (mean>=0?'+':'−') + Math.abs(mean).toFixed(3));
})();


// ═══════ EXPONENT SURVEY + EXPLORER (item b) ═══════
// Compares implied PRICES, never bare exponents: a and b trade off. Only
// documented (a,b) pairs are plotted; b-only sources are listed, not drawn.
// Page-local and presentation-only — canonical PL_A/PL_B are never touched.
(function(){
  var body = document.getElementById('expTableBody');
  var ctx  = document.getElementById('expChart');
  if(!body || !ctx) return;

  var CANON = {a:1.6e-17, b:5.77};
  var PAIRS = [
    {key:'canonical', name:'Porkopolis &mdash; reference (May 2026)', a:1.6e-17,   b:5.77,
      just:'The site reference fit: Porkopolis &ldquo;The Chart&rdquo; as recorded here in May 2026, held fixed since.'},
    {key:'refit',     name:'Porkopolis &mdash; later refit', a:1.69e-17,  b:5.763,
      just:'Same source, a later snapshot (the Doubling Ladder&rsquo;s constants); ~0.7% below the reference fit today.'},
    {key:'pork2611',  name:'Porkopolis &mdash; current (Nov 2026)', a:2.2e-17,  b:5.73,
      just:'Same source, as The Chart showed it on 5 November 2026; it refits as data arrives and does not date its changes, so this curve appeared some time after May 2026.'},
    {key:'bpl',       name:'BitcoinPower.law', a:Math.pow(10,-16.493), b:5.68,
      just:'Independent log-log regression over the full price history.'},
    {key:'bret',      name:'bitcoinretirement.net', a:1.0117e-17, b:5.82,
      just:'Retirement-calculator fit: steepest exponent, lower constant.'},
    {key:'oos',       name:'This page &mdash; OOS self-fit', a:3.9e-17,  b:5.657,
      just:'Fitted in-browser through end-2017 (the chart above).'}
  ];
  function dayOf(y){ return Math.floor((Date.UTC(y,0,1)/1000 - GENESIS_TS)/86400); }
  var COLS = [{lbl:'2026', d:TODAY_DAYS}, {lbl:'2035', d:dayOf(2035)}, {lbl:'2045', d:dayOf(2045)}, {lbl:'2060', d:dayOf(2060)}];
  function price(p,d){ return p.a * Math.pow(d, p.b); }
  function fmtUSD(v){
    if(v>=1e6) return '$'+(v/1e6).toFixed(v>=1e7?1:2)+'M';
    if(v>=1e3) return '$'+Math.round(v/1e3).toLocaleString()+'K';
    return '$'+Math.round(v);
  }
  function fmtA(a){
    var e=Math.floor(Math.log10(a)), m=a/Math.pow(10,e);
    return m.toFixed(2)+'×10'+String(e).split('').map(function(c){
      return {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻'}[c]||c;
    }).join('');
  }
  function devStr(v){ return '<span class="exp-dev '+(v>=0?'pos':'neg')+'">'+(v>=0?'+':'−')+Math.abs(v).toFixed(1)+'%</span>'; }

  // ── survey table (implied-today + deviation computed live) ──
  var canonToday = price(CANON, TODAY_DAYS);
  PAIRS.forEach(function(p){
    var imp = price(p, TODAY_DAYS), dev = (imp/canonToday - 1)*100;
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td class="exp-src">'+p.name+'</td>'+
      '<td>'+fmtA(p.a)+'</td>'+
      '<td>'+(p.b.toFixed(3).replace(/0$/,'').replace(/\.$/,''))+'</td>'+
      '<td>'+fmtUSD(imp)+' '+(p.key==='canonical'?'':devStr(dev))+'</td>'+
      '<td class="exp-just">'+p.just+'</td>';
    body.appendChild(tr);
  });

  // ── explorer: canonical reference line + one selected pair ──
  var xs = [];
  for(var d=dayOf(2011); d<=dayOf(2060); d+=90) xs.push(d);
  function lineFor(p){ return xs.map(function(d){ return {x:d, y:price(p,d)}; }); }
  function labelOf(p){ return p.name.replace(/&mdash;/g,'–').replace(/&[a-z]+;/g,''); }
  var cur = PAIRS.filter(function(p){return p.key==='bret';})[0]; // the selection; the chart is built lazily from it (lcsWhenNear)

  var chart = null;
  lcsWhenNear(ctx, function(){ chart = new Chart(ctx, {
    type:'scatter',
    data:{ datasets:[
      { label:'Reference (5.77)', data:lineFor(CANON), type:'line',
        borderColor:'rgba(224,148,34,0.9)', borderWidth:2.5, pointRadius:0, fill:false, order:2 },
      { label:labelOf(cur), data:lineFor(cur), type:'line',
        borderColor:'rgba(76,175,80,0.9)', borderWidth:2.5, borderDash:[6,3], pointRadius:0, fill:false, order:1 }
    ]},
    options:{
      responsive:true, maintainAspectRatio:false,
      scales:{
        x:{ type:'logarithmic',
          title:{display:true,text:'Year (log scale)',color:'#877e6f',font:{size:11}},
          grid:{color:'rgba(255,255,255,0.04)'},
          ticks:{color:'#877e6f',font:{size:10},callback:function(v){var y=Math.round(2009+v/365.25);return (y%5===0&&y>=2010&&y<=2060)?y:'';}},
          afterBuildTicks:function(axis){var t=[];for(var y=2010;y<=2060;y+=5)t.push({value:(y-2009)*365.25});axis.ticks=t;}
        },
        y:{ type:'logarithmic',
          title:{display:true,text:'Trend price USD (log scale)',color:'#877e6f',font:{size:11}},
          grid:{color:'rgba(255,255,255,0.04)'},
          ticks:{color:'#877e6f',font:{size:10},callback:function(v){
            if([1000,10000,100000,1000000,10000000,100000000].indexOf(v)>=0) return '$'+(v>=1e6?(v/1e6)+'M':(v/1e3)+'K');
            return '';
          }}
        }
      },
      plugins:{
        legend:{display:true,position:'top',labels:{color:'#908880',font:{size:11,family:'Inter'},boxWidth:12,padding:16,usePointStyle:true}},
        tooltip:{
          backgroundColor:'rgba(10,9,8,0.95)',titleColor:'#f2eee8',bodyColor:'#d0c8c0',
          borderColor:'rgba(247,147,26,0.3)',borderWidth:1,padding:12,displayColors:false,
          callbacks:{
            title:function(items){ return String(Math.round(2009+items[0].raw.x/365.25)); },
            label:function(item){ return (item.datasetIndex===0?'Reference: ':'Selected: ')+fmtUSD(item.raw.y); }
          }
        }
      }
    }
  }); });

  // ── implied-price table + chip selection ──
  var impBody = document.getElementById('expImpliedBody');
  function renderImplied(p){
    if(!impBody) return;
    function row(q, isSel){
      var tds = COLS.map(function(c){
        var v = price(q, c.d);
        var cell = fmtUSD(v);
        if(isSel){ var dev=(v/price(CANON,c.d)-1)*100; cell += ' '+devStr(dev); }
        return '<td>'+cell+'</td>';
      }).join('');
      return '<tr'+(isSel?' class="exp-sel-row"':'')+'><th scope="row">'+(isSel?p.name:'Reference (5.77)')+'</th>'+tds+'</tr>';
    }
    impBody.innerHTML = row(CANON,false) + row(p,true);
  }
  function select(p){
    cur = p;
    if(chart){
      chart.data.datasets[1].label = labelOf(p);
      chart.data.datasets[1].data = lineFor(p);
      chart.update('none');
    }
    renderImplied(p);
    var chips = document.querySelectorAll('.exp-chip');
    for(var i=0;i<chips.length;i++) chips[i].classList.toggle('active', chips[i].getAttribute('data-key')===p.key);
  }

  var chipWrap = document.getElementById('expChips');
  if(chipWrap){
    PAIRS.filter(function(p){return p.key!=='canonical';}).forEach(function(p){
      var b = document.createElement('button');
      b.type='button'; b.className='exp-chip'; b.setAttribute('data-key',p.key);
      b.innerHTML = p.name.split('&mdash;').pop().trim();
      b.addEventListener('click', function(){ select(p); });
      chipWrap.appendChild(b);
    });
  }
  select(cur); // default: bitcoinretirement.net (matches the worked-example callout)
})();


// ═══════ KLEIBER'S LAW CHART ═══════
(function(){
  var ctx = document.getElementById('kleiberChart');
  if(!ctx) return;

  // Representative mammalian data: [body mass kg, metabolic rate watts]
  // Kleiber's law: rate = 70 * mass^0.75 (in kcal/day, converted approximately)
  var mammals = [
    {name:'Mouse', mass:0.02, rate:0.34},
    {name:'Rat', mass:0.3, rate:2.5},
    {name:'Rabbit', mass:2, rate:10},
    {name:'Cat', mass:4, rate:16},
    {name:'Dog', mass:15, rate:45},
    {name:'Sheep', mass:50, rate:115},
    {name:'Human', mass:70, rate:150},
    {name:'Pig', mass:120, rate:220},
    {name:'Cow', mass:500, rate:650},
    {name:'Horse', mass:600, rate:750},
    {name:'Elephant', mass:4000, rate:3500}
  ];

  var points = mammals.map(function(m){ return {x:m.mass, y:m.rate}; });
  var trendLine = [];
  for(var m=0.01; m<=10000; m*=2){
    trendLine.push({x:m, y:3.5*Math.pow(m,0.75)});
  }

  lcsWhenNear(ctx, function(){ new Chart(ctx, {
    type:'scatter',
    data:{
      datasets:[
        {label:'Mammalian species',data:points,pointRadius:4,pointBackgroundColor:'rgba(247,147,26,0.8)',pointBorderWidth:0,order:1},
        {label:'Power law (mass^0.75)',data:trendLine,type:'line',borderColor:'rgba(224,148,34,0.6)',borderWidth:2,pointRadius:0,fill:false,order:2}
      ]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      scales:{
        x:{type:'logarithmic',title:{display:true,text:'Body Mass (kg, log scale)',color:'#877e6f',font:{size:10}},grid:{color:'rgba(255,255,255,0.04)'},ticks:{color:'#877e6f',font:{size:9},callback:function(v){if([0.01,0.1,1,10,100,1000,10000].indexOf(v)>=0)return v>=1?v+'kg':v+'kg';return''}}},
        y:{type:'logarithmic',title:{display:true,text:'Metabolic Rate (watts, log scale)',color:'#877e6f',font:{size:10}},grid:{color:'rgba(255,255,255,0.04)'},ticks:{color:'#877e6f',font:{size:9},callback:function(v){if([0.1,1,10,100,1000,10000].indexOf(v)>=0)return v;return''}}}
      },
      plugins:{
        legend:{display:true,position:'top',labels:{color:'#908880',font:{size:10,family:'Inter'},boxWidth:10,padding:12,usePointStyle:true}},
        tooltip:{backgroundColor:'rgba(10,9,8,0.95)',titleColor:'#f2eee8',bodyColor:'#d0c8c0',borderColor:'rgba(247,147,26,0.3)',borderWidth:1,padding:10,displayColors:false,
          callbacks:{
            title:function(items){
              var mass = items[0].raw.x;
              var m = mammals.find(function(mm){return Math.abs(mm.mass-mass)<mass*0.01});
              return m ? m.name : '';
            },
            label:function(item){
              if(item.datasetIndex===0) return ['Mass: '+item.raw.x+' kg','Metabolic rate: '+item.raw.y+' W'];
              return '';
            }
          }
        }
      }
    }
  }); });
})();

// ═══════ CITY SCALING CHART ═══════
(function(){
  var ctx = document.getElementById('cityChart');
  if(!ctx) return;

  // Representative city data: [population millions, GDP billions USD]
  // Illustrative of West's superlinear scaling (exponent ~1.15)
  var cities = [
    {name:'Zurich',pop:0.4,gdp:55},
    {name:'Denver',pop:0.7,gdp:85},
    {name:'San Francisco',pop:0.87,gdp:130},
    {name:'Madrid',pop:3.3,gdp:230},
    {name:'Berlin',pop:3.6,gdp:200},
    {name:'Singapore',pop:5.5,gdp:400},
    {name:'Hong Kong',pop:7.4,gdp:370},
    {name:'London',pop:9,gdp:850},
    {name:'Seoul',pop:10,gdp:700},
    {name:'Shanghai',pop:26,gdp:700},
    {name:'Tokyo',pop:37,gdp:1900},
    {name:'New York',pop:20,gdp:1800}
  ];

  var points = cities.map(function(c){return {x:c.pop,y:c.gdp}});
  var trendLine = [];
  for(var p=0.2;p<=50;p*=1.5){
    trendLine.push({x:p,y:90*Math.pow(p,1.15)});
  }

  lcsWhenNear(ctx, function(){ new Chart(ctx, {
    type:'scatter',
    data:{
      datasets:[
        {label:'Global cities',data:points,pointRadius:4,pointBackgroundColor:'rgba(247,147,26,0.8)',pointBorderWidth:0,order:1},
        {label:'Power law (pop^1.15)',data:trendLine,type:'line',borderColor:'rgba(224,148,34,0.6)',borderWidth:2,pointRadius:0,fill:false,order:2}
      ]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      scales:{
        x:{type:'logarithmic',title:{display:true,text:'Population (millions, log scale)',color:'#877e6f',font:{size:10}},grid:{color:'rgba(255,255,255,0.04)'},ticks:{color:'#877e6f',font:{size:9},callback:function(v){if([0.1,0.5,1,2,5,10,20,50].indexOf(v)>=0)return v+'M';return''}}},
        y:{type:'logarithmic',title:{display:true,text:'GDP (billions USD, log scale)',color:'#877e6f',font:{size:10}},grid:{color:'rgba(255,255,255,0.04)'},ticks:{color:'#877e6f',font:{size:9},callback:function(v){if([10,50,100,200,500,1000,2000,5000].indexOf(v)>=0)return '$'+v+'B';return''}}}
      },
      plugins:{
        legend:{display:true,position:'top',labels:{color:'#908880',font:{size:10,family:'Inter'},boxWidth:10,padding:12,usePointStyle:true}},
        tooltip:{backgroundColor:'rgba(10,9,8,0.95)',titleColor:'#f2eee8',bodyColor:'#d0c8c0',borderColor:'rgba(247,147,26,0.3)',borderWidth:1,padding:10,displayColors:false,
          callbacks:{
            title:function(items){
              var pop=items[0].raw.x;
              var c=cities.find(function(cc){return Math.abs(cc.pop-pop)<pop*0.05});
              return c?c.name:'';
            },
            label:function(item){
              if(item.datasetIndex===0) return ['Population: '+item.raw.x+'M','GDP: $'+item.raw.y+'B'];
              return '';
            }
          }
        }
      }
    }
  }); });
})();


// ═══════ TOOL A: PRICE PROJECTION WIDGET ═══════
(function(){
  var slider = document.getElementById('projSlider');
  var yearEl = document.getElementById('projYear');
  if(!slider) return;

  function updateProjection(){
    var year = parseInt(slider.value);
    yearEl.textContent = year;
    var days = (year - 2009) * 365.25;
    var trend = plPrice(days);
    var floor = trend * PL_FLOOR;
    var ceil = trend * PL_CEIL;
    var doublingFactor = Math.pow(2, 1/PL_B);
    var daysToDouble = Math.round(days * (doublingFactor - 1));
    var yearsToDouble = (daysToDouble/365.25).toFixed(1);

    function fmt(v){ return v >= 1000000 ? '$'+( v/1000000).toFixed(2)+'M' : '$'+Math.round(v).toLocaleString(); }

    document.getElementById('projFloor').textContent = fmt(floor);
    document.getElementById('projTrend').textContent = fmt(trend);
    document.getElementById('projCeiling').textContent = fmt(ceil);
    document.getElementById('projFloorDetail').textContent = 'Most conservative boundary';
    document.getElementById('projTrendDetail').textContent = 'Days to double: '+daysToDouble.toLocaleString()+' ('+yearsToDouble+' yrs)';
    document.getElementById('projCeilingDetail').textContent = 'Not a cap: crossed at past cycle peaks';
  }

  slider.addEventListener('input', updateProjection);
  updateProjection();
})();

// ═══════ THE CHANNEL — interactive Power Law visualization (Tab 4) ═══════
//
// Builds a Chart.js scatter chart with three Power Law band lines (Floor,
// Trend, Upper) and a fourth dataset for historical price (PL_DATA), plus
// a Today marker. Two axis modes — Linear time (default) and Log time —
// switchable via the .channel-axis-toggle controls. Each band can be
// individually hidden via .channel-band-toggle checkboxes. Live BTC price
// comes from the shared fetch (fetchTodayPrice) for the status line; falls
// back to the most recent PL_DATA sample, labelled with its date, if no live
// source answers.
//
// Replaces the previous Tool B: Forward Calculator (now lives at
// /bitcoin-vs-real-estate.html#projection — see commit 0b2d203 and the
// Phase 4 restructure).
(function(){
  var canvas = document.getElementById('channelChart');
  if(!canvas) return;

  // Today in days-since-genesis
  var todayD = (Date.now()/1000 - GENESIS_TS) / 86400;
  var minD = PL_DATA[0][0];
  var futureD = todayD + 365.25 * 5; // project 5 years past today

  // Custom Chart.js interaction mode: 'xNearest'.
  //
  // Why this exists: Chart.js's built-in 'index' mode matches by array
  // INDEX across datasets, not by x value. On this chart, the band
  // lines have ~190 sampled points (every 30 days) while the
  // historical line has 5500+ daily points — so array index N
  // corresponds to wildly different x values in different datasets.
  // Hovering on a historical point at index 4900 (some date in 2026)
  // either omits the bands (only 190 entries exist there) or, in
  // mirrored cases, returns band[N] at one date and historical[N] at
  // some other date so the tooltip displays inconsistent x values.
  //
  // Native 'nearest' with axis 'x' returns only ONE item across all
  // datasets — also wrong; we want one item per dataset.
  //
  // This mode: pick up the cursor's x value via the x-scale, then for
  // each visible dataset find the point with the smallest |point.x -
  // cursorX| and return one item per dataset. Result: every series
  // appears in the tooltip at its own nearest-by-date point.
  if (typeof Chart !== 'undefined' && Chart.Interaction && Chart.Interaction.modes && !Chart.Interaction.modes.xNearest) {
    Chart.Interaction.modes.xNearest = function(chart, e, options, useFinalPosition){
      var position = (Chart.helpers && Chart.helpers.getRelativePosition)
        ? Chart.helpers.getRelativePosition(e, chart)
        : { x: e.x, y: e.y };
      var xScale = chart.scales.x;
      if(!xScale) return [];
      var cursorX = xScale.getValueForPixel(position.x);
      // Stash cursorX on the chart so the tooltip title callback can read
      // it. The title needs the cursor's actual data-space x to render
      // the right date — picking it from any returned item is wrong when
      // the historical-line dataset ends at "today" (its nearest point
      // for any cursor past today is the today-extension point, so the
      // title would freeze at today's date as the user hovers further).
      chart._lastCursorX = cursorX;
      // Threshold: 5% of the visible x range. If a dataset's nearest
      // point is farther than this from the cursor, treat the dataset
      // as "not present here" and skip it. This drops the historical
      // line from the tooltip when the user hovers far past today —
      // otherwise we'd show today's price with a future cursor's date
      // (the "Historical price: $61K" appearing alongside bands at
      // their 2027 values). The bands themselves stay included since
      // their 30-day-step sampling extends through futureD.
      var threshold = (xScale.max - xScale.min) * 0.05;
      var items = [];
      chart.data.datasets.forEach(function(dataset, datasetIndex){
        if(!chart.isDatasetVisible(datasetIndex)) return;
        var data = dataset.data;
        if(!data || !data.length) return;
        var nearestIdx = 0;
        var nearestDist = Math.abs((data[0].x !== undefined ? data[0].x : 0) - cursorX);
        for(var i = 1; i < data.length; i++){
          var x = data[i].x !== undefined ? data[i].x : i;
          var dist = Math.abs(x - cursorX);
          if(dist < nearestDist){
            nearestDist = dist;
            nearestIdx = i;
          }
        }
        if(nearestDist > threshold) return;
        var meta = chart.getDatasetMeta(datasetIndex);
        if(meta && meta.data && meta.data[nearestIdx]){
          items.push({
            element: meta.data[nearestIdx],
            datasetIndex: datasetIndex,
            index: nearestIdx
          });
        }
      });
      return items;
    };
  }

  // Generate band lines: trend / floor / upper, sampled every 30 days
  var trendLine = [], floorLine = [], upperLine = [];
  for(var d = minD; d <= futureD; d += 30){
    var t = plPrice(d);
    trendLine.push({x: d, y: t});
    floorLine.push({x: d, y: t * PL_FLOOR});
    upperLine.push({x: d, y: t * PL_CEIL});
  }

  // Historical price as dataset. We append a today-point at the end so
  // the white line reaches the today marker rather than terminating at
  // PL_DATA's last seeded sample (which may be weeks/months stale). To
  // make the tooltip work continuously across the gap (Chart.js's 'index'
  // mode shows only existing data points, not interpolated values), we
  // also fill the gap with weekly linearly-interpolated points. Without
  // this, hovering between PL_DATA's last point and today shows the band
  // lines but omits Historical from the tooltip even though the visual
  // line passes through. Both the gap points and the today point are
  // mutated in place by fetchTodayPrice when the live spot lands.
  var historicalLine = PL_DATA.map(function(p){ return {x: p[0], y: p[1]}; });
  var lastPlX = PL_DATA[PL_DATA.length - 1][0];
  var lastPlY = PL_DATA[PL_DATA.length - 1][1];

  // Live-price seed (mutated by fetchTodayPrice when a live source answers)
  var liveTodayPrice = (typeof TODAY_PRICE === 'number' && TODAY_PRICE > 0)
    ? TODAY_PRICE
    : lastPlY;

  // Weekly gap-fill (only when gap > 1 week — otherwise interpolation is
  // visually identical to the single-segment connection)
  if (todayD > lastPlX + 7) {
    var gap = todayD - lastPlX;
    for (var gx = lastPlX + 7; gx < todayD; gx += 7) {
      var ft = (gx - lastPlX) / gap;
      historicalLine.push({ x: gx, y: lastPlY * (1 - ft) + liveTodayPrice * ft });
    }
  }
  historicalLine.push({ x: todayD, y: liveTodayPrice });

  // Today marker (single point)
  var todayPrice = plPrice(todayD);

  // Theming
  var amber = 'rgba(247,147,26,0.9)';
  var rust = '#b04525';
  var gold = '#e8c820';
  var muted = '#877e6f';
  var historyColor = 'rgba(232,224,210,0.8)';

  // Plugin: render a "Today" vertical line across the chart
  var todayLinePlugin = {
    id: 'todayLine',
    afterDatasetsDraw: function(chart){
      var xScale = chart.scales.x;
      var area = chart.chartArea;
      if(!xScale || !area) return;
      var xPos = xScale.getPixelForValue(todayD);
      if(xPos < area.left || xPos > area.right) return;
      var ctx = chart.ctx;
      ctx.save();
      ctx.strokeStyle = 'rgba(247,147,26,0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4,4]);
      ctx.beginPath();
      ctx.moveTo(xPos, area.top);
      ctx.lineTo(xPos, area.bottom);
      ctx.stroke();
      ctx.fillStyle = amber;
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Today', xPos, area.top + 12);
      ctx.restore();
    }
  };

  // Chart type 'line' (not 'scatter') even though the data points are
  // {x, y} objects with a linear x-axis. The reason is tooltip
  // behavior: with type 'scatter', interaction.mode 'index' matches by
  // array index across datasets — which fails here because the band
  // lines have ~200 sampled points while the historical line has
  // 5000+ daily points, so the array indices don't align to the same
  // x values. With type 'line', the same 'index' mode matches by
  // x-value, so a hover at any x position shows Floor / Trend / Upper
  // / Historical simultaneously. The {x, y} data format works for
  // 'line' too when the x-axis is type 'linear' (which it is).
  var chart = new Chart(canvas, {
    type: 'line',
    data: {
      datasets: [
        {
          label: 'Floor (0.42× trend)',
          data: floorLine,
          borderColor: rust,
          borderWidth: 1.6,
          borderDash: [6,3],
          pointRadius: 0,
          showLine: true,
          tension: 0.2,
          order: 3
        },
        {
          label: 'Trend (central case)',
          data: trendLine,
          borderColor: amber,
          borderWidth: 2.5,
          pointRadius: 0,
          showLine: true,
          tension: 0.2,
          order: 2
        },
        {
          label: 'Upper (3× trend)',
          data: upperLine,
          borderColor: gold,
          borderWidth: 1.2,
          borderDash: [1,6],
          pointRadius: 0,
          showLine: true,
          tension: 0.2,
          order: 4
        },
        {
          label: 'Historical price',
          data: historicalLine,
          borderColor: historyColor,
          backgroundColor: 'rgba(232,224,210,0.05)',
          borderWidth: 1.4,
          pointRadius: 0,
          showLine: true,
          fill: false,
          tension: 0.15,
          order: 1
        }
      ]
    },
    plugins: [todayLinePlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'xNearest', intersect: false },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'center',
          labels: {
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 14,
            color: 'rgba(180,180,180,0.85)',
            font: { size: 11 }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(10,9,8,0.95)',
          borderColor: 'rgba(247,147,26,0.6)',
          borderWidth: 1,
          titleColor: amber,
          bodyColor: '#ddd',
          callbacks: {
            title: function(items){
              if(!items.length) return '';
              // Date comes from the cursor's data-space x (stashed by the
              // xNearest interaction mode at the start of each event), not
              // from any item's parsed.x — items can be off by ±15 days
              // from the cursor due to the bands' 30-day sampling, and the
              // historical-line item's x freezes at today for any cursor
              // past today.
              var chart = items[0].chart;
              var d = (chart && chart._lastCursorX !== undefined)
                ? chart._lastCursorX
                : items[0].parsed.x;
              var date = new Date(GENESIS_TS*1000 + d*86400*1000);
              return date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
            },
            label: function(item){
              var v = item.parsed.y;
              var fmt;
              if(v >= 1e6) fmt = '$' + (v/1e6).toFixed(2) + 'M';
              else if(v >= 1000) fmt = '$' + (v/1000).toFixed(1) + 'K';
              else if(v >= 1) fmt = '$' + v.toFixed(2);
              else fmt = '$' + v.toFixed(4);
              return item.dataset.label + ': ' + fmt;
            }
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          title: { display: true, text: 'Time (year)', color: muted, font: {size:11}},
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: muted,
            maxTicksLimit: 10,
            // Year-aligned tick override — see plYearAxisTicks in
            // shared/power-law-data.js. Moved to the shared module 2026-08-22:
            // this copy was guarded `if (axis.type !== 'linear') return`, so
            // this chart's own time-axis toggle flipped to LOGARITHMIC dropped
            // straight back to duplicate year labels ("2015 2015 2016 2016").
            // The shared helper handles both axis types.
            callback: plYearTickLabel
          },
          afterBuildTicks: plYearAxisTicks
        },
        y: {
          type: 'logarithmic',
          title: { display: true, text: 'BTC Price (USD)', color: muted, font: {size:11}},
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: muted,
            callback: function(v){
              if(v >= 1e6) return '$' + (v/1e6) + 'M';
              if(v >= 1000) return '$' + (v/1000) + 'K';
              if(v >= 1) return '$' + v;
              return '$' + v.toFixed(2);
            }
          }
        }
      }
    }
  });

  // Axis toggle handler
  document.querySelectorAll('.channel-axis-btn').forEach(function(b){
    b.addEventListener('click', function(){
      document.querySelectorAll('.channel-axis-btn').forEach(function(x){
        x.classList.remove('active');
        x.setAttribute('aria-selected', 'false');
      });
      b.classList.add('active');
      b.setAttribute('aria-selected', 'true');
      var newType = b.dataset.axis === 'log' ? 'logarithmic' : 'linear';
      chart.options.scales.x.type = newType;
      // For log time, x axis can't be 0 (logarithmic), and PL_DATA starts at 592 days — we're fine
      chart.update('none');
    });
  });

  // Band visibility toggles
  // Dataset indices: 0=Floor, 1=Trend, 2=Upper, 3=History
  var bandIndex = { floor: 0, trend: 1, upper: 2, history: 3 };
  document.querySelectorAll('.channel-band-toggle input').forEach(function(input){
    input.addEventListener('change', function(){
      var idx = bandIndex[input.dataset.band];
      if(idx === undefined) return;
      chart.setDatasetVisibility(idx, input.checked);
      chart.update('none');
    });
  });

  // Range / zoom controls — relative presets (All-time, last 5y/2y/1y)
  // plus absolute year-jump buttons (2017…2026). Each button sets the
  // x-axis min/max bounds and rebuilds. The y-axis stays logarithmic so
  // the bands stay visually meaningful at any zoom level.
  //
  // Bounds for the year-N case run from Jan 1 of year N to Dec 31 of
  // year N. For relative presets, the upper bound stays at the chart's
  // futureD (today + 5y) so the forward projection cone stays visible.
  function rangeBoundsFor(rangeKey){
    if(rangeKey === 'all'){
      return { min: minD, max: futureD };
    }
    if(rangeKey === 'recent-5y'){
      return { min: todayD - 365.25 * 5, max: futureD };
    }
    if(rangeKey === 'recent-2y'){
      return { min: todayD - 365.25 * 2, max: futureD };
    }
    if(rangeKey === 'recent-1y'){
      return { min: todayD - 365.25 * 1, max: futureD };
    }
    if(rangeKey.indexOf('year-') === 0){
      var y = parseInt(rangeKey.slice(5), 10);
      var start = (Date.UTC(y,     0, 1) / 1000 - GENESIS_TS) / 86400;
      var end   = (Date.UTC(y + 1, 0, 1) / 1000 - GENESIS_TS) / 86400;
      return { min: start, max: end };
    }
    return { min: minD, max: futureD };
  }

  document.querySelectorAll('.channel-range-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      document.querySelectorAll('.channel-range-btn').forEach(function(b){
        b.classList.remove('active');
      });
      btn.classList.add('active');
      var bounds = rangeBoundsFor(btn.dataset.range);
      chart.options.scales.x.min = bounds.min;
      chart.options.scales.x.max = bounds.max;
      // When zoomed to a year-N window, the log-time axis can't represent
      // a window that doesn't include the full lifetime origin sensibly —
      // force linear axis for year-specific zooms so the user always sees
      // a meaningful x-axis. Don't touch the axis toggle for relative
      // presets; the user's choice between linear/log stays respected.
      if(btn.dataset.range.indexOf('year-') === 0 &&
         chart.options.scales.x.type === 'logarithmic'){
        chart.options.scales.x.type = 'linear';
        document.querySelectorAll('.channel-axis-btn').forEach(function(x){
          var on = x.dataset.axis === 'linear';
          x.classList.toggle('active', on);
          x.setAttribute('aria-selected', on ? 'true' : 'false');
        });
      }
      chart.update('none');
    });
  });

  // Status line: live BTC price + position relative to channel
  var statusEl = document.getElementById('channelStatus');
  function fmtUSD(v){
    if(v >= 1e6) return '$' + (v/1e6).toFixed(2) + 'M';
    if(v >= 1000) return '$' + (v/1000).toFixed(1) + 'K';
    return '$' + Math.round(v).toLocaleString();
  }
  function updateStatus(currentPrice, isLive){
    if(!statusEl) return;
    var multiplier = currentPrice / todayPrice;
    // Shared vocabulary (positionLabel), so this line and the ribbon above it
    // name the same price the same way. Colour keeps the old regions: rust
    // below the floor, amber from trend up, gold past the upper band.
    var word = positionLabelForMultiple(multiplier);
    var col = multiplier < PL_FLOOR ? rust : multiplier >= PL_CEIL ? gold : multiplier >= 1 ? amber : '';
    var bandLabel = col ? '<span style="color:'+col+'">'+word+'</span>' : word;
    var src = isLive ? '' : ' <span style="color:var(--text-muted)">(' + todayPriceAsOf() + ')</span>';
    statusEl.innerHTML =
      '<strong>Today&rsquo;s bitcoin price:</strong> <span style="color:var(--amber)">' + fmtUSD(currentPrice) + '</span>' + src +
      ' &middot; <span style="color:var(--amber)">' + multiplier.toFixed(2) + '&times; trend</span>' +
      ' &middot; ' + bandLabel +
      ' <span style="color:var(--text-muted);margin-left:0.5rem">(Power Law trend = ' + fmtUSD(todayPrice) + ')</span>';
  }

  // Live BTC via the shared helper (one fetch + one consistent fallback
  // across every Power Law page, so the "Today" value can't disagree page
  // to page). Status-line rendering is unchanged. When the live price
  // arrives we also re-interpolate the historical-line gap-fill points
  // (and the trailing today point) so the white line and its tooltip
  // values converge on the live spot rather than the seeded TODAY_PRICE.
  fetchTodayPrice(function(price, source){
    updateStatus(price, source === 'live');
    if(source === 'live'){
      liveTodayPrice = price;
      var histDs = chart.data.datasets[3];
      if(histDs && histDs.data && histDs.data.length){
        var gap = todayD - lastPlX;
        for(var i = 0; i < histDs.data.length; i++){
          var pt = histDs.data[i];
          if(pt.x > lastPlX && pt.x <= todayD){
            var t = (pt.x - lastPlX) / gap;
            pt.y = lastPlY * (1 - t) + price * t;
          }
        }
        // update('resize') not 'none' — last-point mutation otherwise
        // leaves the element pixel cached at the seeded value
        // (STYLE_GUIDE §6.14).
        chart.update('resize');
      }
    }
  });
  // "Copy chart as image" button is attached declaratively via the
  // data-chart-copy attribute on .channel-chart-wrapper (see chart-copy.js).
})();


// ═══════ ROLLING OUT-OF-SAMPLE RECORD (#when-reliable) ═══════
// Added 2026-10-01 on JM's rulings (#116; measurement ROLLING_OOS_FITS_2026-09-23,
// scripts/measure-rolling-oos.js, whose method this mirrors exactly). One fit per
// quarter-end from 2012-Q1 to 2024-Q4, each the page's log-log OLS over PL_DATA
// [first .. cutoff]. Per fit: b; todayX = fitted trend / reference trend at the
// LAST SAMPLE; in4y = share of samples in the 4 years after the cutoff inside
// 0.42x–3.0x the fitted trend (null until 4 years have elapsed). Everything is
// computed at load, so the section and its three falsifiability tests stay
// current with each PL_DATA refresh; nothing here is a stored figure.
// The thresholds (0.42x for > 6 months; 0.68–1.24x; 80%) are FIXED as ruled on
// 2026-09-23 — never re-derive them from the data, or the tests stop being tests.
(function(){
  var cTop = document.getElementById('roosTodayChart');
  var cBot = document.getElementById('roosInChart');
  if(!cTop || !cBot || typeof Chart === 'undefined' || typeof PL_DATA === 'undefined') return;
  function $(id){ return document.getElementById(id); }

  var BAND_LO = 0.68, BAND_HI = 1.24, IN_MIN = 80, FLOOR = 0.42, CEIL = 3.0, FLOOR_RUN_DAYS = 182.6;
  var YEAR = 365.25, LAST = PL_DATA[PL_DATA.length-1][0];
  function dayOf(y, m){ return Math.floor((Date.UTC(y, m, 1)/1000 - GENESIS_TS)/86400); } // m 0-based
  function fit(cut){
    var sx=0,sy=0,sxy=0,sx2=0,n=0;
    for(var i=0;i<PL_DATA.length;i++){ var d=PL_DATA[i]; if(d[0]<=cut && d[1]>0){ var lx=Math.log(d[0]), ly=Math.log(d[1]); sx+=lx; sy+=ly; sxy+=lx*ly; sx2+=lx*lx; n++; } }
    var b=(n*sxy-sx*sy)/(n*sx2-sx*sx); return {a:Math.exp((sy-b*sx)/n), b:b, n:n};
  }
  function canon(d){ return PL_A * Math.pow(d, PL_B); }
  function dateStr(d, opt){ return new Date((GENESIS_TS + d*86400)*1000).toLocaleDateString('en-US', opt || {year:'numeric', month:'short', day:'numeric', timeZone:'UTC'}); }

  var rows = [];
  for(var y=2012; y<=2024; y++) for(var q=1; q<=4; q++){
    var cut = dayOf(q===4 ? y+1 : y, q===4 ? 0 : q*3), f = fit(cut);
    var tr = (function(f){ return function(d){ return f.a*Math.pow(d, f.b); }; })(f);
    var h4 = cut + 4*YEAR, inN=0, tot=0;
    if(h4 <= LAST){ for(var i=0;i<PL_DATA.length;i++){ var s=PL_DATA[i]; if(s[0]>cut && s[0]<=h4){ var m=s[1]/tr(s[0]); tot++; if(m>=FLOOR && m<=CEIL) inN++; } } }
    rows.push({ label:'Q'+q+' '+y, y:y, q:q, x:y + q/4, b:f.b, a:f.a, cut:cut, h4:h4, todayX: tr(LAST)/canon(LAST),
                in4y: (h4<=LAST && tot) ? Math.round(inN/tot*100) : null, modern: y >= 2016 });
  }
  var modern = rows.filter(function(r){ return r.modern; });
  var modernIn = modern.filter(function(r){ return r.in4y !== null; });
  var bMin = Math.min.apply(null, modern.map(function(r){return r.b;})), bMax = Math.max.apply(null, modern.map(function(r){return r.b;}));
  var tMin = Math.min.apply(null, modern.map(function(r){return r.todayX;})), tMax = Math.max.apply(null, modern.map(function(r){return r.todayX;}));
  var worst = modernIn.reduce(function(w, r){ return (!w || r.in4y < w.in4y) ? r : w; }, null);
  var inMax = Math.max.apply(null, modernIn.map(function(r){return r.in4y;}));
  var lastIn = rows.filter(function(r){ return r.in4y !== null; }).pop();

  if($('roosStableSummary')) $('roosStableSummary').innerHTML =
    'across all ' + modern.length + ' quarterly fits from 2016 to 2024, the exponent stayed between <strong>' + bMin.toFixed(2) + '</strong> and <strong>' + bMax.toFixed(2) +
    '</strong>, the trend each fit implies for today stayed between <strong>' + tMin.toFixed(2) + '&times;</strong> and <strong>' + tMax.toFixed(2) +
    '&times;</strong> the reference line, and every fit with four years of hindsight saw <strong>' + worst.in4y + '% to ' + inMax + '%</strong> of those years inside its own channel. A curve fitted in 2016, 2018 or 2020, on the data available then, drew nearly the line drawn today, and later prices stayed inside it.';
  if($('roosLastIn4y') && lastIn) $('roosLastIn4y').textContent = lastIn.label;

  // ── charts: two panels, one time axis (no dual y-scales) ──
  var GREY = 'rgba(150,140,130,0.75)', AMBER = 'rgba(224,148,34,0.95)';
  function col(r){ return r.modern ? AMBER : GREY; }
  var xScale = { type:'linear', min:2012, max:2025.25, offset:false, grid:{color:'rgba(255,255,255,0.04)'},
    ticks:{ color:'#877e6f', font:{size:10}, stepSize:1, maxRotation:0, autoSkip:false,
      callback:function(v){ var every = (this.chart && this.chart.width < 560) ? 4 : 2; return (v % every === 0) ? String(v) : ''; } } };
  // 2016 divider + label: era is shown by position and text, not colour alone
  var divider = { id:'roosDivider', afterDatasetsDraw:function(ch){
    var xs = ch.scales.x, ya = ch.chartArea, px = xs.getPixelForValue(2016), g = ch.ctx;
    g.save(); g.strokeStyle='rgba(255,255,255,0.18)'; g.setLineDash([3,4]); g.beginPath(); g.moveTo(px, ya.top); g.lineTo(px, ya.bottom); g.stroke();
    if(ch.canvas.id === 'roosTodayChart'){ g.setLineDash([]); g.fillStyle='#908880'; g.font='11px Inter, sans-serif';
      g.textAlign='right'; g.fillText('Before 2016', px-8, ya.top+14); g.textAlign='left'; g.fillText('2016 on', px+8, ya.top+14); }
    g.restore(); } };
  var tip = { backgroundColor:'rgba(10,9,8,0.95)', titleColor:'#f2eee8', bodyColor:'#d0c8c0', borderColor:'rgba(247,147,26,0.3)', borderWidth:1, padding:10, displayColors:false };
  function tipLines(r){
    return ['Exponent b: ' + r.b.toFixed(2), 'Trend today: ' + r.todayX.toFixed(2) + '× the reference line',
            'Next 4 years inside its channel: ' + (r.in4y===null ? 'not yet known' : r.in4y + '%')];
  }
  var Y_MAX = 16;
  lcsWhenNear(cTop, function(){ new Chart(cTop, {
    type:'line',
    data:{ datasets:[
      { label:'Stable range (0.68×–1.24×)', data:[{x:2016,y:BAND_HI},{x:2025.25,y:BAND_HI}], borderWidth:0, pointRadius:0, fill:'+1', backgroundColor:'rgba(111,191,115,0.10)' },
      { label:'_band_lo', data:[{x:2016,y:BAND_LO},{x:2025.25,y:BAND_LO}], borderWidth:0, pointRadius:0, fill:false },
      { label:'Reference line', data:[{x:2012,y:1},{x:2025.25,y:1}], borderColor:'rgba(255,255,255,0.22)', borderDash:[4,4], borderWidth:1, pointRadius:0, fill:false },
      { label:'Trend today implied by the fit', data: rows.map(function(r){ return {x:r.x, y:Math.min(r.todayX, Y_MAX), r:r}; }),
        borderColor:'rgba(224,148,34,0.35)', borderWidth:1.5, pointRadius:3.5, pointHoverRadius:6,
        pointBackgroundColor: rows.map(col), pointBorderColor:'#0a0908', pointBorderWidth:1,
        pointStyle: rows.map(function(r){ return r.todayX > Y_MAX ? 'triangle' : 'circle'; }), fill:false, tension:0 }
    ]},
    options:{ responsive:true, maintainAspectRatio:false, interaction:{mode:'nearest', axis:'x', intersect:false},
      scales:{ x: xScale, y:{ type:'logarithmic', min:0.3, max:Y_MAX, grid:{color:'rgba(255,255,255,0.04)'}, afterFit:function(ax){ ax.width = 44; },
        afterBuildTicks:function(ax){ ax.ticks = [0.5,1,2,4,8,16].map(function(v){ return {value:v}; }); },
        ticks:{ color:'#877e6f', font:{size:10}, callback:function(v){ return v+'×'; } } } },
      plugins:{ legend:{display:false}, tooltip: Object.assign({}, tip, { filter:function(it){ return it.datasetIndex===3; },
        callbacks:{ title:function(it){ return 'Fit made at the end of ' + it[0].raw.r.label; }, label:function(it){ return tipLines(it.raw.r); } } }) } },
    plugins:[divider]
  }); });
  var inRows = rows.filter(function(r){ return r.in4y !== null; });
  // Bars on a linear time axis need an explicit width: about half a quarter's
  // spacing, so they never touch at any width (updated on resize).
  function barW(w){ return Math.max(1.5, Math.min(7, (w || cBot.parentNode.clientWidth) / ((2025.25 - 2012) * 4) * 0.55)); }
  lcsWhenNear(cBot, function(){ new Chart(cBot, {
    type:'bar',
    data:{ datasets:[
      { label:'80% threshold', type:'line', data:[{x:2012,y:IN_MIN},{x:2025.25,y:IN_MIN}], borderColor:'rgba(255,255,255,0.3)', borderDash:[4,4], borderWidth:1, pointRadius:0, fill:false },
      { label:'Next 4 years inside the fit’s channel', data: inRows.map(function(r){ return {x:r.x, y:r.in4y, r:r}; }),
        backgroundColor: inRows.map(col), borderRadius:{topLeft:2, topRight:2}, barThickness:barW(), borderSkipped:'bottom' }
    ]},
    options:{ responsive:true, maintainAspectRatio:false, interaction:{mode:'nearest', axis:'x', intersect:false},
      onResize:function(ch, size){ ch.data.datasets[1].barThickness = barW(size.width); },
      scales:{ x: xScale, y:{ min:0, max:100, grid:{color:'rgba(255,255,255,0.04)'}, afterFit:function(ax){ ax.width = 44; }, ticks:{ color:'#877e6f', font:{size:10}, stepSize:25, callback:function(v){ return v+'%'; } } } },
      plugins:{ legend:{display:false}, tooltip: Object.assign({}, tip, { filter:function(it){ return it.datasetIndex===1; },
        callbacks:{ title:function(it){ return 'Fit made at the end of ' + it[0].raw.r.label; }, label:function(it){ return tipLines(it.raw.r); } } }) } },
    plugins:[divider]
  }); });

  // ── table view (year-end fits) ──
  var tb = document.querySelector('#roosTable tbody');
  if(tb) tb.innerHTML = rows.filter(function(r){ return r.q===4; }).map(function(r){
    return '<tr' + (r.modern ? '' : ' class="roos-pre"') + '><td>End of ' + r.y + '</td><td>' + r.b.toFixed(2) + '</td><td>' + r.todayX.toFixed(2) + '&times;</td><td>' + (r.in4y===null ? 'not yet' : r.in4y + '%') + '</td></tr>';
  }).join('');

  // ── the four tests' shared figures (read by the panel below and by roosQA) ──
  // (1) runs below the floor since 2016, measured in elapsed time between samples
  var s2016 = dayOf(2016, 0), runs = [], cur = null;
  for(var k=0;k<PL_DATA.length;k++){ var p=PL_DATA[k]; if(p[0] < s2016) continue;
    var m1 = p[1]/canon(p[0]);
    if(m1 < FLOOR){ if(!cur) cur = {a:p[0], b:p[0], min:m1, n:0}; cur.b = p[0]; cur.n++; cur.min = Math.min(cur.min, m1); }
    else if(cur){ runs.push(cur); cur = null; } }
  var open = cur; if(cur) runs.push(cur);
  var longest = runs.reduce(function(w, r){ return (!w || (r.b-r.a) > (w.b-w.a)) ? r : w; }, null);
  var floorBroken = runs.some(function(r){ return (r.b - r.a) > FLOOR_RUN_DAYS; });
  // (2) the full-record refit
  var full = fit(LAST), fullX = (full.a*Math.pow(LAST, full.b))/canon(LAST);

  // ═══ HOW THE POWER LAW IS HOLDING UP (#holding-up, 2026-12-17, JM) ═══
  // Six readings side by side, each drawn since 2016 against its own line.
  // Four are tests: the floor test (The Bitcoin Floor's tripwire, set
  // 2026-08-21) and this page's three above (set 2026-09-23). Two are
  // context: price against the floor, and R² of the whole record. JM's
  // framing: no reading is a verdict on the model; the case for it
  // strengthens or weakens by degrees. So:
  //  - no colour state by distance to a line (SITE_GUIDE §50): marks amber,
  //    lines dashed grey; only the four tests carry "Not met" / "Met", the
  //    words and colours JM ruled for them on 2026-12-17;
  //  - "At a flat $X" holds price at today's level from the last sample on,
  //    on the series' own 12-day step, so a date is arithmetic on a stated
  //    assumption, never a forecast; it compares how fast each reading moves.
  // Everything is computed here from PL_DATA, plus daily closes for the floor
  // test, so nothing is stored and nothing needs a refresh by hand.
  // The thresholds are FIXED, as above. TRIP_* MIRRORS the-bitcoin-floor.js
  // TRIPWIRE {depthPct:10, days:30} and its count (dailyRead): change both
  // or neither (TECH_DEBT: move the rule to a shared module).
  (function(){
    var woeEl = $('woe'); if(!woeEl) return;
    var TRIP_DEPTH = 0.9, TRIP_DAYS = 30, R2_LINE = 0.85, STEP = 12, HORIZON_D = 30*YEAR;
    var N = PL_DATA.length, KEYS = ['position','tripwire','floor','refit','channel','r2'];
    function tile(k){ return woeEl.querySelector('.woe-tile[data-reading="' + k + '"]'); }
    function q(t, cls){ return t.querySelector('.' + cls); }
    function nowDay(){ return (typeof TODAY_DAYS !== 'undefined') ? TODAY_DAYS : LAST; }
    function nowPx(){ return (typeof TODAY_PRICE !== 'undefined') ? TODAY_PRICE : PL_DATA[N-1][1]; }
    function usd(v){ return '$' + Math.round(v).toLocaleString('en-US'); }
    function flatUsd(P){ return usd(Math.round(P/10)*10); }
    function dDate(d){ return dateStr(d); }
    function dMonth(d){ return dateStr(d, {year:'numeric', month:'long', timeZone:'UTC'}); }
    function dYear(d){ return dateStr(d, {year:'numeric', timeZone:'UTC'}); }
    function isoDay(iso){ return (Date.parse(iso + 'T00:00:00Z')/1000 - GENESIS_TS)/86400; }
    function isoDate(iso, add){ return dateStr(isoDay(iso) + (add || 0)); }
    function days(n){ return n + (n === 1 ? ' day' : ' days'); }
    function listJoin(a){ return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length-1]; }
    function nearestIdx(day){ var b = 0; for(var i=1;i<N;i++) if(Math.abs(PL_DATA[i][0]-day) < Math.abs(PL_DATA[b][0]-day)) b = i; return b; }

    // Expanding fits from running sums: the fit through sample i is fit()
    // with cut = that sample's day, in O(1) (log-log OLS, natural logs).
    var cs = [], sx=0, sy=0, sxx=0, sxy=0, syy=0;
    for(var i=0;i<N;i++){ var lx=Math.log(PL_DATA[i][0]), ly=Math.log(PL_DATA[i][1]);
      sx+=lx; sy+=ly; sxx+=lx*lx; sxy+=lx*ly; syy+=ly*ly; cs.push([i+1, sx, sy, sxx, sxy, syy]); }
    function olsOf(c){ var n=c[0], Sxx=c[3]-c[1]*c[1]/n, Sxy=c[4]-c[1]*c[2]/n, Syy=c[5]-c[2]*c[2]/n, b=Sxy/Sxx;
      return { a: Math.exp((c[2]-b*c[1])/n), b: b, r2: b*Sxy/Syy }; }

    // Histories since 2016 (the past-fits test from 2020, when the first
    // 2016 fit had four years behind it), one point per sample.
    var H = { position:[], floor:[], refit:[], channel:[], r2:[] }, runA = null, s2020 = dayOf(2020, 0);
    function weakestAt(d){ var w = null; modern.forEach(function(r){ if(r.h4 <= d && r.in4y !== null && (w === null || r.in4y < w)) w = r.in4y; }); return w; }
    for(i=0;i<N;i++){ var d0 = PL_DATA[i][0]; if(d0 < s2016) continue;
      var mm = PL_DATA[i][1]/canon(d0), o = olsOf(cs[i]);
      if(mm < FLOOR){ if(runA === null) runA = d0; } else runA = null;
      H.position.push({x:d0, y:mm}); H.floor.push({x:d0, y: runA === null ? 0 : d0 - runA});
      H.refit.push({x:d0, y: o.a*Math.pow(d0, o.b)/canon(d0)}); H.r2.push({x:d0, y:o.r2});
      if(d0 >= s2020){ var w = weakestAt(d0); if(w !== null) H.channel.push({x:d0, y:w}); } }
    function histAt(arr, d){ for(var j=arr.length-1;j>=0;j--) if(arr[j].x <= d) return arr[j]; return null; }
    var recLow = PL_DATA.reduce(function(b, s){ var x = s[1]/canon(s[0]); return (!b || x < b.m) ? {m:x, d:s[0]} : b; }, null);

    // The floor test in the series too (as on The Bitcoin Floor): a run of
    // samples under the 10% line spanning more than 30 days since 2011.
    var firedSeries = false, tRun = 0, tPrev = null, d2011 = dayOf(2011, 0);
    for(i=0;i<N;i++){ var dd = PL_DATA[i][0], xx = PL_DATA[i][1]/canon(dd);
      if(xx < PL_FLOOR*TRIP_DEPTH){ tRun = tPrev === null ? 0 : tRun + (dd - tPrev); tPrev = dd; } else { tRun = 0; tPrev = null; }
      if(dd >= d2011 && tRun > TRIP_DAYS) firedSeries = true; }

    // Daily closes, as The Bitcoin Floor reads them (shared/daily-closes.js,
    // the same tolerances): the run of completed closes more than 10% below
    // that day's floor, counted forward so the chart has every day.
    var daily = { status:'loading', rows:null, provider:'' };
    function dailyRuns(){
      if(daily.status !== 'ok') return null;
      var out = [], run = 0;
      daily.rows.forEach(function(r){ run = (r.close < PL_FLOOR*canon(r.day)*TRIP_DEPTH) ? run + 1 : 0; out.push({x:r.day, y:run, iso:r.iso}); });
      return out;
    }

    // Price held flat at P from the last sample on, one sample every 12 days:
    // the first sample at which each trend reading reaches its line.
    function simulate(P){
      var c = cs[N-1].slice(), lyP = Math.log(P), res = { refit:null, r2:null, channel:null, channelRow:null };
      var wNow = worst ? worst.in4y : null;
      var st = modern.filter(function(r){ return r.h4 > LAST; }).map(function(r){
        var tot = 0, inN = 0;
        for(var j=0;j<N;j++){ var s = PL_DATA[j]; if(s[0] > r.cut && s[0] <= r.h4){ tot++; var x = s[1]/(r.a*Math.pow(s[0], r.b)); if(x >= FLOOR && x <= CEIL) inN++; } }
        return { r:r, tot:tot, inN:inN, done:false };
      });
      for(var k=1; k*STEP <= HORIZON_D; k++){
        var d = LAST + k*STEP, lx = Math.log(d);
        c[0]++; c[1] += lx; c[2] += lyP; c[3] += lx*lx; c[4] += lx*lyP; c[5] += lyP*lyP;
        var o = olsOf(c), x = o.a*Math.pow(d, o.b)/canon(d);
        if(res.refit === null && (x < BAND_LO || x > BAND_HI)) res.refit = d;
        if(res.r2 === null && o.r2 < R2_LINE) res.r2 = d;
        for(var j=0;j<st.length;j++){ var e = st[j]; if(e.done) continue;
          if(d > e.r.cut && d <= e.r.h4){ e.tot++; var xm = P/(e.r.a*Math.pow(d, e.r.b)); if(xm >= FLOOR && xm <= CEIL) e.inN++; }
          if(e.r.h4 <= d){ e.done = true; var pct = e.tot ? Math.round(e.inN/e.tot*100) : null;
            if(pct !== null && pct < IN_MIN && res.channel === null && (wNow === null || wNow >= IN_MIN)){ res.channel = d; res.channelRow = e.r; } } }
        if(res.refit !== null && res.r2 !== null && res.channel !== null) break;
      }
      return res;
    }

    // ── sparklines: one per tile, drawn at the tile's own width ──
    var sparks = {};
    function drawSpark(k){
      var S = sparks[k], t = tile(k); if(!t) return;
      var svg = q(t, 'woe-spark');
      if(!S || !S.pts.length){ svg.innerHTML = ''; return; }
      var W = Math.round(svg.getBoundingClientRect().width); if(!W) return;
      var Hh = 64, pl = 2, pr = 40, pt = 6, pb = 6, pts = S.pts;
      var x0 = pts[0].x, x1 = pts[pts.length-1].x; if(x1 === x0) x1 = x0 + 1;
      var tf = S.log ? Math.log : function(v){ return v; };
      var vals = pts.map(function(p){ return p.y; }).concat((S.lines || []).map(function(l){ return l.v; }));
      var tlo = tf(Math.min.apply(null, vals)), thi = tf(Math.max.apply(null, vals)), pad = (thi - tlo)*0.1 || 1;
      tlo -= pad; thi += pad;
      function X(x){ return pl + (x - x0)/(x1 - x0)*(W - pl - pr); }
      function Y(v){ return pt + (1 - (tf(v) - tlo)/(thi - tlo))*(Hh - pt - pb); }
      var h = '';
      if(S.band){ var yb = Y(S.band[1]); h += '<rect x="' + pl + '" y="' + yb.toFixed(1) + '" width="' + (W - pl - pr) + '" height="' + (Y(S.band[0]) - yb).toFixed(1) + '" fill="rgba(255,255,255,.05)"/>'; }
      (S.lines || []).forEach(function(l){ var y = Y(l.v).toFixed(1);
        h += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" stroke="#908880" stroke-width="1.5" stroke-dasharray="6 4"/>' +
             '<text x="' + (W - pr + 5) + '" y="' + (+y + 3.5).toFixed(1) + '" fill="#908880" font-size="10.5" font-family="Inter, sans-serif">' + l.label + '</text>'; });
      h += '<path d="' + pts.map(function(p, i){ return (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join('') +
           '" fill="none" stroke="#e09422" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
      var e = pts[pts.length-1];
      h += '<line class="woe-x" x1="0" x2="0" y1="' + pt + '" y2="' + (Hh - pb) + '" stroke="#908880" stroke-width="1" visibility="hidden"/>' +
           '<circle cx="' + X(e.x).toFixed(1) + '" cy="' + Y(e.y).toFixed(1) + '" r="4" fill="#e09422" stroke="#111110" stroke-width="2"/>' +
           '<circle class="woe-hov" cx="0" cy="0" r="4" fill="#e09422" stroke="#111110" stroke-width="2" visibility="hidden"/>';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('height', Hh);
      svg.innerHTML = h; svg.setAttribute('aria-label', S.aria);
      S.X = X; S.Y = Y; S.W = W; S.sel = null; q(t, 'woe-tip').style.display = 'none';
    }
    function hoverAt(k, idx){
      var S = sparks[k], t = tile(k); if(!S || !S.X || !t) return;
      var svg = q(t, 'woe-spark'), tip = q(t, 'woe-tip'), cx = svg.querySelector('.woe-x'), hv = svg.querySelector('.woe-hov');
      if(!cx || !hv) return;
      if(idx === null){ tip.style.display = 'none'; cx.setAttribute('visibility', 'hidden'); hv.setAttribute('visibility', 'hidden'); S.sel = null; return; }
      var p = S.pts[idx], x = S.X(p.x);
      cx.setAttribute('x1', x); cx.setAttribute('x2', x); cx.setAttribute('visibility', 'visible');
      hv.setAttribute('cx', x); hv.setAttribute('cy', S.Y(p.y)); hv.setAttribute('visibility', 'visible');
      tip.innerHTML = '<strong>' + S.fmt(p.y) + '</strong>' + S.when(p);
      tip.style.display = 'block';
      var half = tip.offsetWidth/2; tip.style.left = Math.max(half, Math.min(S.W - half, x)) + 'px';
      S.sel = idx;
    }
    KEYS.forEach(function(k){
      var t = tile(k); if(!t) return; var svg = q(t, 'woe-spark');
      function nearest(clientX){ var S = sparks[k], r = svg.getBoundingClientRect(), px = clientX - r.left, b = 0, bd = Infinity;
        S.pts.forEach(function(p, i){ var dd = Math.abs(S.X(p.x) - px); if(dd < bd){ bd = dd; b = i; } }); return b; }
      svg.addEventListener('pointermove', function(ev){ var S = sparks[k]; if(S && S.X) hoverAt(k, nearest(ev.clientX)); });
      svg.addEventListener('pointerleave', function(){ hoverAt(k, null); });
      svg.addEventListener('focus', function(){ var S = sparks[k]; if(S && S.X && S.pts.length) hoverAt(k, S.pts.length - 1); });
      svg.addEventListener('blur', function(){ hoverAt(k, null); });
      svg.addEventListener('keydown', function(ev){ var S = sparks[k]; if(!S || S.sel === null) return; var i = S.sel;
        if(ev.key === 'ArrowLeft') i = Math.max(0, i - 1); else if(ev.key === 'ArrowRight') i = Math.min(S.pts.length - 1, i + 1);
        else if(ev.key === 'Home') i = 0; else if(ev.key === 'End') i = S.pts.length - 1; else return;
        ev.preventDefault(); hoverAt(k, i); });
    });
    function whenSample(p){ return dDate(p.x); }

    function setTile(k, o){
      var t = tile(k); if(!t) return;
      t.classList.toggle('woe-met', !!o.met); t.classList.toggle('woe-context', !!o.context);
      q(t, 'woe-status').innerHTML = o.status || '';
      var v = q(t, 'woe-value'); v.innerHTML = o.value; v.classList.toggle('woe-words', !!o.words);
      q(t, 'woe-unit').innerHTML = o.unit || ''; q(t, 'woe-sub').innerHTML = o.sub || '';
      q(t, 'woe-delta').innerHTML = o.delta || ''; q(t, 'woe-flat').innerHTML = o.flat || '';
    }

    var last = {};   // the latest render's figures, for the tables and woeQA
    function render(){
      var P = nowPx(), d = nowDay(), m = P/canon(d), fl = PL_FLOOR*canon(d), sim = simulate(P), at = 'At a flat ' + flatUsd(P) + ': ';
      var iY = nearestIdx(LAST - YEAR), dY = PL_DATA[iY][0], tab = [], ev = [];

      // ── 1. price against the floor (context) ── by state: below / at / above
      var vs = (P/fl - 1)*100, st = m < PL_FLOOR ? 'below' : (m <= PL_FLOOR*1.01 + 1e-9 ? 'at' : 'above');
      var iP = nearestIdx(d - YEAR), dP = PL_DATA[iP][0], mP = PL_DATA[iP][1]/canon(dP), vsP = (mP/PL_FLOOR - 1)*100;
      var stP = mP < PL_FLOOR ? 'below' : (mP <= PL_FLOOR*1.01 + 1e-9 ? 'at' : 'above');
      function vsWords(v, s){ return s === 'at' ? 'at the floor' : Math.abs(v).toFixed(1) + '% ' + s + ' the floor'; }
      var posFlat;
      if(st === 'below' && m > recLow.m){ var dl = Math.pow(P/(recLow.m*PL_A), 1/PL_B);
        posFlat = at + 'passes the lowest multiple on record, ' + recLow.m.toFixed(2) + '&times; in ' + dMonth(recLow.d) + ', around ' + dDate(dl) + '.'; }
      else if(st === 'below'){ posFlat = 'Below the lowest multiple on record, ' + recLow.m.toFixed(2) + '&times; in ' + dMonth(recLow.d) + '.'; }
      else { posFlat = at + 'falls below the floor around ' + dDate(Math.pow(P/(PL_FLOOR*PL_A), 1/PL_B)) + '.'; }
      setTile('position', { status:'Context', context:true, words: st === 'at',
        value: st === 'at' ? 'At the floor' : Math.abs(vs).toFixed(1) + '%', unit: st === 'at' ? '' : st + ' the floor',
        sub: m.toFixed(2) + '&times; trend &middot; the floor is ' + usd(fl) + ' today',
        delta: 'A year ago: ' + vsWords(vsP, stP) + ', on ' + dDate(dP) + '.', flat: posFlat });
      sparks.position = { pts: H.position.concat(d > LAST ? [{x:d, y:m}] : []), log:true, lines:[{v:PL_FLOOR, label:'floor'}],
        fmt:function(v){ return v.toFixed(2) + '&times;'; }, when:function(p){ return p.x > LAST ? 'today' : dDate(p.x); },
        aria:'Price as a multiple of the trend since 2016, ' + H.position[0].y.toFixed(2) + '× to ' + m.toFixed(2) + '× today; the floor is 0.42×.' };
      tab.push(['Price against the floor', vsWords(vs, st) + ' (' + m.toFixed(2) + '&times;)', vsWords(vsP, stP), 'Context: the floor, 0.42&times;', posFlat.replace(at, '')]);

      // ── 2. the floor test (daily closes) ── by state: loading / failed / 0 / armed / met
      var dr = dailyRuns(), trLine = PL_FLOOR*canon(d)*TRIP_DEPTH, mYL = PL_DATA[iY][1]/canon(dY);
      var tripAgo = mYL >= PL_FLOOR*TRIP_DEPTH ? 'A year ago: 0 (the ' + dDate(dY) + ' sample was above the 10% line).' : 'A year ago, the ' + dDate(dY) + ' sample was more than 10% below the floor.';
      if(daily.status === 'loading'){
        setTile('tripwire', { status:'', value:'&hellip;', words:true, sub:'Reading daily closes&hellip;' });
        sparks.tripwire = null; tab.push(['The floor test', 'loading', '', 'More than 30 daily closes in a row, each more than 10% below the floor', '']);
        ev.push({ name:'the floor test', unknown:true, loading:true });
      } else if(!dr){
        setTile('tripwire', { status: firedSeries ? 'Met' : '', met: firedSeries, value:'&mdash;', words:true,
          sub:'The daily closes did not load, so the count cannot be shown here. <a href="/the-bitcoin-floor#the-tripwire">The Bitcoin Floor</a> reports it. Reload the page to try again.' });
        sparks.tripwire = null; tab.push(['The floor test', 'daily closes did not load', '', 'More than 30 daily closes in a row, each more than 10% below the floor', '']);
        ev.push({ name:'the floor test', unknown:true });
      } else {
        var lastRow = dr[dr.length-1], n = lastRow.y, since = n ? dr[dr.length-n].iso : null, fired = n > TRIP_DAYS, met = fired || firedSeries;
        var trFlat, trDay = null, trSub;
        if(fired){ trDay = isoDay(since) + TRIP_DAYS; trFlat = 'Met at the close of ' + isoDate(since, TRIP_DAYS) + '.'; }
        else if(P < trLine){ trDay = n ? isoDay(since) + TRIP_DAYS : isoDay(lastRow.iso) + 1 + TRIP_DAYS; trFlat = at + 'met at the close of ' + dDate(trDay) + '.'; }
        else { trDay = Math.ceil(Math.pow(P/(TRIP_DEPTH*PL_FLOOR*PL_A), 1/PL_B)) + TRIP_DAYS; trFlat = at + 'met around ' + dDate(trDay) + '.'; }
        if(fired) trSub = 'Daily closes in a row more than 10% below the floor, since ' + isoDate(since) + '. The line was passed at the close of ' + isoDate(since, TRIP_DAYS) + '.';
        else if(n) trSub = 'Daily closes in a row more than 10% below the floor, since ' + isoDate(since) + '.';
        else trSub = 'The latest close, ' + isoDate(lastRow.iso) + ', was not more than 10% below the floor.' + (firedSeries ? ' The test was met earlier in the record; <a href="/the-bitcoin-floor#the-tripwire">The Bitcoin Floor</a> has the history.' : '');
        setTile('tripwire', { status: met ? 'Met' : 'Not met', met: met, value: String(n), unit: fired ? (n === 1 ? 'day' : 'days') : 'of 30 days',
          sub: trSub, delta: tripAgo, flat: trFlat });
        sparks.tripwire = { pts: dr, lines:[{v:TRIP_DAYS, label:'30'}], fmt:function(v){ return days(v); }, when:function(p){ return isoDate(p.iso); },
          aria:'The floor test: closes in a row more than 10% below the floor, over the latest ' + dr.length + ' daily closes; ' + n + ' at the latest. Its line is more than 30.' };
        tab.push(['The floor test', n + (fired ? ' closes' : ' of 30'), (mYL >= PL_FLOOR*TRIP_DEPTH ? '0' : 'under the 10% line'), 'Over 30 daily closes in a row, each over 10% below the floor', trFlat.replace(at, '')]);
        ev.push(met ? { name:'the floor test', met:true, day: fired ? trDay : null } : { name:'the floor test', day:trDay, exact: P < trLine, edge:true });
        if(met) ev[ev.length-1].edge = true;
      }

      // ── 3. six months under the floor (the series) ── by state
      var runNow = open ? Math.round(open.b - open.a) : 0, runY = histAt(H.floor, dY), liveBelow = !open && m < FLOOR, flFlat, flDay = null;
      if(floorBroken){ flFlat = open && (open.b - open.a) > FLOOR_RUN_DAYS ? 'Met around ' + dDate(open.a + FLOOR_RUN_DAYS) + '.' : ''; }
      else if(open && m < FLOOR){ flDay = open.a + FLOOR_RUN_DAYS; flFlat = at + 'met around ' + dDate(flDay) + '.'; }
      else if(m < FLOOR){ flDay = LAST + STEP + FLOOR_RUN_DAYS; flFlat = at + 'met around ' + dDate(flDay) + '.'; }
      else { flDay = Math.pow(P/(FLOOR*PL_A), 1/PL_B) + FLOOR_RUN_DAYS; flFlat = at + 'met around ' + dDate(flDay) + '.'; }
      var flSub = open ? 'Under the floor since the ' + dDate(open.a) + ' sample; the latest is ' + dDate(LAST) + '.'
        : liveBelow ? 'Price is below the floor today, after the latest sample (' + dDate(LAST) + '). The series counts it from its next sample, and <a href="/the-bitcoin-floor#the-tripwire">The Bitcoin Floor</a> in daily closes.'
        : 'The latest sample, ' + dDate(LAST) + ', is above the floor.';
      if(floorBroken && !(open && (open.b - open.a) > FLOOR_RUN_DAYS)) flSub = 'Longest stretch since 2016: ' + days(Math.round(longest.b - longest.a)) + ', from ' + dDate(longest.a) + '. ' + flSub;
      setTile('floor', { status: floorBroken ? 'Met' : 'Not met', met: floorBroken, value: String(runNow), unit: floorBroken && open ? 'days' : 'of 183 days',
        sub: flSub, delta: 'A year ago: ' + days(runY ? Math.round(runY.y) : 0) + '.', flat: flFlat });
      sparks.floor = { pts: H.floor, lines:[{v:FLOOR_RUN_DAYS, label:'6 mo'}], fmt:function(v){ return days(Math.round(v)); }, when:whenSample,
        aria:'Six months under the floor: days in a row under the floor at each sample since 2016, ' + runNow + ' at the latest. Its line is more than 183 days.' };
      tab.push(['Six months under the floor', days(runNow), days(runY ? Math.round(runY.y) : 0), 'Over six months (183 days) under the floor', flFlat.replace(at, '')]);
      ev.push(floorBroken ? { name:'the six-month test', met:true, edge:true } : { name:'the six-month test', day:flDay, edge:true });

      // ── 4. a fresh fit against the reference line ──
      var inside = fullX >= BAND_LO && fullX <= BAND_HI, oY = olsOf(cs[iY]), refY = oY.a*Math.pow(dY, oY.b)/canon(dY);
      var rfFlat = !inside ? '' : sim.refit !== null ? at + 'leaves the range around ' + dMonth(sim.refit) + '.' : at + 'stays inside the range for at least 30 years.';
      setTile('refit', { status: inside ? 'Not met' : 'Met', met: !inside, value: fullX.toFixed(2) + '&times;', unit:'the reference line',
        sub:'A fit over every price through ' + dDate(LAST) + ' has a slope of ' + full.b.toFixed(2) + '; the reference line&rsquo;s is ' + PL_B.toFixed(2) + '.',
        delta:'A year ago: ' + refY.toFixed(2) + '&times;, on ' + dDate(dY) + '.', flat: rfFlat });
      sparks.refit = { pts: H.refit, band:[BAND_LO, BAND_HI], lines:[{v:BAND_LO, label:'0.68×'}, {v:BAND_HI, label:'1.24×'}],
        fmt:function(v){ return v.toFixed(2) + '&times;'; }, when:whenSample,
        aria:'A fresh fit against the reference line at each sample since 2016, ' + H.refit[0].y.toFixed(2) + '× to ' + fullX.toFixed(2) + '×. Its line is outside 0.68× to 1.24×.' };
      tab.push(['A fresh fit against the reference line', fullX.toFixed(2) + '&times;', refY.toFixed(2) + '&times;', 'Outside 0.68&times;&ndash;1.24&times;', rfFlat.replace(at, '')]);
      ev.push(!inside ? { name:'the refit test', met:true } : { name:'the refit test', day: sim.refit, month:true });

      // ── 5. past fits against what came after ──
      var chOk = worst.in4y >= IN_MIN, chY = weakestAt(dY);
      // The test's fits end at 2024-Q4, so it cannot change once the last of
      // them has four years behind it: say when that is, not "30 years".
      var lastH4 = Math.max.apply(null, modern.map(function(r){ return r.h4; }));
      var chFlat = !chOk ? '' : sim.channel !== null ? at + 'met around ' + dMonth(sim.channel) + ', when the fit made at the end of ' + sim.channelRow.label + ' completes its four years.'
        : at + 'not met. The last of these fits completes its four years in ' + dMonth(lastH4) + ', and the test is fixed from then on.';
      setTile('channel', { status: chOk ? 'Not met' : 'Met', met: !chOk, value: worst.in4y + '%', unit:'inside its own channel',
        sub:'The weakest of the ' + modernIn.length + ' fits made since 2016 with four years behind them: the one made at the end of ' + worst.label + '.',
        delta:'A year ago: ' + (chY === null ? 'no fit had four years behind it' : chY + '%') + '.', flat: chFlat });
      sparks.channel = { pts: H.channel, lines:[{v:IN_MIN, label:'80%'}], fmt:function(v){ return v + '%'; }, when:whenSample,
        aria:'Past fits against what came after: the weakest share inside its own channel at each sample since 2020, ' + worst.in4y + '% at the latest. Its line is under 80%.' };
      tab.push(['Past fits against what came after', worst.in4y + '%', chY === null ? '&mdash;' : chY + '%', 'Under 80%, for any fit made since 2016', chFlat.replace(at, '')]);
      ev.push(!chOk ? { name:'the past-fits test', met:true } : { name:'the past-fits test', day: sim.channel, month:true, never: 'not at all, as its last fit completes its four years in ' + dMonth(lastH4) });

      // ── 6. R² (context) ──
      var r2 = olsOf(cs[N-1]).r2, r2Y = oY.r2;
      var r2Flat = r2 < R2_LINE ? 'Below 0.85 now.' : sim.r2 !== null ? at + 'falls below 0.85 around ' + dMonth(sim.r2) + '.' : at + 'stays above 0.85 for at least 30 years.';
      setTile('r2', { status:'Context', context:true, value: r2.toFixed(3), unit:'',
        sub:'One line over every sample since ' + dMonth(PL_DATA[0][0]) + ', on log-log axes.',
        delta: r2Y.toFixed(3) === r2.toFixed(3) ? 'A year ago: the same, to three decimals.' : 'A year ago: ' + r2Y.toFixed(3) + ', on ' + dDate(dY) + '.', flat: r2Flat });
      sparks.r2 = { pts: H.r2, lines:[{v:R2_LINE, label:'0.85'}], fmt:function(v){ return v.toFixed(3); }, when:whenSample,
        aria:'R² of one line through every sample, at each sample since 2016, ' + H.r2[0].y.toFixed(3) + ' to ' + r2.toFixed(3) + '. The suggested line is 0.85.' };
      tab.push(['R&sup2;', r2.toFixed(3), r2Y.toFixed(3), 'Context: 0.85, as Fred Krueger suggests', r2Flat.replace(at, '')]);

      // ── the lead: when each test would be met at a flat price ── by state
      var metNames = ev.filter(function(e){ return e.met; }).map(function(e){ return e.name; });
      var unknown = ev.filter(function(e){ return e.unknown; }).map(function(e){ return e.name; });
      var rest = ev.filter(function(e){ return !e.met && !e.unknown; }).sort(function(a, b){ return (a.day === null ? Infinity : a.day) - (b.day === null ? Infinity : b.day); });
      function when(e){ return e.day === null ? (e.never || 'not within 30 years') : e.exact ? 'at the close of ' + dDate(e.day) : 'around ' + (e.month ? dMonth(e.day) : dDate(e.day)); }
      var lead = '', iff = 'If bitcoin&rsquo;s price stayed at ' + flatUsd(P) + ' from here, ';
      if(metNames.length) lead += (metNames.length === 4 ? 'All four tests are met: ' : 'Already met: ') + listJoin(metNames) + '. ';
      if(rest.length === 1){ lead += iff + rest[0].name + ' would be met ' + when(rest[0]) + '. '; }
      else if(rest.length){
        lead += iff + (metNames.length || unknown.length ? 'the other ' + ['', 'one', 'two', 'three', 'four'][rest.length] + ' tests' : 'the four tests') +
          ' would be met at different times' + (rest.some(function(e){ return e.day === null; }) ? ', or not at all' : '') + ': ' + listJoin(rest.map(function(e){ return e.name + ' ' + when(e); })) + '. ';
        var edgeD = ev.filter(function(e){ return e.edge; }), trendD = ev.filter(function(e){ return !e.edge && !e.unknown; });
        var edgeMax = Math.max.apply(null, edgeD.map(function(e){ return e.met ? -Infinity : (e.day === null || e.unknown ? Infinity : e.day); }));
        var trendMin = Math.min.apply(null, trendD.map(function(e){ return e.met ? -Infinity : (e.day === null ? Infinity : e.day); }));
        if(edgeD.length === 2 && edgeMax < trendMin) lead += 'The two tests about the floor come before the two about the trend itself. ';
      }
      lead += r2 < R2_LINE ? 'R&sup2; is already below 0.85. ' : sim.r2 !== null ? 'R&sup2; would stay above 0.85 until about ' + dYear(sim.r2) + '. ' : 'R&sup2; would stay above 0.85 for at least 30 years. ';
      if(rest.length) lead += 'A flat price is an assumption for comparing how fast each reading moves, not a forecast.';
      if(unknown.length) lead += ev.some(function(e){ return e.loading; }) ? ' The floor test&rsquo;s daily count is loading.'
        : ' The floor test&rsquo;s daily count did not load here; <a href="/the-bitcoin-floor#the-tripwire">The Bitcoin Floor</a> reports it.';
      $('woeLead').innerHTML = lead;

      // ── the note and the table view ──
      $('woeNote').innerHTML = 'Computed in your browser from the site&rsquo;s price series, a sample about every 12 days through ' + dDate(LAST) +
        (daily.status === 'ok' ? ', and for the floor test from daily closes (' + daily.provider + ' BTC-USD, UTC, through ' + isoDate(daily.rows[daily.rows.length-1].iso) + ')' : '') +
        '. The floor test&rsquo;s line was set on August 21, 2026, the other three on September 23, 2026. &ldquo;At a flat price&rdquo; holds bitcoin&rsquo;s price at today&rsquo;s level from the latest sample on, so its multiple of the trend keeps falling as the trend rises. Charts: each reading since 2016 (the floor test: the latest daily closes); dashed, its line.';
      var th = $('woeFlatTh'); if(th) th.textContent = 'At a flat ' + flatUsd(P).replace(/&[^;]+;/g, '');
      var tb = document.querySelector('#woeTable tbody');
      if(tb) tb.innerHTML = tab.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('');
      var yb = document.querySelector('#woeYears tbody');
      if(yb){ var yrs = [], seen = {};
        for(var j=H.position.length-1;j>=0;j--){ var yy = new Date((GENESIS_TS + H.position[j].x*86400)*1000).getUTCFullYear(); if(!seen[yy]){ seen[yy] = 1; yrs.unshift(j); } }
        yb.innerHTML = yrs.map(function(j){ var x = H.position[j].x, ch = histAt(H.channel, x);
          return '<tr><td>' + dDate(x) + '</td><td>' + H.position[j].y.toFixed(2) + '&times;</td><td>' + Math.round(H.floor[j].y) + '</td><td>' + H.refit[j].y.toFixed(2) + '&times;</td><td>' + (ch ? ch.y + '%' : '&mdash;') + '</td><td>' + H.r2[j].y.toFixed(3) + '</td></tr>'; }).join(''); }

      KEYS.forEach(drawSpark);
      last = { P:P, sim:sim, m:m, r2:r2, ev:ev, lead:lead };
    }

    var raf = null;
    function redraw(){ if(raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(function(){ KEYS.forEach(drawSpark); }); }
    if(typeof ResizeObserver !== 'undefined') new ResizeObserver(redraw).observe(woeEl); else window.addEventListener('resize', redraw);
    render();
    if(typeof DailyCloses !== 'undefined'){
      DailyCloses.load({ minRows:35, maxAgeDays:3 }, function(res){
        daily = res.status === 'ok' ? { status:'ok', rows:res.rows, provider:res.provider } : { status:'failed', rows:null, provider:'' };
        render(); });
    } else { daily.status = 'failed'; render(); }
    if(typeof fetchTodayPrice === 'function'){ fetchTodayPrice(function(){ render(); }); }

    // Console check: the panel against the tests' own figures and an
    // independent two-pass fit. woeQA() → { ok, checks, readings }.
    window.woeQA = function(){
      var checks = [];
      function ck(name, ok){ checks.push([name, !!ok]); }
      var o = olsOf(cs[N-1]);
      ck('refit: running sums = fit() at the last sample', Math.abs(o.a*Math.pow(LAST, o.b)/canon(LAST) - fullX) < 1e-9);
      var n = 0, mx = 0, my = 0; PL_DATA.forEach(function(s){ n++; mx += Math.log(s[0]); my += Math.log(s[1]); }); mx /= n; my /= n;
      var Sxx = 0, Sxy = 0, Syy = 0; PL_DATA.forEach(function(s){ var a = Math.log(s[0]) - mx, b = Math.log(s[1]) - my; Sxx += a*a; Sxy += a*b; Syy += b*b; });
      ck('R²: running sums = two-pass OLS', Math.abs((Sxy*Sxy/(Sxx*Syy)) - o.r2) < 1e-9);
      ck('refit history ends at the test figure', Math.abs(H.refit[H.refit.length-1].y - fullX) < 1e-12);
      ck('six-month history ends at the open run', Math.abs(H.floor[H.floor.length-1].y - (open ? open.b - open.a : 0)) < 1e-9);
      ck('past-fits history ends at the test figure', H.channel.length && H.channel[H.channel.length-1].y === worst.in4y);
      var tChan = tile('channel'); ck('past-fits tile shows the test figure', q(tChan, 'woe-value').textContent === worst.in4y + '%');
      var tRef = tile('refit'); ck('refit tile shows the test figure', q(tRef, 'woe-value').textContent === fullX.toFixed(2) + '×');
      var s = last.sim; ck('flat dates fall after the latest sample', [s.refit, s.r2, s.channel].every(function(v){ return v === null || v > LAST; }));
      ck('status words: tests Not met/Met, context tiles Context', KEYS.every(function(k){ var t = tile(k), w = q(t, 'woe-status').textContent;
        return (k === 'position' || k === 'r2') ? w === 'Context' : (w === 'Met' || w === 'Not met' || (k === 'tripwire' && daily.status !== 'ok')); }));
      ck('every tile has a figure', KEYS.every(function(k){ var v = q(tile(k), 'woe-value').textContent; return v && v !== '—' || (k === 'tripwire' && daily.status !== 'ok'); }));
      if(daily.status === 'ok'){ var rows = daily.rows, back = 0;
        for(var j=rows.length-1;j>=0;j--){ if(rows[j].close < PL_FLOOR*canon(rows[j].day)*TRIP_DEPTH) back++; else break; }
        var dr = dailyRuns(); ck('floor test: forward count = The Bitcoin Floor’s backward count', dr[dr.length-1].y === back); }
      ck('sparklines drawn', KEYS.every(function(k){ var svg = q(tile(k), 'woe-spark'); return !sparks[k] || svg.querySelector('path'); }));
      return { ok: checks.every(function(c){ return c[1]; }), checks: checks,
        readings: { price: last.P, multiple: +last.m.toFixed(4), refit: +fullX.toFixed(4), slope: +full.b.toFixed(4), weakest: worst.in4y, weakestFit: worst.label,
          openRunDays: open ? open.b - open.a : 0, r2: +last.r2.toFixed(5), daily: daily.status,
          flat: { refit: s.refit && dDate(s.refit), r2: s.r2 && dDate(s.r2), channel: s.channel && dDate(s.channel), channelFit: s.channelRow && s.channelRow.label } } };
    };
  })();

  // ── "reads richer" note: live price against the reference line and a fresh fit ──
  function renderRicher(){
    var box = $('roosRicher'); if(!box) return;
    var d = (typeof TODAY_DAYS !== 'undefined') ? TODAY_DAYS : LAST, px = (typeof TODAY_PRICE !== 'undefined') ? TODAY_PRICE : PL_DATA[PL_DATA.length-1][1];
    var refitT = full.a*Math.pow(d, full.b), canonT = canon(d);
    function put(cls, v){ var e = box.querySelector('.' + cls); if(e) e.innerHTML = v; }
    put('roos-r-date', dateStr(LAST));
    put('roos-r-b', full.b.toFixed(2));
    put('roos-r-pct', Math.round((1 - refitT/canonT)*100) + '%');
    put('roos-r-refit', (px/refitT).toFixed(2) + '&times;');
    put('roos-r-canon', (px/canonT).toFixed(2) + '&times;');
  }
  renderRicher();
  if(typeof fetchTodayPrice === 'function'){ fetchTodayPrice(function(){ renderRicher(); }); }

  // QA hook (?qa): the figures the measurement script prints, for parity checks.
  try{ if(/[?&]qa\b/.test(location.search)) window.roosQA = { rows:rows, bRange:[bMin,bMax], todayRange:[tMin,tMax], worst:worst, fullB:full.b, fullX:fullX, floorRuns:runs }; }catch(e){}
})();


// ═══════ THE SPIKE RECORD (2026-10-11) ═══════
// Bitcoin's Spikes owns the record (shared/spike-record.js): each cycle's
// spike above trend and its low after the price high, on the modern set
// (2011 onward). This page reads it for the Volatility Compression list, the
// cycle lows beside it, and the share of time above the upper band in the
// projection note, so the figures match Spikes and follow the data. Was a
// typed list (8x, 4-5x, 2.5x) that matched neither the site's record nor
// itself. The HTML carries the 2026-10-11 values as first paint.
(function(){
  var SR = window.SpikeRecord;
  if (!SR || typeof SR.record !== 'function') return;
  function x(m){ return (m >= 10 ? m.toFixed(0) : m.toFixed(1)) + '\u00d7'; }
  var R = SR.record();
  var peaks = document.getElementById('plVcPeaks');
  if (peaks && R.length) {
    peaks.innerHTML = R.map(function(r, i){
      return r.y + ': ' + (i === 0 ? 'peaked at about ' : (r.spikeM >= 10 ? 'about ' : '')) +
        '<strong>' + x(r.spikeM) + '</strong>' + (i === 0 ? ' trend' : '') + (r.open ? ' so far' : '') + '.';
    }).join('<br>');
  }
  var lows = SR.cycleLows();
  if (lows.length) {

    /* The open cycle is reported apart from the completed ones (2026-12-17).
       Folding it into the range made the sentence read "every cycle's low
       landed between 0.26x and 0.56x, close to the floor" once the December
       2026 samples were in. Enumerated by state (STYLE_GUIDE 12). */
    var done = lows.filter(function(l){ return !l.open; }), openLow = lows.filter(function(l){ return l.open; })[0] || null;
    if (!done.length) { done = lows; openLow = null; }
    var ms = done.map(function(l){ return l.m; }), doneMin = Math.min.apply(null, ms), doneMax = Math.max.apply(null, ms);
    var rangeEl = document.getElementById('plVcLowRange'), lowsEl = document.getElementById('plVcLows'), openEl = document.getElementById('plVcLowsOpen');
    if (rangeEl) rangeEl.textContent = doneMin.toFixed(2) + '\u00d7 and ' + doneMax.toFixed(2) + '\u00d7';
    if (lowsEl) {
      var parts = done.map(function(l){ return l.m.toFixed(2) + '\u00d7 (' + l.y + ')'; });
      lowsEl.textContent = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0];
    }
    var openBelow = !!openLow && +openLow.m.toFixed(2) < +doneMin.toFixed(2);
    if (openEl) openEl.innerHTML = !openLow ? '' :
      openBelow ? ' This cycle&rsquo;s low so far, ' + openLow.m.toFixed(2) + '&times; (' + openLow.y + ') in the site&rsquo;s sampled series, is below all of them.' :
      +openLow.m.toFixed(2) > +doneMax.toFixed(2) ? ' This cycle&rsquo;s low so far is ' + openLow.m.toFixed(2) + '&times; (' + openLow.y + '), above that zone, and the cycle is still open.' :
      ' This cycle&rsquo;s low so far is ' + openLow.m.toFixed(2) + '&times; (' + openLow.y + '), inside that zone.';
    /* Live clause (2026-11-21). The lows come from the ~12-day series, which
       ends at its last monthly append, so on 2026-11-21 this list read "0.42×
       so far (2026)" with price at 0.36×. When today's price is under every
       low in the list, the sentence says so; the clause clears itself when it
       stops being true. The series catches up at the monthly refresh. */
    var minLow = Math.min.apply(null, lows.map(function(l){ return l.m; }));
    var liveLows = function(){
      var el = document.getElementById('plVcLowsLive'); if (!el) return;
      var m = (typeof TODAY_PRICE === 'number' && typeof TODAY_DAYS === 'number') ? TODAY_PRICE / plPrice(TODAY_DAYS) : NaN;
      var under = +m.toFixed(2) < +minLow.toFixed(2);
      el.innerHTML = !under ? '' : openBelow ? ' Price today is lower still, at ' + m.toFixed(2) + '&times; trend.'
        : ' Price is below all of them today, at ' + m.toFixed(2) + '&times; trend, so this cycle&rsquo;s low is already under that zone.';
    };
    liveLows();
    if (typeof fetchTodayPrice === 'function') fetchTodayPrice(function(){ liveLows(); });
  }
  var above = document.getElementById('plBandAbovePct');
  if (above && typeof PL_CEIL === 'number') {
    var S = SR.series(), up = 0, tot = 0;
    for (var i = 0; i < S.length - 1; i++) { var sp = S[i + 1].d - S[i].d; tot += sp; if (S[i].m >= PL_CEIL) up += sp; }
    if (tot > 0) above.textContent = Math.round(100 * up / tot) + '%';
  }
})();
