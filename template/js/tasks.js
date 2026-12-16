"use strict";

const $ = id => document.getElementById(id);
const S = String.raw;
const esc = s => String(s).replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

const tasks=[];
function add(section,type,title,data={}){
  tasks.push({id:tasks.length,section,type,title,...data});
}
function quiz(section,title,q,options,correct,why,extra={}){
  add(section,"quiz",title,{q,options,correct,why,...extra});
}
