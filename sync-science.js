// sync-science.js — syncs NREMT #2 Scene Size-up Mainline Science progress + comments to the cloud.
// Keys: local state 'nremt2-state-v2-scene-size-up-science'
//       cloud state 'nremt2:scene-size-up-science'
//       local comments 'nremt2-comments-scene-size-up-science'
//       cloud comments 'nremt2:scene-size-up-science-comments'
// Safe to include on any Mainline Science page; it only touches the keys above.
(function(){
  'use strict';
  if (window.__nremt2SyncScienceLoaded) return;
  window.__nremt2SyncScienceLoaded = true;

  var LOCAL_KEY='nremt2-state-v2-scene-size-up-science';
  var CLOUD_KEY='nremt2:scene-size-up-science';
  var COMMENTS_LOCAL_KEY='nremt2-comments-scene-size-up-science';
  var COMMENTS_CLOUD_KEY='nremt2:scene-size-up-science-comments';

  var API='https://nremt2-cloud-sync.damonigraham427.workers.dev';
  var inFlight=false;
  var queued=false;
  var lastCloudState=null;
  var lastCloudComments=null;

  function parseLocal(key){ try{ var v=localStorage.getItem(key); return v?JSON.parse(v):null; }catch(e){ return null; } }
  function writeLocal(key,val){ try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){} }
  function validState(v){ return v && typeof v==='object' && v.answered && typeof v.answered==='object' && typeof v.correct==='number' && typeof v.wrong==='number'; }
  function validComments(v){ return v && typeof v==='object' && !Array.isArray(v); }
  function isEmptyState(v){ return !v || !v.answered || Object.keys(v.answered).length===0; }
  function countAnswered(v){ return v && v.answered ? Object.keys(v.answered).length : 0; }
  function stateToCloud(v){
    return { answered:v.answered||{}, correct:v.correct||0, wrong:v.wrong||0,
             updatedAt:(v.updatedAt!=null?v.updatedAt:Date.now()), version:v.version||2 };
  }
  function stateFromCloud(c){
    return { answered:c.answered||{}, correct:c.correct||0, wrong:c.wrong||0,
             updatedAt:(c.updatedAt!=null?c.updatedAt:Date.now()), version:2 };
  }
  function commentsToCloud(v){ return { entries:v, updatedAt:Date.now() }; }
  function commentsFromCloud(c){ return c && c.entries ? c.entries : {}; }

  // Merge two states: union of answered maps; a question is correct if either side says so.
  function mergeStates(local, cloud){
    var answered={}; var correct=0, wrong=0;
    [local, cloud].forEach(function(st){
      if(!st || !st.answered) return;
      Object.keys(st.answered).forEach(function(q){
        var a=st.answered[q];
        if(answered[q]===undefined || (a==='correct' && answered[q]==='wrong')){
          answered[q]=a;
        }
      });
    });
    Object.keys(answered).forEach(function(q){ if(answered[q]==='correct') correct++; else wrong++; });
    return { answered:answered, correct:correct, wrong:wrong,
             updatedAt:Math.max(local&&local.updatedAt||0, cloud&&cloud.updatedAt||0, Date.now()), version:2 };
  }

  function mergeComments(local, cloud){
    var merged={};
    [local, cloud].forEach(function(src){
      if(!src) return;
      Object.keys(src).forEach(function(k){
        var e=src[k];
        var prev=merged[k];
        if(!prev || (e && e.t && (!prev.t || e.t>=prev.t))) merged[k]=e;
      });
    });
    return merged;
  }

  function setStatus(text){
    var el=document.getElementById('syncStatus');
    if(el) el.textContent=text;
  }

  function setStateLocal(v, silent){
    try{
      var json=JSON.stringify(v);
      if(localStorage.getItem(LOCAL_KEY)===json) return;
      localStorage.setItem(LOCAL_KEY, json);
      if(!silent) document.dispatchEvent(new CustomEvent('nremt2-state-changed'));
    }catch(e){}
  }
  function setCommentsLocal(v){
    try{
      var json=JSON.stringify(v);
      if(localStorage.getItem(COMMENTS_LOCAL_KEY)===json) return;
      localStorage.setItem(COMMENTS_LOCAL_KEY, json);
      document.dispatchEvent(new CustomEvent('nremt2-comments-changed'));
    }catch(e){}
  }

  function getJSON(path){
    return fetch(API+path,{method:'GET',credentials:'include'}).then(function(r){
      if(!r.ok) throw new Error('HTTP '+r.status); return r.json();
    });
  }
  function postJSON(path, body){
    return fetch(API+path,{method:'POST',credentials:'include',
      headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}).then(function(r){
      if(!r.ok) throw new Error('HTTP '+r.status); return r.json();
    });
  }

  function pull(){
    return getJSON('/state?key='+encodeURIComponent(CLOUD_KEY)).then(function(res){
      var cloud = (res && res.state) ? stateFromCloud(res.state) : null;
      var local = parseLocal(LOCAL_KEY);
      if(!cloud){
        if(!isEmptyState(local)) return postJSON('/state',{key:CLOUD_KEY, state:stateToCloud(local)}).then(function(){ lastCloudState=stateToCloud(local); setStatus('Synced ✓'); }).catch(function(){ setStatus('Saved locally'); });
        setStatus('Synced ✓'); return;
      }
      if(isEmptyState(local)){
        setStateLocal(cloud);
        lastCloudState=stateToCloud(cloud);
        setStatus('Synced ✓');
        return;
      }
      var lc=countAnswered(local), cc=countAnswered(cloud);
      if(lc===cc && JSON.stringify(local.answered)===JSON.stringify(cloud.answered)){
        lastCloudState=stateToCloud(cloud);
        setStatus('Synced ✓');
        return;
      }
      var merged=mergeStates(local, cloud);
      setStateLocal(merged);
      return postJSON('/state',{key:CLOUD_KEY, state:stateToCloud(merged)}).then(function(){
        lastCloudState=stateToCloud(merged); setStatus('Synced ✓');
      }).catch(function(){ setStatus('Saved locally'); });
    }).catch(function(){ setStatus('Saved locally'); });
  }

  function pullComments(){
    return getJSON('/state?key='+encodeURIComponent(COMMENTS_CLOUD_KEY)).then(function(res){
      var cloud = (res && res.state) ? commentsFromCloud(res.state) : null;
      var local = parseLocal(COMMENTS_LOCAL_KEY);
      if(!cloud || Object.keys(cloud).length===0){
        if(local && Object.keys(local).length) return postJSON('/state',{key:COMMENTS_CLOUD_KEY, state:commentsToCloud(local)}).then(function(){ lastCloudComments=commentsToCloud(local); }).catch(function(){});
        return;
      }
      if(!local || Object.keys(local).length===0){
        setCommentsLocal(cloud);
        lastCloudComments=commentsToCloud(cloud);
        return;
      }
      var merged=mergeComments(local, cloud);
      if(JSON.stringify(merged)!==JSON.stringify(local)) setCommentsLocal(merged);
      return postJSON('/state',{key:COMMENTS_CLOUD_KEY, state:commentsToCloud(merged)}).then(function(){
        lastCloudComments=commentsToCloud(merged);
      }).catch(function(){});
    }).catch(function(){});
  }

  function push(){
    if(inFlight){ queued=true; return Promise.resolve(); }
    inFlight=true;
    var local=parseLocal(LOCAL_KEY);
    var done=function(){ inFlight=false; if(queued){ queued=false; push(); } };
    if(isEmptyState(local)){ done(); return Promise.resolve(); }
    var payload=stateToCloud(local);
    if(lastCloudState && JSON.stringify(payload.answered)===JSON.stringify(lastCloudState.answered)
       && payload.correct===lastCloudState.correct && payload.wrong===lastCloudState.wrong){
      done(); return Promise.resolve();
    }
    return postJSON('/state',{key:CLOUD_KEY, state:payload}).then(function(){
      lastCloudState=payload; setStatus('Synced ✓'); done();
    }).catch(function(){ setStatus('Saved locally'); done(); });
  }

  function pushComments(){
    var local=parseLocal(COMMENTS_LOCAL_KEY);
    if(!local || Object.keys(local).length===0) return Promise.resolve();
    var payload=commentsToCloud(local);
    if(lastCloudComments && JSON.stringify(payload.entries)===JSON.stringify(lastCloudComments.entries)) return Promise.resolve();
    return postJSON('/state',{key:COMMENTS_CLOUD_KEY, state:payload}).then(function(){
      lastCloudComments=payload;
    }).catch(function(){});
  }

  function pullThenPush(){
    pull().then(function(){ pushComments(); pullComments(); });
  }

  function installLocalHooks(){
    var origSetItem=localStorage.setItem.bind(localStorage);
    localStorage.setItem=function(key,value){
      origSetItem(key,value);
      if(key===LOCAL_KEY){
        setStatus('Syncing…');
        setTimeout(push, 300);
      }else if(key===COMMENTS_LOCAL_KEY){
        setTimeout(pushComments, 300);
      }
    };
    // Re-render any comments boxes if the sync layer changes them.
    document.addEventListener('nremt2-comments-changed', function(){});
  }

  document.addEventListener('DOMContentLoaded', function(){
    setStatus('Syncing…');
    pullThenPush();
    installLocalHooks();
    setInterval(pull, 60000);
    setInterval(pushComments, 60000);
  });
})();
