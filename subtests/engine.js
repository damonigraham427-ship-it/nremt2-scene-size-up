/* Scene Size-up subtest engine. One test.html for every section/view:
   test.html?section=<slug>&view=test|missed|correct (the section map
   below is the 26 sections from sections.json, 695 questions).
   Answers: SAME key as the Scene mainline, original Q numbers, so
   answered progress carries over both ways. Bullets: SAME comment key,
   NEW additive entry keys 'subtest-<slug>-<view>:<Q>', fresh ts on every
   save (Tier 1 epoch filter); old index:/missed:/correct: bullets are
   neither read nor shown here, so they cannot resurface. */
var SubtestEngine = (function () {
  'use strict';
  var KEY = 'nremt2-state-v2-scene-size-up';
  var COMMENT_KEY = 'nremt2-comments-scene-size-up';
  var BEACON_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScYrlXlf78Ba9O72MuGe3WTfD0zzgCr5krczguU8C_8BpbS9g/formResponse';
  var BEACON_SUBJECT = 'Scene Size-up';

  var SECTIONS = [{"slug":"scene-size-up-and-mechanism","name":"Scene Size-up and Mechanism of Injury","scope":"Size-up order and phases, patient count and hidden patients, resources, emergency moves, DCAP-BTLS, and significant mechanism of injury.","questions":[125,126,175,176,177,178,429,431,441,457,472,494,504,517,549,551,577,588,606,609,616,635,646,666,675,678]},{"slug":"violence-weapons-and-crowds","name":"Violence, Weapons, and Crowds","scope":"Staging for police, shooters and weapons, aggressive people and crowds, exit routes, and when to withdraw.","questions":[122,123,416,423,434,437,468,469,482,491,495,502,520,522,530,550,563,587,592,611,612,653,655,683,690,695]},{"slug":"roadway-and-electrical-hazards","name":"Roadway and Electrical Hazards","scope":"Traffic positioning and crash scenes, ice and railroads, downed lines and energized water or vehicles, and lightning.","questions":[124,186,187,188,189,414,432,451,459,473,476,479,496,507,529,534,545,546,556,558,570,578,582,602,607,608,630,649,659,667]},{"slug":"fire-collapse-water-and-access","name":"Fire, Collapse, Water, and Access Hazards","scope":"Structure fire and collapse, low-head dams and water rescue, unstable loads, animals, terrain, and difficult access.","questions":[49,50,51,127,421,424,430,453,461,462,464,467,493,501,505,506,508,514,515,521,525,553,567,572,596,622,629,633,682,688]},{"slug":"hazmat-identification-ppe-and-scenes","name":"Hazmat Identification, PPE, and Scenes","scope":"Placards and the nine classes, PPE levels A-D, hot/warm/cold zones, containers, and staging and resources at chemical scenes.","questions":[83,84,85,86,87,88,140,141,142,397,398,399,400,404,408,419,439,442,443,448,452,490,492,513,531,533,547,580,586,589,619,627,636,644,656,662,681,687,694]},{"slug":"carbon-monoxide-and-flammable-gas","name":"Carbon Monoxide and Flammable Gas","scope":"CO binding and false pulse-oximeter readings, generators and smoke, and natural-gas, propane, and fuel-leak scenes.","questions":[26,68,69,70,77,114,115,119,401,420,450,455,483,541,564,614,623,632,654,670,691,692]},{"slug":"chemical-asphyxiants-h2s-and-cyanide","name":"Chemical Asphyxiants: H2S and Cyanide","scope":"Hydrogen sulfide and hydrogen cyanide mechanisms, odor traps, chemical suicide and fire gases, simple asphyxiants, and Cyanokit.","questions":[19,20,21,22,23,24,25,27,28,71,72,73,74,75,76,78,79,336,337,338,341,353,406,436]},{"slug":"nerve-agents-and-antidotes","name":"Nerve Agents and Antidotes","scope":"Acetylcholinesterase and cholinergic signs, sarin/tabun/VX, aging, atropine, pralidoxime, DuoDote and Mark 1.","questions":[99,100,101,102,103,104,105,160,161,170,327,328,329,340,343,344,345,346,347,348,349,350,351,352,354,466,648]},{"slug":"other-wmd-agents-and-radiation","name":"Other WMD Agents and Radiation","scope":"Pulmonary/choking and vesicant agents, biological and radiological timing, and alpha, beta, gamma, and X-ray radiation.","questions":[106,162,163,164,165,166,167,168,169,171,172,330,331,332,333,334,335,339,342,413,532,543,579,645,660]},{"slug":"fever-droplets-and-airborne-infection","name":"Fever, Droplets, and Airborne Infection","scope":"Fever physiology, droplet versus airborne spread, masks and N95 use, outbreaks, TB, measles, and chickenpox.","questions":[29,30,31,32,33,34,35,36,80,81,82,409,415,440,463,560,569,571,574,594,631,638,669,684]},{"slug":"standard-precautions-and-ppe-sequence","name":"Standard Precautions and PPE Sequence","scope":"Gloves and splash protection, hand hygiene, donning and doffing order, and contaminated waste.","questions":[190,191,192,193,359,360,361,362,435,447,449,485,511,516,557,617,637,643,652,686,689]},{"slug":"hepatitis-and-bloodborne-exposure","name":"Hepatitis and Bloodborne Exposure","scope":"Hepatitis A-E routes and liver injury, vaccines, jaundice, needlesticks, and blood exposure.","questions":[227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,528,598,600]},{"slug":"start-triage-method","name":"START Triage Method","scope":"Walking patients first, the RPM sequence, one airway attempt for apneic adults, Black tags, and category order.","questions":[52,53,54,143,144,173,174,179,184,185,323,326,426,427,470,484,535,540,548,554,593,640]},{"slug":"triage-tags-and-transport-priority","name":"Triage Tags and Transport Priority","scope":"Applying breathing, perfusion, and mental-status checks to patients, plus Red/Yellow choices and who transports first.","questions":[47,121,180,181,182,183,321,322,324,325,410,417,418,486,488,489,497,518,552,555,566,573,583,585,625,634,639,668,671]},{"slug":"salt-jumpstart-and-threat","name":"SALT, JumpSTART, and THREAT","scope":"SALT global sorting and brief lifesaving interventions, pediatric JumpSTART and rescue breaths, and the THREAT sequence.","questions":[48,89,90,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,355,356,357,358,412,460,510,597,610,650,657]},{"slug":"mci-command-and-resources","name":"MCI Command and Resources","scope":"Declaring an MCI, incident command and triage-officer roles, early reports, patient counts at scale, and requesting resources.","questions":[107,407,411,438,444,445,454,471,475,480,498,503,524,526,544,581,584,595,626,651,673,680]},{"slug":"vital-signs-stability-and-reassessment","name":"Vital Signs, Stability, and Reassessment","scope":"Cardiac output and pressure basics, breathing control, stable versus unstable patients, trends, intervals, and handoff.","questions":[45,46,145,146,147,148,149,150,151,152,157,158,159,318,319,320,538,542,559,561,575,642]},{"slug":"pulse-and-blood-pressure-measurement","name":"Pulse and Blood Pressure Measurement","scope":"Irregular pulse and atrial fibrillation counts, pulse deficit, Korotkoff sounds, and manual and palpated blood pressure.","questions":[206,207,208,209,210,211,212,213,214,215,216,266,267,268,269,270,271,272,273,274,275,276,277,591,603]},{"slug":"pulse-oximetry-and-oxygenation","name":"Pulse Oximetry and Oxygenation","scope":"How the oximeter reads hemoglobin, perfusion and nail-polish failures, alternate sites, cyanosis, and oxygen choices.","questions":[116,117,118,120,153,154,155,156,293,294,295,296,297,298,299,300,301,302,303,304,305,402,487,527,613,620,621,664]},{"slug":"history-and-medical-red-flags","name":"History and Medical Red Flags","scope":"OPQRST and SAMPLE, stroke scale and onset, overdose clues, and small medical/environmental clusters: snakebite, altitude, heat, and cold.","questions":[113,194,195,196,197,198,202,203,204,205,422,433,446,456,458,477,478,512,519,562,568,576,624,658,661,672,679,685]},{"slug":"12-lead-ecg-and-chest-pain","name":"12-Lead ECG and Chest Pain","scope":"Conduction and lead landmarks, electrode contact and artifact, EMT scope in acquiring/transmitting, angina, and cardiac compromise.","questions":[108,109,110,111,112,128,129,130,131,132,133,134,135,136,137,138,139,199,200,201,425,474,499,500,523,565,604,618,647]},{"slug":"shock-and-perfusion","name":"Shock and Perfusion","scope":"Compensation and decompensation, hidden bleeding, lactate and breathing response, skin signs, and worsening vital-sign trends.","questions":[37,38,39,40,41,42,43,44,55,66,217,218,219,220,221,222,223,224,225,226,405,481,536,537,590,599,628]},{"slug":"life-threatening-trauma-injuries","name":"Life-Threatening Trauma Injuries","scope":"Head injury and intracranial pressure, tension pneumothorax, tamponade and JVD, spinal/neurogenic shock, chest findings, and critical burns.","questions":[56,57,58,59,60,61,62,63,64,65,67,91,92,93,94,95,96,97,98,428,465,641,665,676]},{"slug":"heart-failure-and-copd","name":"Heart Failure and COPD","scope":"Pulmonary edema, crackles and JVD in heart failure, bronchitis and emphysema, CO2 retention, and the 88-92% oxygen target.","questions":[306,307,308,309,310,311,312,313,314,315,316,317,363,364,365,366,367,368,369,370,371,372,373,374,375,376,509,615,663]},{"slug":"hypoglycemia","name":"Hypoglycemia","scope":"Counterregulatory hormones and brain fuel failure, adrenergic signs, insulin-food mismatch, oral glucose, and the swallow/airway gate.","questions":[1,2,3,4,5,6,7,8,9,10,11,18,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,403,539,601,605,693]},{"slug":"diabetes-dka-and-glucose-meter","name":"Diabetes, DKA, and the Glucose Meter","scope":"Type 1 diabetes, fingerstick technique, osmotic diuresis, ketones and fruity breath, Kussmaul breathing, and DKA transport.","questions":[12,13,14,15,16,17,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,674,677]}];

  /* ---- pure logic (unit-tested in Node with fixture entries only) ---- */
  function classify(saved) {
    if (!saved || !saved.judged) return 'unanswered';
    return saved.correct ? 'correct' : 'missed';
  }
  function viewShows(view, saved) {
    var c = classify(saved);
    return view === 'index' ? c === 'unanswered' : c === view;
  }
  function counts(nums, questionsState) {
    var out = { total: nums.length, unanswered: 0, missed: 0, correct: 0 };
    nums.forEach(function (n) { out[classify(questionsState[String(n)])]++; });
    return out;
  }
  /* Merge rule matching the existing Scene pages: a judged entry beats
     an unjudged one, otherwise the in-memory entry wins, and entries
     present on only one side are kept. Consequence: deleting a question
     here would be undone by the merge -- which is why there is no reset. */
  function betterQuestion(mine, theirs) {
    if (!theirs) return mine;
    if (!mine) return theirs;
    if (theirs.judged && !mine.judged) return theirs;
    return mine;
  }
  function mergeQuestions(mine, theirs) {
    var out = {}, keys = {};
    Object.keys(mine || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(theirs || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(keys).forEach(function (k) {
      var v = betterQuestion((mine || {})[k], (theirs || {})[k]);
      if (v) out[k] = v;
    });
    return out;
  }
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var s = {};
    a.forEach(function (x) { s[x] = true; });
    return b.every(function (x) { return s[x]; });
  }
  function sameArray(a, b) {
    return !!a && !!b && a.length === b.length &&
      a.every(function (x, i) { return x === b[i]; });
  }
  function judgePicked(q, picked) {
    if (q.kind === 'regular') return sameSet(picked, q.correctLetters);
    if (q.kind === 'build-list') return sameArray(picked, q.answerOrder);
    return q.rows.every(function (r, i) { return picked[i] === r.answer; });
  }
  function pickedComplete(q, picked) {
    if (q.kind === 'regular') return picked.length > 0;
    if (q.kind === 'build-list') return picked.length === q.options.length;
    return q.rows.every(function (r, i) { return !!picked[i]; });
  }
  /* One colon only: Tier 1 splits a comment key at the FIRST colon into
     page + qnum, so the page part carries the section and the qnum part
     stays the plain original question number. */
  function commentPage(slug, view) { return 'subtest-' + slug + '-' + view; }
  function commentEntryKey(slug, view, num) { return commentPage(slug, view) + ':' + num; }
  function makeCommentEntry(slug, view, num, text, now) {
    return { text: text, ts: now, section: slug, qnum: Number(num), view: view };
  }
  function bulletItems(entry) {
    var text = typeof entry === 'string' ? entry : (entry && entry.text ? entry.text : '');
    return text.split(/\r?\n/).map(function (l) { return l.trim(); })
      .filter(function (l) { return l.length > 0; });
  }

  /* URL routing. The public view name is 'test'; the internal view stays
     'index', so bullet entry keys keep their original shape
     ('subtest-<slug>-index:<Q>') and Tier 1 reads them unchanged. */
  function sectionUrl(slug, viewParam) {
    return 'test.html?section=' + encodeURIComponent(slug) +
      '&view=' + encodeURIComponent(viewParam);
  }
  function resolveRoute(search) {
    var params = new URLSearchParams(search || '');
    var slug = params.get('section') || '';
    var viewParam = params.get('view') || 'test';
    var views = { test: 'index', missed: 'missed', correct: 'correct' };
    var section = null;
    SECTIONS.forEach(function (s) { if (s.slug === slug) section = s; });
    if (!section) return { error: 'unknown-section', slug: slug };
    if (!Object.prototype.hasOwnProperty.call(views, viewParam)) {
      return { error: 'unknown-view', slug: slug, section: section };
    }
    return { section: section, view: views[viewParam], viewParam: viewParam };
  }

  var api = { KEY: KEY, COMMENT_KEY: COMMENT_KEY, SECTIONS: SECTIONS,
    sectionUrl: sectionUrl, resolveRoute: resolveRoute, classify: classify,
    viewShows: viewShows, counts: counts, betterQuestion: betterQuestion,
    mergeQuestions: mergeQuestions, judgePicked: judgePicked,
    pickedComplete: pickedComplete, commentPage: commentPage,
    commentEntryKey: commentEntryKey, makeCommentEntry: makeCommentEntry,
    bulletItems: bulletItems };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return api;

  /* ---- browser ---- */
  var config = window.SUBTEST || {};
  var route = config.page === 'test'
    ? resolveRoute(window.location && window.location.search) : null;
  var view = (route && route.view) || 'index';
  var section = (route && !route.error) ? route.section : null;

  function readStored() {
    try {
      var p = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (p && typeof p === 'object') return { questions: p.questions || {}, scrollY: p.scrollY || 0 };
    } catch (e) {}
    return { questions: {}, scrollY: 0 };
  }
  var state = readStored();
  function save() {
    var stored = readStored();
    /* scrollY belongs to the mainline page: always keep the stored one. */
    var merged = { questions: mergeQuestions(state.questions, stored.questions),
                   scrollY: stored.scrollY };
    state = merged;
    try { localStorage.setItem(KEY, JSON.stringify(merged)); } catch (e) {}
  }
  function record(num, picked, judged, correct) {
    state.questions[String(num)] =
      { picked: picked.slice(), judged: !!judged, correct: !!correct };
    save(); updateCount();
  }
  function countText(c) {
    return c.total + ' questions \u00b7 ' + c.unanswered + ' unanswered \u00b7 ' +
      c.missed + ' incorrect \u00b7 ' + c.correct + ' correct';
  }
  function updateCount() {
    var el = document.getElementById('count');
    if (el && section) el.textContent = countText(counts(section.questions, state.questions));
  }

  /* Bullets (BULLET-SPEC box + Submit). Every add/remove/Submit stamps a
     fresh ts so the Tier 1 epoch/reset filter sees only new bullets. */
  function readComments() {
    try {
      var p = JSON.parse(localStorage.getItem(COMMENT_KEY) || '{}');
      return (p && typeof p === 'object' && !Array.isArray(p)) ? p : {};
    } catch (e) { return {}; }
  }
  function saveComment(num, text) {
    var all = readComments();
    var k = commentEntryKey(section.slug, view, num);
    if (text && text.trim()) all[k] = makeCommentEntry(section.slug, view, num, text, Date.now());
    else delete all[k];
    try { localStorage.setItem(COMMENT_KEY, JSON.stringify(all)); } catch (e) {}
  }
  function beaconComment(num, text, card, action) {
    try {
      var s = card ? card.querySelector('.stem') : null;
      var p = new URLSearchParams();
      p.set('entry.219176494', BEACON_SUBJECT);
      p.set('entry.1287257947', commentPage(section.slug, view));
      p.set('entry.1912735562', String(num));
      p.set('entry.2063218730', s ? s.textContent.replace(/^Q\d+\.\s*/, '') : '');
      p.set('entry.1152892490', text);
      p.set('entry.1649403813', action || (text && text.trim() ? 'save' : 'delete'));
      fetch(BEACON_URL, { method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: p.toString() }).catch(function () {});
    } catch (e) {}
  }
  function buildCommentBox(num) {
    var box = document.createElement('div'); box.className = 'comment-box';
    var lab = document.createElement('label'); lab.className = 'comment-label';
    lab.textContent = 'Words / items to review:';
    var list = document.createElement('ul'); list.className = 'comment-bullets';
    var row = document.createElement('div'); row.className = 'comment-row';
    var input = document.createElement('input');
    input.type = 'text'; input.className = 'comment-input';
    input.placeholder = "Type a word or item you don't know";
    input.setAttribute('aria-label', 'Word or item to review for Q' + num);
    var addBtn = document.createElement('button');
    addBtn.type = 'button'; addBtn.className = 'comment-add-btn'; addBtn.textContent = 'Add';
    var submitBtn = document.createElement('button');
    submitBtn.type = 'button'; submitBtn.className = 'comment-submit-btn';
    submitBtn.textContent = 'Submit';
    var status = document.createElement('div');
    status.className = 'comment-status'; status.setAttribute('aria-live', 'polite');
    var timer = null;
    function showStatus(m) {
      status.textContent = m;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { status.textContent = ''; }, 4000);
    }
    function items() {
      return bulletItems(readComments()[commentEntryKey(section.slug, view, num)]);
    }
    function render() {
      list.textContent = '';
      items().forEach(function (item) {
        var li = document.createElement('li');
        var span = document.createElement('span'); span.textContent = item;
        var rem = document.createElement('button');
        rem.type = 'button'; rem.className = 'bullet-remove'; rem.textContent = '\u2715';
        rem.setAttribute('aria-label', 'Remove ' + item);
        rem.addEventListener('click', function () {
          var arr = items(), i = arr.indexOf(item);
          if (i !== -1) arr.splice(i, 1);
          saveComment(num, arr.join('\n'));
          beaconComment(num, arr.join('\n'), box.parentNode);
          render();
        });
        li.appendChild(span); li.appendChild(rem); list.appendChild(li);
      });
    }
    function add() {
      var v = input.value.trim();
      if (!v) return;
      var arr = items(); arr.push(v);
      saveComment(num, arr.join('\n'));
      beaconComment(num, arr.join('\n'), box.parentNode);
      input.value = ''; render();
    }
    addBtn.addEventListener('click', add);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
    submitBtn.addEventListener('click', function () {
      var arr = items();
      if (!arr.length) { showStatus('Add a bullet first.'); return; }
      saveComment(num, arr.join('\n')); /* fresh ts on Submit too */
      beaconComment(num, arr.join('\n'), box.parentNode, 'submit');
      showStatus('Submitted \u2713');
    });
    row.appendChild(input); row.appendChild(addBtn); row.appendChild(submitBtn);
    box.appendChild(lab); box.appendChild(list); box.appendChild(row);
    box.appendChild(status); render();
    return box;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function button(cls, text) { var b = el('button', cls, text); b.type = 'button'; return b; }

  /* One card. Modes: index = answer (partial picks saved), missed = redo
     from blank and STAY in place when judged (sorting applies next load),
     correct = locked with the teaching Point shown. No hint field exists
     in the source; the Point is the teaching text, as on the live pages. */
  function buildCard(q) {
    var saved = state.questions[String(q.num)] || null;
    var locked = view === 'correct';
    var judged = locked;
    var picked = (view === 'missed' || !saved || !saved.picked) ? [] : saved.picked.slice();
    var d = el('article', 'question'); d.id = 'q' + q.num;
    d.appendChild(el('p', 'stem', 'Q' + q.num + '. ' + q.stem));
    if (q.kind !== 'regular') {
      d.appendChild(el('p', 'format-kind',
        { 'options-table': 'Options table', 'build-list': 'Build list',
          'drag-drop-label': 'Drag and drop - label',
          'drag-drop': 'Drag and drop' }[q.kind]));
    }
    var wrap = el('div'); d.appendChild(wrap);
    var feedback = el('p', 'feedback'); feedback.hidden = true; d.appendChild(feedback);
    var point = null;
    if (q.point) {
      point = el('p', 'point');
      point.appendChild(el('span', 'label', 'Point: '));
      point.appendChild(document.createTextNode(q.point));
      point.hidden = !locked; d.appendChild(point);
    }
    function finish() {
      if (judged || !pickedComplete(q, picked)) return;
      judged = true;
      var ok = judgePicked(q, picked);
      record(q.num, picked, true, ok);
      feedback.textContent = ok ? 'Correct' : 'Incorrect';
      feedback.classList.add(ok ? 'correct' : 'wrong');
      feedback.hidden = false;
      if (point) point.hidden = false;
      renderAnswers(); /* stays in place, judged styling, never removed */
    }
    function partial() { if (view === 'index') record(q.num, picked, false, false); }
    var checkBtn = null;
    function addCheck() {
      if (locked) return;
      checkBtn = button('check-btn', 'Check answer');
      checkBtn.disabled = judged;
      checkBtn.addEventListener('click', finish);
      wrap.appendChild(checkBtn);
    }
    function renderAnswers() {
      wrap.textContent = '';
      if (q.kind === 'regular') {
        var box = el('div', 'choices');
        q.choices.forEach(function (c) {
          var b = button('choice', c.letter + '. ' + c.text);
          var isKey = q.correctLetters.indexOf(c.letter) >= 0;
          var isPicked = picked.indexOf(c.letter) >= 0;
          if (judged) {
            if (isKey && isPicked) b.classList.add('correct');
            else if (isPicked) b.classList.add('wrong');
            else if (isKey) b.classList.add('missed');
            b.disabled = true;
          } else if (isPicked) b.classList.add('selected');
          b.addEventListener('click', function () {
            if (judged) return;
            if (q.isMulti) {
              var i = picked.indexOf(c.letter);
              if (i >= 0) picked.splice(i, 1); else picked.push(c.letter);
              partial(); renderAnswers();
            } else { picked = [c.letter]; finish(); }
          });
          box.appendChild(b);
        });
        wrap.appendChild(box);
        if (q.isMulti) addCheck();
      } else if (q.kind === 'options-table' || q.kind === 'drag-drop-label') {
        q.rows.forEach(function (row, i) {
          var rowEl = el('div', 'format-row');
          rowEl.appendChild(el('p', null, row.text));
          var opts = el('div', 'format-opts');
          q.columns.forEach(function (col) {
            var b = button('choice format-opt', col);
            var shown = locked ? row.answer : picked[i];
            if (judged) {
              if (col === row.answer) b.classList.add('correct');
              if (col === shown && shown !== row.answer) b.classList.add('wrong');
              b.disabled = true;
            } else if (picked[i] === col) b.classList.add('selected');
            b.addEventListener('click', function () {
              if (judged) return;
              picked[i] = col; partial(); renderAnswers();
            });
            opts.appendChild(b);
          });
          rowEl.appendChild(opts); wrap.appendChild(rowEl);
        });
        addCheck();
      } else if (q.kind === 'build-list') {
        var shownList = locked ? q.answerOrder : picked;
        if (!judged) {
          wrap.appendChild(el('p', 'format-label', 'Options:'));
          var pool = el('div', 'format-pool');
          q.options.forEach(function (o) {
            if (picked.indexOf(o) >= 0) return;
            var b = button('format-chip', o);
            b.addEventListener('click', function () {
              picked.push(o); partial(); renderAnswers();
            });
            pool.appendChild(b);
          });
          wrap.appendChild(pool);
        }
        wrap.appendChild(el('p', 'format-label', locked ? 'Correct order:' : 'Your list:'));
        var list = el('ol', 'your-list');
        shownList.forEach(function (o, idx) {
          var li = el('li');
          var b = button('format-chip', (idx + 1) + '. ' + o);
          if (judged) {
            b.classList.add(o === q.answerOrder[idx] ? 'correct' : 'wrong');
            b.disabled = true;
          }
          b.addEventListener('click', function () {
            if (judged) return;
            picked.splice(idx, 1); partial(); renderAnswers();
          });
          li.appendChild(b); list.appendChild(li);
        });
        wrap.appendChild(list);
        if (judged && !locked && !sameArray(picked, q.answerOrder)) {
          wrap.appendChild(el('p', 'correct-answer',
            'Correct order: ' + q.answerOrder.join(' \u2192 ')));
        }
        addCheck();
      } else { /* drag-drop: tap an item, then tap its target */
        if (picked.length !== q.rows.length) {
          picked = q.rows.map(function (r, i) { return picked[i] || null; });
        }
        var selected = buildCard._sel === q.num ? buildCard._selIdx : -1;
        if (!judged) {
          wrap.appendChild(el('p', 'format-label', 'Items:'));
          var pool2 = el('div', 'format-pool');
          q.rows.forEach(function (item, i) {
            if (picked[i]) return;
            var b = button('format-chip', item.text);
            if (selected === i) b.classList.add('selected');
            b.addEventListener('click', function () {
              buildCard._sel = q.num;
              buildCard._selIdx = selected === i ? -1 : i;
              renderAnswers();
            });
            pool2.appendChild(b);
          });
          wrap.appendChild(pool2);
        }
        wrap.appendChild(el('p', 'format-label', 'Targets:'));
        var targets = el('div', 'format-targets');
        q.columns.forEach(function (target) {
          var boxEl = el('div', 'format-box');
          boxEl.appendChild(el('h3', null, target));
          q.rows.forEach(function (item, i) {
            var place = locked ? item.answer : picked[i];
            if (place !== target) return;
            var b = button('format-chip', item.text);
            if (judged) {
              b.classList.add(place === item.answer ? 'correct' : 'wrong');
              b.disabled = true;
            }
            b.addEventListener('click', function () {
              if (judged) return;
              picked[i] = null; partial(); renderAnswers();
            });
            boxEl.appendChild(b);
          });
          boxEl.addEventListener('click', function (e) {
            if (judged || selected < 0) return;
            if (e.target !== boxEl && e.target.tagName !== 'H3') return;
            picked[selected] = target;
            buildCard._selIdx = -1; partial(); renderAnswers();
          });
          targets.appendChild(boxEl);
        });
        wrap.appendChild(targets);
        if (judged && !locked && !judgePicked(q, picked)) {
          wrap.appendChild(el('p', 'correct-answer', 'Correct placements: ' +
            q.rows.map(function (r) { return r.text + ' - ' + r.answer; }).join('; ')));
        }
        addCheck();
      }
    }
    renderAnswers();
    d.appendChild(buildCommentBox(q.num)); /* usable in every view */
    return d;
  }

  function boot() {
    if (config.page === 'index') { /* Scene index */
      var host = document.getElementById('sections');
      SECTIONS.forEach(function (s) {
        var row = el('section', 'section-row');
        row.appendChild(el('h2', null, s.name));
        if (s.scope) row.appendChild(el('p', 'scope', s.scope));
        row.appendChild(el('p', null, countText(counts(s.questions, state.questions))));
        var nav = el('nav');
        [[sectionUrl(s.slug, 'test'), 'Test'],
         [sectionUrl(s.slug, 'missed'), 'Incorrect'],
         [sectionUrl(s.slug, 'correct'), 'Correct']].forEach(function (pair) {
          var a = el('a', null, pair[1]); a.href = pair[0]; nav.appendChild(a);
        });
        row.appendChild(nav); host.appendChild(row);
      });
      return;
    }
    var wrap = document.getElementById('questions');
    if (!section) { /* unknown section (or view): say so, link back */
      var badTitle = document.getElementById('title');
      if (badTitle) badTitle.textContent = 'Subtest not found';
      document.title = 'Subtest not found \u2014 Scene Size-up';
      wrap.appendChild(el('p', null, route && route.error === 'unknown-view'
        ? 'That subtest view does not exist. Use Test, Incorrect, or Correct.'
        : 'That subtest does not exist. Pick one from the Scene subtests list.'));
      var backP = el('p');
      var backA = el('a', null, '\u2190 Scene subtests');
      backA.href = 'index.html'; backP.appendChild(backA); wrap.appendChild(backP);
      return;
    }
    var viewLabel = { index: 'Test', missed: 'Incorrect', correct: 'Correct' }[view];
    document.title = section.name + ' \u2014 ' + viewLabel + ' \u2014 Scene Size-up';
    var titleEl = document.getElementById('title');
    if (titleEl) titleEl.textContent = section.name + ' \u2014 ' + viewLabel;
    var navEl = document.getElementById('section-nav');
    if (navEl) {
      [['index.html', '\u2190 Scene subtests'],
       [sectionUrl(section.slug, 'test'), 'Test'],
       [sectionUrl(section.slug, 'missed'), 'Incorrect'],
       [sectionUrl(section.slug, 'correct'), 'Correct']].forEach(function (pair) {
        var a = el('a', null, pair[1]); a.href = pair[0]; navEl.appendChild(a);
      });
    }
    var shown = 0;
    section.questions.forEach(function (n) {
      var q = (window.SCENE_QUESTIONS || {})[String(n)];
      if (q && viewShows(view, state.questions[String(n)])) {
        wrap.appendChild(buildCard(q)); shown++;
      }
    });
    if (!shown) {
      wrap.appendChild(el('p', null, view === 'index' ? 'Nothing unanswered here.'
        : view === 'missed' ? 'No incorrect questions yet.' : 'No correct answers yet.'));
    }
    updateCount();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  return api;
})();
