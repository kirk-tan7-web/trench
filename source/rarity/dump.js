const s=require("fs").readFileSync(process.env.BASE?"/root/w/rare/base.js":process.argv[2]||"/root/w/app/data.js","utf8");global.window={};
const m=new Function(s.replace(/^const /gm,'var ')+";return window.TRENCH_DATA||window.BANK||(typeof BANK!=='undefined'?BANK:null)")();
module.exports=m;
if(require.main===module){let tot=0,o=[];for(const b of (m.BANK||m)){if(b.a){const n=b.a.map(g=>g?g.split(",").length:0);tot+=n.reduce((x,y)=>x+y,0);o.push(b.k+" ["+b.p+"] "+n.join("/"))}}console.log(tot);console.log(o.join("\n"))}
