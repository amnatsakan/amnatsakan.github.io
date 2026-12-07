/* Loads the 3D model and viewer only when the section comes near the screen. */
(function(){var el=document.getElementById('c3d');if(!el)return;var done=false;
function add(src,cb){var s=document.createElement('script');s.src=src;s.onload=cb;document.body.appendChild(s);}
function go(){if(done)return;done=true;add('js/cyclo-model.js',function(){add('js/three-core.js',function(){add('js/cyclo-viewer.js');});});}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();go();}},{rootMargin:'600px'});io.observe(el);}else go();})();
