"use strict";
/* ARMOVI images, without image files.
   The GitHub push that publishes this site carries text only, so each
   poster lives as a base64 data URI in its own file under img/, and
   this runtime puts the pictures where they belong. Static <img> tags
   arrive with data-armovi-img="<key>" and a transparent placeholder;
   hydrate() swaps in the real image on load, and a MutationObserver
   covers anything added later -- on the homepage that means an
   article template cloned into the page when a poster is tapped.
   ARMOVI_IMG() resolves an image key (or an old poster path) for the
   card and search code, preferring the full poster and falling back
   to the small thumbnail a movie page loads for search. */
var ARMOVI_IMAGES = {};
var ARMOVI_THUMBS = {};
function ARMOVI_IMG_KEY(path){
  return String(path || "").split("/").pop().replace(/\.[a-z0-9]+$/i, "");
}
function ARMOVI_IMG(path){
  var key = ARMOVI_IMG_KEY(path);
  return ARMOVI_IMAGES[key] || ARMOVI_THUMBS[key] || "";
}
(function(){
  function hydrate(scope){
    var imgs = scope.querySelectorAll ? scope.querySelectorAll("img[data-armovi-img]") : [];
    imgs.forEach(function(img){
      var src = ARMOVI_IMG(img.getAttribute("data-armovi-img"));
      if (src && img.getAttribute("src") !== src) img.setAttribute("src", src);
    });
  }
  window.ARMOVI_HYDRATE = hydrate;
  if (window.MutationObserver){
    new MutationObserver(function(mutations){
      mutations.forEach(function(m){
        m.addedNodes.forEach(function(node){
          if (node.nodeType !== 1) return;
          if (node.tagName === "IMG" && node.hasAttribute("data-armovi-img")){
            var src = ARMOVI_IMG(node.getAttribute("data-armovi-img"));
            if (src) node.setAttribute("src", src);
          } else hydrate(node);
        });
      });
    }).observe(document.documentElement, {childList: true, subtree: true});
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function(){ hydrate(document); });
  else hydrate(document);
})();
