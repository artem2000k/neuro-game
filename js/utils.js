// utils.js — вспомогательные функции и "не жёсткие" константы
export const Config = {
// Все размеры описаны в «мировых» единицах — потом масштабируются к CSS размерам
WORLD_WIDTH: 1000, // world width in world-units — not a CSS px. (no hard dependency on viewport)
PLAYER: {
width: 44,
height: 44,
x: 80, // player X in world units
jumpVelocity: 550, // units / second
gravity: -1200, // units / second^2 (negative because y up)
},
OBSTACLE: {
baseWidth: 30,
baseHeight: 48,
spawnInterval: 1.6, // seconds between spawn attempts (seed) — spawn uses randomness scaled by speed
},
GAME: {
baseSpeed: 220, // world units per second
speedIncreasePerKm: 30, // how speed scales as score increases (per 1000 world-units of distance)
},
};


export function clamp(v,a,b){return Math.max(a,Math.min(b,v));}


export function randRange(min,max){return Math.random()*(max-min)+min}


// Convert world units to screen pixels dynamically using current ground size
export function worldToPx(worldValue, groundWidthPx){
// linear scale based on WORLD_WIDTH -> groundWidthPx
return (worldValue / Config.WORLD_WIDTH) * groundWidthPx;
}


// Simple collision AABB in world-space (rectangles)
export function aabbIntersect(a,b){
return !(a.x+a.w < b.x || a.x > b.x+b.w || a.y+a.h < b.y || a.y > b.y+b.h);
}