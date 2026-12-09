// Scene Size-up and Safety — Mainline Science — per-subject cloud sync.
//
// Local storage key: 'nremt2-state-v2-scene-size-up-science' (this test only).
// Local comments key: 'nremt2-comments-scene-size-up-science' (this test only).
// Cloud copy: Firestore, document users/{uid}, field `state`, under the
// per-subject key 'nremt2:scene-size-up-science'. Same Firebase project and the
// same Google sign-in flow as the master portal (exams/sync.js), so the
// owner's existing Google sign-in covers this portal too. Comments sync
// through the same document and field, under the per-subject key
// 'nremt2:scene-size-up-science-comments'.
//
// Merge rule (pull on load): per question, a judged answer beats an
// unjudged one; otherwise the local answer wins and the cloud copy only
// fills in questions not answered locally. An empty/missing answer never
// beats a stored one. Scroll position is local-first: the local scrollY
// wins when it is greater than 0, otherwise the cloud scrollY is used.
// Scroll position is also pushed to the cloud as part of the stored
// state (it is part of the same stored shape), so it restores on another
// browser; answers are what the merge protects.
// Comments merge rule (pull on load): per entry, the larger ts wins;
// an entry present on only one side is kept. A deleted comment is pushed
// as an absent entry, so the next push removes it from the cloud copy.
//
// Push: after a judged answer (any write to the local key) the state is
// pushed to Firestore, debounced by 1200 ms, as in the master portal.
// A write to the comments key pushes the comments the same way, in the
// same debounced push as the state.
//
// This portal renders its questions from localStorage at load, so when
// a pull actually changes the local state the page reloads once, in that
// load only, so the merged answers are displayed on that load. The reload
// never happens when the merged state is identical to the local state,
// and never after the user has already answered a question in that load
// (those merged answers are still saved locally and show on the next
// load). The same reload applies when a pull changes the local comments,
// so a restored comment is displayed on that load.
(function () {
  'use strict';
  var LOCAL_KEY = 'nremt2-state-v2-scene-size-up-science';
  var CLOUD_KEY = 'nremt2:scene-size-up-science';
  var COMMENTS_LOCAL_KEY = 'nremt2-comments-scene-size-up-science';
  var COMMENTS_CLOUD_KEY = 'nremt2:scene-size-up-science-comments';
  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyBzbTvEvQqGYWPMu8EPQr4SPk_rWZhvsEA',
    authDomain: 'exams-sync.firebaseapp.com',
    projectId: 'exams-sync',
    storageBucket: 'exams-sync.firebasestorage.app',
    messagingSenderId: '534075148283',
    appId: '1:534075148283:web:8d7d1110bbd561dcc0ed5e'
  };
  var SDK_VERSION = '10.12.2';
  var PUSH_DELAY_MS = 1200;

  var db = null;
  var auth = null;
  var user = null;
  var firebaseReady = false;
  var pushTimer = null;
  var pushPending = false;
  var reloadDone = false;
  var localWrites = 0;
  var nativeSetItem = localStorage.setItem.bind(localStorage);

  // ---- Sync bar (same shape as the master portal) ----
  var bar = document.createElement('div');
  bar.className = 'sync-bar';
  var statusEl = document.createElement('span');
  statusEl.id = 'sync-status';
  statusEl.textContent = 'Sync: off — your data is on this device only';
  var btn = document.createElement('button');
  btn.id = 'sync-btn';
  btn.type = 'button';
  btn.textContent = 'Sign in to sync';
  bar.appendChild(statusEl);
  bar.appendChild(btn);
  if (document.body) {
    document.body.insertBefore(bar, document.body.firstChild);
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      document.body.insertBefore(bar, document.body.firstChild);
    });
  }
  function setStatus(text) { statusEl.textContent = text; }
  function syncedLabel() {
    return 'Synced ✓ · ' + (user && user.email ? user.email : 'signed in');
  }

  // ---- Local state helpers ----
  function readLocal() {
    try {
      var raw = localStorage.getItem(LOCAL_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object') {
        return { questions: parsed.questions || {}, scrollY: parsed.scrollY || 0 };
      }
    } catch (err) {}
    return { questions: {}, scrollY: 0 };
  }
  function betterQuestion(mine, theirs) {
    if (!theirs) return mine;
    if (!mine) return theirs;
    var mineJudged = !!(mine && mine.judged);
    var theirsJudged = !!(theirs && theirs.judged);
    if (theirsJudged && !mineJudged) return theirs;
    return mine;
  }
  function mergeStates(local, remote) {
    var merged = { questions: {}, scrollY: 0 };
    var keys = {};
    Object.keys(local.questions || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(remote.questions || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(keys).forEach(function (k) {
      merged.questions[k] = betterQuestion(local.questions[k], remote.questions[k]);
    });
    merged.scrollY = (local.scrollY > 0) ? local.scrollY : (remote.scrollY || 0);
    return merged;
  }
  function sameState(a, b) {
    return JSON.stringify(a || null) === JSON.stringify(b || null);
  }

  // ---- Local comments helpers ----
  // Shape: { "<page>:<qnum>": { text: "...", ts: <epoch ms> } }
  function readLocalComments() {
    try {
      var raw = localStorage.getItem(COMMENTS_LOCAL_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    } catch (err) {}
    return {};
  }
  function commentTs(entry) {
    var ts = (entry && typeof entry === 'object') ? Number(entry.ts) : NaN;
    return isFinite(ts) ? ts : 0;
  }
  function betterComment(mine, theirs) {
    if (!theirs) return mine;
    if (!mine) return theirs;
    return commentTs(theirs) > commentTs(mine) ? theirs : mine;
  }
  function mergeComments(local, remote) {
    var merged = {};
    var keys = {};
    Object.keys(local || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(remote || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(keys).forEach(function (k) {
      merged[k] = betterComment(local[k], remote[k]);
    });
    return merged;
  }
  function sameComments(a, b) {
    return JSON.stringify(a || null) === JSON.stringify(b || null);
  }

  // ---- Push (debounced, like the master portal) ----
  function schedulePush() {
    if (!user || !db) { pushPending = true; return; }
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(pushCloud, PUSH_DELAY_MS);
  }
  function pushCloud() {
    if (!user || !db) return;
    var state = readLocal();
    var comments = readLocalComments();
    var data = { updatedAt: Date.now(), state: {} };
    data.state[CLOUD_KEY] = state;
    data.state[COMMENTS_CLOUD_KEY] = comments;
    setStatus('Saving…');
    db.collection('users').doc(user.uid).set(data, { merge: true }).then(function () {
      setStatus(syncedLabel());
    }).catch(function () {
      setStatus('Sync error — will retry');
    });
  }
  function pushMerged(merged, mergedComments) {
    if (!user || !db) return;
    var data = { updatedAt: Date.now(), state: {} };
    data.state[CLOUD_KEY] = merged;
    data.state[COMMENTS_CLOUD_KEY] = mergedComments;
    db.collection('users').doc(user.uid).set(data, { merge: true }).then(function () {
      setStatus(syncedLabel());
    }).catch(function () {
      setStatus('Sync error — will retry');
    });
  }

  // Intercept writes to the local keys so judged answers and comments
  // push to the cloud. Installed immediately, before Firebase loads,
  // so no answer or comment is missed.
  localStorage.setItem = function (key, value) {
    nativeSetItem(key, value);
    if (key === LOCAL_KEY || key === COMMENTS_LOCAL_KEY) {
      localWrites++;
      schedulePush();
    }
  };

  // ---- Pull on sign-in ----
  function pullCloud() {
    if (!user || !db) return;
    setStatus('Syncing…');
    db.collection('users').doc(user.uid).get().then(function (snap) {
      if (!snap.exists) {
        setStatus(syncedLabel());
        schedulePush();
        return;
      }
      var remoteAll = (snap.data() || {}).state || {};
      var remote = (remoteAll[CLOUD_KEY] && typeof remoteAll[CLOUD_KEY] === 'object')
        ? remoteAll[CLOUD_KEY] : { questions: {}, scrollY: 0 };
      var remoteComments = (remoteAll[COMMENTS_CLOUD_KEY] && typeof remoteAll[COMMENTS_CLOUD_KEY] === 'object')
        ? remoteAll[COMMENTS_CLOUD_KEY] : {};
      var local = readLocal();
      var merged = mergeStates(local, remote);
      var localComments = readLocalComments();
      var mergedComments = mergeComments(localComments, remoteComments);
      var mergedNoScroll = Object.assign({}, merged); delete mergedNoScroll.scrollY;
    var localNoScroll = Object.assign({}, local); delete localNoScroll.scrollY;
    var changedLocal = !sameState(mergedNoScroll, localNoScroll) || !sameComments(mergedComments, localComments);
      var changedRemote = !sameState(merged, remote) || !sameComments(mergedComments, remoteComments);
      if (changedLocal) {
        nativeSetItem(LOCAL_KEY, JSON.stringify(merged));
        nativeSetItem(COMMENTS_LOCAL_KEY, JSON.stringify(mergedComments));
        if (!reloadDone && localWrites === 0) {
          reloadDone = true;
      }
      }
      if (changedRemote) pushMerged(merged, mergedComments);
      else setStatus(syncedLabel());
    }).catch(function () {
      setStatus('Sync error — will retry');
    });
  }

  // ---- Firebase (same project and sign-in flow as the master portal) ----
  function loadFirebaseScripts(done) {
    if (window.firebase && window.firebase.apps && window.firebase.apps.length) { done(); return; }
    var base = 'https://www.gstatic.com/firebasejs/' + SDK_VERSION + '/firebase-';
    var files = ['app-compat.js', 'auth-compat.js', 'firestore-compat.js'];
    var i = 0;
    function next() {
      if (i >= files.length) { done(); return; }
      var s = document.createElement('script');
      s.src = base + files[i++];
      s.onload = next;
      s.onerror = function () { setStatus('Sync unavailable (offline)'); };
      document.head.appendChild(s);
    }
    next();
  }
  function initFirebase() {
    try {
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      auth = firebase.auth();
      db = firebase.firestore();
      firebaseReady = true;
      auth.onAuthStateChanged(function (u) {
        user = u;
        if (u) {
          btn.textContent = 'Sign out';
          pullCloud();
          if (pushPending) { pushPending = false; schedulePush(); }
        } else {
          btn.textContent = 'Sign in to sync';
          setStatus('Sync: off — your data is on this device only');
        }
      });
    } catch (err) {
      setStatus('Sync unavailable');
    }
  }
  btn.addEventListener('click', function () {
    if (!firebaseReady || !auth) { setStatus('Sync is still loading…'); return; }
    if (user) { auth.signOut(); return; }
    var provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider).catch(function (err) {
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request')) {
        auth.signInWithRedirect(provider);
      } else {
        setStatus('Sync sign-in failed — try again');
      }
    });
  });
  window.addEventListener('pagehide', function () {
    if (user && db) { try { pushCloud(); } catch (err) {} }
  });
  loadFirebaseScripts(initFirebase);
})();
