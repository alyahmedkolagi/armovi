"use strict";
/* ARMOVI movie article pages.
   The YouTube player is created only after a tap, so the article stays
   light on mobile data. Search data comes from movies-index.js, which
   build-movie-pages.py regenerates with every daily update. */
(function(){
  function esc(s){ return String(s).replace(/[&<>"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }


  /* If the longest word of a title is wider than its box (narrow phone,
     font still loading), shrink just that title until the word fits.
     Titles only ever break between whole words. */
  function fitTitles(){
    document.querySelectorAll("[data-fit-title]").forEach(function(el){
      el.style.fontSize="";
      var box=el.clientWidth; if(!box) return;
      var widest=0;
      el.querySelectorAll(".t-w").forEach(function(w){
        widest=Math.max(widest,w.getBoundingClientRect().width);
      });
      if(widest>box){
        var base=parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize=Math.max(13,base*box/widest*0.99)+"px";
      }
    });
  }
  fitTitles();
  var fitTimer;
  window.addEventListener("resize",function(){
    clearTimeout(fitTimer); fitTimer=setTimeout(fitTitles,60);
  });
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitTitles);

  /* YouTube's player refuses to run unless it can see which real site
     embedded it -- since late 2025 a missing Referer header gets
     "Video player configuration error / Error 153" with only a
     "Watch on YouTube" button, which is exactly what Ali hit. Two
     things have to be true for the trailer to play inline:
     1. The iframe carries referrerpolicy="strict-origin-when-cross-origin"
        BEFORE its src is set, so the browser actually sends the site's
        origin to YouTube, and the embed URL repeats that same real
        origin. Nothing is faked here; it is this page's own origin.
     2. The page itself lives at an http(s) address. A file opened from
        phone storage (file://, content://) has no origin at all and the
        browser sends no Referer, so YouTube blocks the player no matter
        what the code says. In that case we show an honest card with the
        poster and a Watch-on-YouTube button instead of YouTube's raw
        error screen. On the live site (https) the same tap plays inline. */
  function trailerCanEmbed(){
    return /^https?:$/.test(location.protocol) &&
           !!location.origin && location.origin !== "null";
  }
  function playTrailer(play){
    var id = play.getAttribute("data-youtube-id");
    if (!id) return;
    var watchUrl = "https://www.youtube.com/watch?v=" + encodeURIComponent(id);
    if (!trailerCanEmbed()){
      var card = document.createElement("div");
      card.className = "trailer-local";
      var poster = play.querySelector("img");
      if (poster){
        var bg = document.createElement("img");
        bg.src = poster.getAttribute("src"); bg.alt = "";
        card.appendChild(bg);
      }
      var box = document.createElement("div"); box.className = "tl-box";
      var t = document.createElement("p"); t.className = "tl-t";
      t.textContent = "The trailer plays right here once ARMOVI is online";
      var p = document.createElement("p");
      p.textContent = "YouTube doesn't allow its player inside a file opened " +
        "from phone storage, so this downloaded copy can't play it on the page.";
      var a = document.createElement("a");
      a.href = watchUrl; a.target = "_blank"; a.rel = "noopener";
      a.className = "tl-btn"; a.textContent = "\u25b6 Watch trailer on YouTube";
      box.appendChild(t); box.appendChild(p); box.appendChild(a);
      card.appendChild(box);
      play.parentNode.replaceChild(card, play);
      a.focus();
      return;
    }
    var frame = document.createElement("iframe");
    /* every permission first, src last -- the referrer policy must be in
       place before the browser starts navigating the frame */
    frame.title = play.getAttribute("data-trailer-title") || "Official trailer";
    frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";
    frame.allowFullscreen = true;
    frame.setAttribute("allowfullscreen", "");
    play.parentNode.replaceChild(frame, play);
    frame.src = "https://www.youtube.com/embed/" + encodeURIComponent(id) +
      "?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=" +
      encodeURIComponent(location.origin);
    frame.focus();
  }
  var play=document.querySelector("[data-youtube-id]");
  if(play) play.addEventListener("click",function(){ playTrailer(play); });

  var close=document.getElementById("social-close");
  if(close) close.addEventListener("click",function(){
    document.getElementById("social-bar").classList.add("hidden");
  });

  var input=document.getElementById("q"), panel=document.getElementById("search-panel"),
      box=document.getElementById("top-search");
  if(!input||!panel||typeof ARMOVI_MOVIES==="undefined") return;
  function render(){
    var q=input.value.trim().toLowerCase();
    var list=q?ARMOVI_MOVIES.filter(function(m){
      /* every word, any order -- "spider-man re-release" has to work */
      var hay=(m.t+" "+m.ind+" "+m.lang).toLowerCase();
      return q.split(/\s+/).every(function(w){return !w||hay.indexOf(w)!==-1;});
    }):ARMOVI_MOVIES.filter(function(m){return m.running;}).slice(0,5);
    panel.innerHTML=list.length?list.slice(0,6).map(function(m){
      return '<a class="panel-item" href="'+esc(m.href)+'"><img src="'+esc(ARMOVI_IMG(m.poster))+'" alt="" loading="lazy">'+
        '<span><span class="pt">'+esc(m.t)+'</span><span class="pm" style="display:block">'+esc(m.ind)+' · '+esc(m.rel)+
        (m.running?' · ▶ In cinemas':'')+'</span></span><span class="pv">'+esc(m.ww)+'</span></a>';
    }).join(""):'<div class="panel-empty">No movie matches that search yet.</div>';
    panel.hidden=false; input.setAttribute("aria-expanded","true");
  }
  input.addEventListener("focus",render);
  input.addEventListener("input",render);
  input.addEventListener("keydown",function(e){
    if(e.key==="Escape"){panel.hidden=true;input.blur();}
    if(e.key==="Enter"){var first=panel.querySelector(".panel-item"); if(first){e.preventDefault();location.href=first.href;}}
  });
  document.addEventListener("click",function(e){ if(!box.contains(e.target)) panel.hidden=true; });
})();
