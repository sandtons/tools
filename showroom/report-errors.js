
/* report any script error to the showroom, so it can show it above the frame */
window.addEventListener('error',e=>{ if(!e.message) return; try{ parent.postMessage({st:'err',m:String(e.message||e.type)+(e.filename?' ('+e.filename.split('/').pop()+':'+e.lineno+')':'')},'*'); }catch(x){} }, true);
/* the showroom always starts My Spain Plan fresh */
try{ sessionStorage.removeItem('msp_state_v1'); sessionStorage.removeItem('msp_hbar'); }catch(x){}
