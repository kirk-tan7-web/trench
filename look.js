// Picks the colors before anything is drawn.
try{document.documentElement.dataset.look=(JSON.parse(localStorage.getItem('trench-v1')||'{}').set||{}).look||'reef'}catch(e){document.documentElement.dataset.look='reef'}
