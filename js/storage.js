// storage.js — тонкая обёртка над localStorage для рекордов
const KEY = 'dino_prototype_best_v1';


export function saveBest(score){
try{
const prev = parseInt(localStorage.getItem(KEY) || '0',10);
if(score>prev) localStorage.setItem(KEY,String(Math.floor(score)));
}catch(e){/* silently ignore */}
}


export function loadBest(){
try{ return parseInt(localStorage.getItem(KEY) || '0',10);}catch(e){return 0}
}


export function resetBest(){localStorage.removeItem(KEY)}