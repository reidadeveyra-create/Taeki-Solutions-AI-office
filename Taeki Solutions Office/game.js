(function () {
"use strict";
var D = window.OFFICE, T = 16, MW = 56, MH = 28, VW = 352, VH = 224;
var cv = document.getElementById("c"), ctx = cv.getContext("2d");
var $ = function (id) { return document.getElementById(id); };
var BR = { navy: "#0b2350", navyD: "#071a44", gold: "#d9b46a", goldD: "#a98544", olive: "#6c6a55", white: "#f4f6fb" };

/* ---------- map grid and static layer ---------- */
var solid, NPCS, SEATS, SEATBY;
var off = document.createElement("canvas"); off.width = MW * T; off.height = MH * T;
var o = off.getContext("2d");
function S(x, y, w, h) { for (var j = y; j < y + h; j++) for (var k = x; k < x + w; k++) if (k >= 0 && j >= 0 && k < MW && j < MH) solid[j][k] = 1; }
function R(x, y, w, h, c) { o.fillStyle = c; o.fillRect(x, y, w, h); }
function TXT(s, x, y, c, sz) { o.fillStyle = c; o.font = "bold " + (sz || 7) + "px ui-monospace,Menlo,Consolas,monospace"; o.textBaseline = "middle"; o.fillText(s, x, y); }
function WORD(s, x, y, c, sz) { o.fillStyle = c; o.font = "italic 700 " + sz + "px 'Chakra Petch',ui-sans-serif,Arial,sans-serif"; o.textBaseline = "middle"; o.fillText(s, x, y); }
function mark(x, y, s, col) {
  o.save(); o.translate(x, y); o.scale(s, s); o.fillStyle = col || BR.gold;
  o.fillRect(0, 0, 18, 2); o.fillRect(4, 2, 2, 12); o.fillRect(12, 2, 2, 12); o.fillRect(1, 15, 16, 2); o.fillRect(7, 3, 4, 3);
  for (var i = 0; i < 5; i++) { o.fillRect(3 + i, 6 + i, 2, 2); o.fillRect(13 - i, 6 + i, 2, 2); }
  o.restore();
}
function pad2(n) { return n < 10 ? "0" + n : "" + n; }

var ROOMS = [
  { id: "set1", n: "TAEKI  SET 1 OFFICE", x: 2, y: 1, w: 24, h: 11, top: true, c1: "#10295f", c2: "#0e2559" },
  { id: "set2", n: "TAEKI  SET 2 OFFICE", x: 29, y: 1, w: 24, h: 11, top: true, c1: "#0f2c5c", c2: "#0d2852" },
  { id: "boss", n: "TAEKI  BOSS OFFICE", x: 2, y: 17, w: 24, h: 10, top: false, c1: "#4f3a2c", c2: "#473325" },
  { id: "break", n: "TAEKI  BREAK ROOM", x: 29, y: 17, w: 24, h: 10, top: false, c1: "#1b3569", c2: "#183163" }
];

/* ---------- character sprite ---------- */
function person(c, x, y, L, bob, leg, hs) {
  x = Math.round(x); y = Math.round(y);
  c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(x - 5, y - 1, 10, 3);
  c.fillStyle = L.pants || "#1b2542"; c.fillRect(x - 4, y - 3 + (leg ? 1 : 0), 3, 3); c.fillRect(x + 1, y - 3 + (leg ? 0 : 1), 3, 3);
  c.fillStyle = L.shirt; c.fillRect(x - 5, y - 11 + bob, 10, 9);
  c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(x - 5, y - 11 + bob, 10, 2);
  c.fillStyle = L.skin; c.fillRect(x - 4, y - 18 + bob, 8, 8);
  var st = L.style || 0; c.fillStyle = L.hair;
  if (st === 3) { c.fillRect(x - 5, y - 20 + bob, 10, 4); c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 6, y - 17 + bob, 12, 1); }
  else if (st === 4) { c.fillRect(x - 5, y - 22 + bob, 10, 6); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x - 5, y - 17 + bob, 10, 1); }
  else {
    c.fillRect(x - 5, y - 19 + bob, 10, 4); c.fillRect(x - 5, y - 16 + bob, 2, 3); c.fillRect(x + 3, y - 16 + bob, 2, 3);
    if (st === 1) { c.fillRect(x - 5, y - 13 + bob, 2, 6); c.fillRect(x + 3, y - 13 + bob, 2, 6); }
    if (st === 2) c.fillRect(x - 2, y - 22 + bob, 4, 3);
  }
  c.fillStyle = "#1b1f2b"; c.fillRect(x - 3, y - 14 + bob, 2, 2); c.fillRect(x + 1, y - 14 + bob, 2, 2);
  if (hs) { c.fillStyle = "#0b0e18"; c.fillRect(x - 6, y - 15 + bob, 2, 5); c.fillRect(x + 4, y - 15 + bob, 2, 5); c.fillRect(x - 5, y - 20 + bob, 10, 1); c.fillRect(x - 6, y - 11 + bob, 3, 1); }
}

/* ---------- furniture ---------- */
function plant(tx, ty) {
  var x = tx * T, y = ty * T;
  R(x + 4, y + 10, 8, 6, "#8a5a3a"); R(x + 4, y + 10, 8, 2, "#a06b46");
  R(x + 3, y + 3, 10, 8, "#3f9a5a"); R(x + 5, y + 1, 6, 6, "#53b46f"); R(x + 2, y + 6, 4, 4, "#2f7d48");
  S(tx, ty, 1, 1);
}
function block(tx, ty, w, h, c, hi) {
  R(tx * T, ty * T, w * T, h * T, c); R(tx * T, ty * T, w * T, 3, hi || "rgba(255,255,255,.22)"); R(tx * T, (ty + h) * T - 3, w * T, 3, "rgba(0,0,0,.25)");
  S(tx, ty, w, h);
}
function floor(r) {
  o.strokeStyle = "rgba(255,255,255,.055)"; o.lineWidth = 1;
  for (var j = r.y; j < r.y + r.h; j++) for (var i = r.x; i < r.x + r.w; i++) {
    R(i * T, j * T, T, T, ((i + j) & 1) ? r.c1 : r.c2);
    o.strokeRect(i * T + 3.5, j * T + 5.5, 9, 5);
  }
}
function addSeat(id, label, cx, ty, wdt, bw, sx, sy) {
  var s = { id: id, label: label, kind: "seat", x: cx, y: ty * T + 4, px: cx, py: ty * T + 6, rad: 40, sx: sx, sy: sy, blit: [cx - bw / 2, ty * T - 2, bw, 2 * T + 2 - (wdt ? 0 : 0)] };
  SEATS.push(s); SEATBY[id] = s; return s;
}
function drawDesk(tx, ty, num) {
  var x = tx * T, y = ty * T, cx = x + 20;
  R(cx - 7, y - 12, 14, 14, "#1e2b52"); R(cx - 7, y - 12, 14, 3, BR.gold); R(cx - 7, y - 3, 14, 5, "#16213f");
  R(x, y, 32, 16, "#e6e9f1"); R(x, y + 12, 32, 4, "#a9b0c6"); R(x, y, 32, 2, BR.gold);
  R(x + 3, y - 8, 13, 10, "#0b0e18"); R(x + 4, y - 7, 11, 7, "#4f86f0"); R(x + 5, y - 6, 6, 1, "#cfe0ff"); R(x + 5, y - 4, 8, 1, "#cfe0ff"); R(x + 8, y + 2, 4, 2, "#0b0e18");
  R(x + 18, y + 6, 12, 4, "#2a2f3d"); R(x + 2, y + 6, 6, 4, "#f1efe4");
  TXT(pad2(num), x + 3, y + 14, "#2a2f3d", 5);
  S(tx, ty, 2, 1); S(tx, ty - 1, 2, 1);
}
function wallFace(r) {
  var fy = r.top ? r.y + 1 : r.y + r.h - 2;
  R((r.x + 1) * T, fy * T, (r.w - 2) * T, T, "#0a1f4d"); R((r.x + 1) * T, fy * T, (r.w - 2) * T, 3, "#173372"); R((r.x + 1) * T, fy * T + T - 2, (r.w - 2) * T, 2, BR.goldD);
  S(r.x + 1, fy, r.w - 2, 1);
  return fy;
}
function logoPlate(x, fy) {
  R(x, fy * T + 1, 64, 13, BR.navyD); R(x, fy * T + 1, 64, 1, BR.gold);
  mark(x + 4, fy * T + 2, 0.7); WORD("TAEKI", x + 20, fy * T + 8, BR.white, 9);
}

function setRoom(r, no) {
  var fy = wallFace(r), k = 0;
  logoPlate((r.x + 2) * T, fy);
  var bx = (r.x + 8) * T + 8;
  R(bx, fy * T + 3, 140, 11, "#050f2a"); TXT("SET " + no + "   13 DESKS   OPEN SEATING", bx + 6, fy * T + 9, BR.gold, 6);
  R((r.x + 19) * T + 2, fy * T + 2, 12, 12, "#f4f6ff"); R((r.x + 19) * T + 8, fy * T + 4, 1, 5, "#2a2f3d"); R((r.x + 19) * T + 8, fy * T + 8, 4, 1, "#2a2f3d");
  R((r.x + 21) * T + 1, fy * T + 2, 12, 12, BR.gold); R((r.x + 21) * T + 3, fy * T + 4, 8, 2, BR.navyD); R((r.x + 21) * T + 3, fy * T + 8, 6, 1, BR.navyD);
  [{ n: 7, ty: r.y + 3, x0: r.x + 2 }, { n: 6, ty: r.y + 8, x0: r.x + 3 }].forEach(function (row) {
    for (var i = 0; i < row.n; i++) {
      var tx = row.x0 + i * 3, cx = tx * T + 20; k++;
      drawDesk(tx, row.ty, k);
      addSeat("s" + no + "-" + pad2(k), "Set " + no + " Desk " + pad2(k), cx, row.ty, 0, 32, cx, (row.ty + 1) * T + 12);
    }
  });
  plant(r.x + 1, r.y + 9); plant(r.x + 22, r.y + 9);
  block(r.x + 22, r.y + 4, 1, 1, "#9aa1b6");
}

function bossRoom(r) {
  var fy = wallFace(r), cx = r.x + 12, x0 = (r.x + 9) * T, dy = 22 * T, i;
  block(r.x + 2, fy, 7, 1, "#3a2a1e"); for (i = 0; i < 14; i++) R((r.x + 2) * T + 2 + i * 8, fy * T + 5, 6, 9, i % 3 === 0 ? BR.gold : (i % 3 === 1 ? "#e9e3d3" : "#4b5778"));
  block(r.x + 15, fy, 7, 1, "#3a2a1e"); for (i = 0; i < 14; i++) R((r.x + 15) * T + 2 + i * 8, fy * T + 5, 6, 9, i % 3 === 0 ? BR.olive : (i % 3 === 1 ? "#e9e3d3" : BR.gold));
  R((cx - 2) * T, fy * T + 1, 4 * T, 13, BR.navyD); R((cx - 2) * T, fy * T + 1, 4 * T, 1, BR.gold); mark((cx - 2) * T + 6, fy * T + 2, 0.7); WORD("TAEKI", (cx - 2) * T + 24, fy * T + 8, BR.white, 9);
  R(x0 - 8, dy - 18, 28, 20, "#2a1d15"); R(x0 - 8 + 20, dy - 18, 0, 0, "#000");
  R(x0 + 24, dy - 22, 48, 24, "#2f2118"); R(x0 + 24, dy - 22, 48, 3, BR.gold);
  R(x0, dy - 2, 6 * T, 2 * T, "#3b2a1e"); R(x0, dy - 2, 6 * T, 5, "#5d432e"); R(x0, dy + 28, 6 * T, 2, "#241911"); R(x0, dy - 2, 6 * T, 1, BR.gold);
  R(x0 + 10, dy - 10, 16, 11, "#0b0e18"); R(x0 + 11, dy - 9, 14, 8, "#4f86f0"); R(x0 + 64, dy - 12, 20, 14, "#0b0e18"); R(x0 + 65, dy - 11, 18, 11, "#4f86f0");
  R(x0 + 34, dy + 4, 20, 5, "#2a2f3d"); R(x0 + 80, dy + 4, 10, 6, "#f1efe4");
  TXT("BOSS", x0 + 4, dy + 22, BR.gold, 6);
  S(r.x + 9, 22, 6, 2); S(r.x + 9, 21, 6, 1);
  addSeat("boss", "the Boss desk", cx * T, 22, 0, 96, cx * T, 24 * T + 12).blit = [x0, dy - 2, 6 * T, 2 * T + 2];
  block(r.x + 10, 24, 1, 1, "#241911"); block(r.x + 13, 24, 1, 1, "#241911");
  block(r.x + 1, 20, 1, 3, "#7d3b3b");
  plant(r.x + 1, r.y + 1); plant(r.x + 22, r.y + 1); plant(r.x + 22, r.y + 7);
}

function breakRoom(r) {
  var fy = wallFace(r), x = r.x;
  R((x + 3) * T + 1, fy * T + 1, 14, 15, "#0b0e18"); R((x + 3) * T + 3, fy * T + 3, 10, 5, "#e5656b"); R((x + 3) * T + 5, fy * T + 10, 6, 4, "#f1efe4");
  R((x + 5) * T + 1, fy * T + 4, 14, 10, "#cfd3dc"); R((x + 5) * T + 3, fy * T + 6, 8, 6, "#0b0e18");
  R((x + 7) * T + 1, fy * T + 0, 14, 16, "#eef0f5"); R((x + 7) * T + 12, fy * T + 4, 1, 4, "#9aa1b6");
  R((x + 15) * T + 1, fy * T + 0, 14, 16, "#e5656b"); R((x + 15) * T + 3, fy * T + 2, 10, 7, "#f4f6ff"); R((x + 15) * T + 3, fy * T + 11, 10, 3, "#0b0e18");
  R((x + 17) * T + 1, fy * T + 0, 14, 16, "#5b7cfa"); R((x + 17) * T + 3, fy * T + 2, 10, 7, "#f4f6ff"); R((x + 17) * T + 3, fy * T + 11, 10, 3, "#0b0e18");
  R((x + 19) * T + 3, fy * T + 2, 10, 13, "#9fd3e8"); R((x + 19) * T + 3, fy * T + 12, 10, 3, "#e9e3d3");
  NPCS.push({ kind: "prop", px: (x + 3) * T + 8, py: fy * T + 8, rad: 32, name: "Coffee machine", role: "Break room", say: "Fresh coffee. Take a minute. Good work comes easier after a short walk and a cup." });
  NPCS.push({ kind: "prop", px: (x + 15) * T + 8, py: fy * T + 8, rad: 32, name: "Vending machine", role: "Break room", say: "Snacks and cold drinks for the team. Please keep the break room tidy." });
  block(x + 3, 20, 2, 2, BR.goldD); block(x + 18, 20, 2, 2, BR.goldD);
  block(x + 2, 23, 4, 1, "#2c4a8f"); block(x + 17, 23, 4, 1, "#2c4a8f");
  R((x + 9) * T, 22 * T, 6 * T, 2 * T, "#1f6b43"); R((x + 9) * T, 22 * T, 6 * T, 2, "#cfe8d9"); R((x + 12) * T - 1, 22 * T, 2, 2 * T, "#f4f6ff"); R((x + 9) * T, 23 * T + 12, 6 * T, 4, "#154d31"); S(x + 9, 22, 6, 2);
  plant(x + 1, r.y + 1); plant(x + 22, r.y + 1); plant(x + 22, r.y + 6);
}

function hall() {
  var rx = 26, ry = 14;
  R(rx * T, ry * T, 4 * T, T, "#e6e9f1"); R(rx * T, ry * T, 4 * T, 3, BR.gold); R(rx * T, ry * T + 6, 4 * T, 10, BR.navyD); R(rx * T, ry * T + 6, 4 * T, 1, BR.gold);
  mark(rx * T + 6, ry * T + 6, 0.55); WORD("TAEKI", rx * T + 20, ry * T + 12, BR.white, 8);
  R(rx * T + 40, ry * T - 8, 20, 8, BR.gold); TXT("INFO", rx * T + 42, ry * T - 4, BR.navyD, 6);
  S(rx, ry, 4, 1);
  NPCS.push({ kind: "prop", px: 28 * T, py: ry * T + 8, rad: 34, name: "Reception", role: "Taeki Solutions",
    say: "Welcome to Taeki Solutions. Pick any free desk in Set 1 or Set 2 and press E to sit. A green light on the desk means it is free, red means it is taken. Your name shows above your head and everyone online sees you in real time." });
  o.save(); o.globalAlpha = 0.35; WORD("TAEKI  SOLUTIONS", 19 * T, 15 * T + 8, BR.gold, 13); o.restore();
  TXT("SET 1 ^", 10 * T, 12 * T + 8, "#6f82b5", 7); TXT("SET 2 ^", 37 * T, 12 * T + 8, "#6f82b5", 7);
  TXT("BOSS v", 10 * T, 16 * T + 8, "#6f82b5", 7); TXT("BREAK v", 37 * T, 16 * T + 8, "#6f82b5", 7);
  plant(1, 12); plant(54, 12); plant(1, 16); plant(54, 16); plant(23, 12); plant(32, 16);
  block(33, 12, 1, 1, "#9fd3e8");
}

function buildRoom(r) {
  var i, j, cx = r.x + r.w / 2, doorY = r.top ? r.y + r.h - 1 : r.y;
  floor(r);
  for (j = r.y; j < r.y + r.h; j++) for (i = r.x; i < r.x + r.w; i++) {
    if (!(i === r.x || i === r.x + r.w - 1 || j === r.y || j === r.y + r.h - 1)) continue;
    if (j === doorY && (i === cx - 1 || i === cx)) { R(i * T, j * T, T, T, "#26396b"); R(i * T + 2, j * T + 2, T - 4, T - 4, BR.goldD); continue; }
    solid[j][i] = 1; R(i * T, j * T, T, T, BR.navyD); R(i * T, j * T, T, 3, "#1c3a7d"); R(i * T, j * T + T - 2, T, 2, BR.goldD);
  }
  if (r.id === "set1") setRoom(r, 1); else if (r.id === "set2") setRoom(r, 2); else if (r.id === "boss") bossRoom(r); else breakRoom(r);
  var sx = (r.x + 1) * T + 4, sy = r.y * T + 3;
  R(sx, sy, r.n.length * 6 + 8, 10, BR.gold); TXT(r.n, sx + 4, sy + 5, BR.navyD, 7);
}

function build() {
  solid = []; for (var i = 0; i < MH; i++) solid.push(new Uint8Array(MW));
  NPCS = []; SEATS = []; SEATBY = {};
  var tx, ty;
  o.strokeStyle = "rgba(255,255,255,.055)"; o.lineWidth = 1;
  for (ty = 0; ty < MH; ty++) for (tx = 0; tx < MW; tx++) { R(tx * T, ty * T, T, T, ((tx + ty) & 1) ? "#14295c" : "#112553"); o.strokeRect(tx * T + 3.5, ty * T + 5.5, 9, 5); }
  S(0, 0, MW, 1); S(0, MH - 1, MW, 1); S(0, 0, 1, MH); S(MW - 1, 0, 1, MH);
  R(0, 0, MW * T, T, BR.navyD); R(0, (MH - 1) * T, MW * T, T, BR.navyD); R(0, 0, T, MH * T, BR.navyD); R((MW - 1) * T, 0, T, MH * T, BR.navyD);
  ROOMS.forEach(buildRoom);
  hall();
}

/* ---------- state ---------- */
var P = { x: 28 * T, y: 16 * T + 12, moving: false, step: 0 };
var keys = { up: 0, down: 0, left: 0, right: 0 };
var cam = { x: 0, y: 0 }, openN = null, near = null, last = 0;
var profile = null, loginOpen = false, mySeat = null, mySeatTs = 0, myPeer = "~";
var room = null, peersMap = {}, seatOcc = {}, onlineCount = 1, lastPush = 0, posDirty = false;

function blocked(x, y) {
  var pts = [[x - 4, y], [x + 4, y], [x - 4, y - 3], [x + 4, y - 3]];
  for (var i = 0; i < 4; i++) {
    var tx = Math.floor(pts[i][0] / T), ty = Math.floor(pts[i][1] / T);
    if (tx < 0 || ty < 0 || tx >= MW || ty >= MH || solid[ty][tx]) return true;
  }
  return false;
}
function roomName() {
  var tx = Math.floor(P.x / T), ty = Math.floor((P.y - 2) / T);
  for (var i = 0; i < ROOMS.length; i++) { var r = ROOMS[i]; if (tx > r.x && tx < r.x + r.w - 1 && ty > r.y && ty < r.y + r.h - 1) return r.n.replace("TAEKI  ", ""); }
  return "HALLWAY";
}
function look(ch) { return D.chars[ch] || D.chars[0]; }
function cleanName(s) { return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f​-‏‪-‮]/g, "").trim().slice(0, 12) || "Guest"; }

/* ---------- live room: who is here and who sits where ---------- */
function push(force) {
  if (!room || !profile) return;
  var now = Date.now();
  if (!force && now - lastPush < 110) return;
  lastPush = now; posDirty = false;
  try {
    var p = room.presence({ name: profile.name, ch: profile.ch, x: Math.round(P.x), y: Math.round(P.y), seat: mySeat || null, t: mySeatTs || 0 });
    if (p && p.catch) p.catch(function () {});
  } catch (e) {}
}
function hint(t) { $("hint").textContent = t; }
function recompute() {
  var claims = {};
  function offer(id, t, key, who) {
    if (!SEATBY[id]) return;
    var c = claims[id];
    if (!c || t < c.t || (t === c.t && key < c.key)) claims[id] = { t: t, key: key, who: who, mine: who === "me" };
  }
  Object.keys(peersMap).forEach(function (k) { var p = peersMap[k]; if (p.seat) offer(p.seat, p.t, k, p); });
  if (mySeat) offer(mySeat, mySeatTs, myPeer, "me");
  if (mySeat && !(claims[mySeat] && claims[mySeat].mine)) {
    var lost = SEATBY[mySeat]; var s = lost; mySeat = null; mySeatTs = 0;
    if (s) { P.x = s.sx; P.y = s.sy; }
    hint("Someone else took that seat first. Pick another desk."); push(true);
    return recompute();
  }
  seatOcc = {};
  Object.keys(claims).forEach(function (id) {
    var c = claims[id];
    seatOcc[id] = c.mine ? { name: profile ? profile.name : "You", ch: profile ? profile.ch : 0, mine: true } : { name: c.who.name, ch: c.who.ch, peer: c.key };
  });
  var taken = Object.keys(seatOcc).length;
  $("seats").textContent = "Seats taken " + taken + " of " + SEATS.length;
}
function onPeers(change) {
  var list = change.peers || [], seen = {}, i;
  for (i = 0; i < list.length; i++) {
    var p = list[i];
    if (p.sameTab) { myPeer = p.peer; continue; }
    if (p.isMe || p.kind !== "viewer") continue;
    var pr = p.presence || {}; if (pr.name == null) continue;
    seen[p.peer] = 1;
    var q = peersMap[p.peer], x = Number(pr.x) || 0, y = Number(pr.y) || 0;
    if (!q) q = peersMap[p.peer] = { rx: x, ry: y, step: 0, moving: false };
    q.name = cleanName(pr.name); q.ch = (pr.ch | 0); q.x = x; q.y = y; q.seat = typeof pr.seat === "string" ? pr.seat : null; q.t = Number(pr.t) || 0;
  }
  Object.keys(peersMap).forEach(function (k) { if (!seen[k]) delete peersMap[k]; });
  onlineCount = Object.keys(peersMap).length + 1;
  $("online").textContent = onlineCount === 1 ? "Just you online" : onlineCount + " online";
  recompute();
}
function connectRoom() {
  try {
    if (!window.claude || !window.claude.use) return;
    window.claude.use("room").then(function (r) {
      if (!r) return;
      room = r; r.onPeers(onPeers, function () {}); push(true);
    }, function () {});
  } catch (e) {}
}

/* ---------- seating ---------- */
function sit(s) {
  mySeat = s.id; mySeatTs = Date.now(); P.x = s.x; P.y = s.y; P.moving = false; near = null;
  recompute(); push(true);
  if (mySeat) hint("You are seated at " + s.label + ". Press any move key to stand up.");
}
function stand() {
  var s = SEATBY[mySeat]; mySeat = null; mySeatTs = 0;
  if (s) { P.x = s.sx; P.y = s.sy; }
  recompute(); push(true); hint("You stood up. Walk with arrow keys or WASD.");
}

function update(dt) {
  Object.keys(peersMap).forEach(function (k) {
    var q = peersMap[k], dx = q.x - q.rx, dy = q.y - q.ry, f = Math.min(1, dt * 9);
    q.moving = Math.abs(dx) + Math.abs(dy) > 1.2; q.rx += dx * f; q.ry += dy * f; if (q.moving) q.step += dt * 9;
  });
  if (openN || loginOpen) { P.moving = false; return; }
  var vx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), vy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (mySeat) { P.moving = false; if (vx || vy) stand(); updateBtn(); return; }
  P.moving = !!(vx || vy);
  if (P.moving) {
    var l = Math.sqrt(vx * vx + vy * vy), sp = 80 * dt, nx = P.x + vx / l * sp, ny = P.y + vy / l * sp;
    if (!blocked(nx, P.y)) P.x = nx;
    if (!blocked(P.x, ny)) P.y = ny;
    P.step += dt * 9; posDirty = true;
  }
  if (posDirty) push(false);
  near = null; var best = 1e9, all = SEATS.concat(NPCS);
  all.forEach(function (n) {
    var dx = P.x - n.px, dy = (P.y - 4) - n.py, d = Math.sqrt(dx * dx + dy * dy);
    if (d < n.rad && d < best) { best = d; near = n; }
  });
  updateBtn();
}
var lastBtn = "";
function updateBtn() {
  var tb = $("talk"), txt, dis = false;
  if (mySeat) txt = "Stand up";
  else if (near && near.kind === "seat") txt = seatOcc[near.id] ? "Taken" : "Sit down";
  else if (near) txt = "Look";
  else { txt = "Sit down"; dis = true; }
  var key = txt + dis; if (key === lastBtn) return; lastBtn = key;
  tb.textContent = txt; tb.disabled = dis;
}

/* ---------- drawing ---------- */
function tag(txt, x, y, mine) {
  ctx.font = "bold 7px ui-monospace,Menlo,Consolas,monospace"; ctx.textBaseline = "middle";
  var w = Math.ceil(ctx.measureText(txt).width);
  ctx.fillStyle = mine ? "rgba(217,180,106,.96)" : "rgba(7,26,68,.9)"; ctx.fillRect(Math.round(x - w / 2 - 3), Math.round(y - 5), w + 6, 11);
  ctx.fillStyle = mine ? "#071a44" : "#ffffff"; ctx.textAlign = "center"; ctx.fillText(txt, Math.round(x), Math.round(y + 1)); ctx.textAlign = "left";
}
var lastHud = "";
function draw(ts) {
  var tt = ts / 1000;
  cam.x = Math.max(0, Math.min(MW * T - VW, Math.round(P.x - VW / 2)));
  cam.y = Math.max(0, Math.min(MH * T - VH, Math.round(P.y - VH / 2 - 6)));
  ctx.clearRect(0, 0, VW, VH);
  ctx.drawImage(off, cam.x, cam.y, VW, VH, 0, 0, VW, VH);
  var list = [], tags = [];
  SEATS.forEach(function (s) {
    if (s.x < cam.x - 40 || s.x > cam.x + VW + 40 || s.y < cam.y - 30 || s.y > cam.y + VH + 40) return;
    var oc = seatOcc[s.id];
    if (!oc) return;
    var b = s.blit, L = look(oc.ch);
    list.push({ y: s.y, f: function () { person(ctx, s.x - cam.x, s.y - cam.y, L, Math.sin(tt * 9 + s.x) > 0.2 ? 0 : 1, 0, true); } });
    list.push({ y: s.y + 1, f: function () { ctx.drawImage(off, b[0], b[1], b[2], b[3], b[0] - cam.x, b[1] - cam.y, b[2], b[3]); } });
    tags.push([oc.name, s.x - cam.x, s.y - cam.y - 25, !!oc.mine]);
  });
  Object.keys(peersMap).forEach(function (k) {
    var q = peersMap[k], oc = q.seat && seatOcc[q.seat];
    if (oc && oc.peer === k) return;
    if (q.rx < cam.x - 20 || q.rx > cam.x + VW + 20 || q.ry < cam.y - 10 || q.ry > cam.y + VH + 40) return;
    var st = Math.floor(q.step) % 2, bob = q.moving && st ? -1 : 0, L = look(q.ch);
    list.push({ y: q.ry, f: function () { person(ctx, q.rx - cam.x, q.ry - cam.y, L, bob, st, false); } });
    tags.push([q.name, q.rx - cam.x, q.ry - cam.y - 26 + bob, false]);
  });
  if (profile && !mySeat) {
    var step = Math.floor(P.step) % 2, bob2 = P.moving && step ? -1 : 0, pl = look(profile.ch);
    list.push({ y: P.y, f: function () { person(ctx, P.x - cam.x, P.y - cam.y, pl, bob2, step, false); } });
    tags.push([profile.name, P.x - cam.x, P.y - cam.y - 26 + bob2, true]);
  }
  list.sort(function (a, b) { return a.y - b.y; });
  list.forEach(function (s) { s.f(); });
  SEATS.forEach(function (s) {
    var lx = s.x + (s.blit[2] > 40 ? 40 : 11) - cam.x, ly = s.y + 9 - cam.y;
    if (lx < -4 || lx > VW + 4 || ly < -4 || ly > VH + 4) return;
    ctx.fillStyle = seatOcc[s.id] ? "#ff5a5a" : "#4fd18b"; ctx.fillRect(Math.round(lx), Math.round(ly), 3, 3);
  });
  tags.forEach(function (t) { tag(t[0], t[1], t[2], t[3]); });
  if (near && !openN && !mySeat) {
    var bx = Math.round(near.px - cam.x), by = Math.round(near.py - cam.y) - (near.kind === "seat" ? 30 : 14) + Math.round(Math.sin(tt * 5) * 1.5);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(bx - 9, by - 8, 18, 13); ctx.fillRect(bx - 2, by + 5, 4, 3);
    ctx.fillStyle = "#071a44"; ctx.font = "bold 9px ui-monospace,Menlo,monospace"; ctx.textBaseline = "middle"; ctx.textAlign = "center";
    ctx.fillText("E", bx, by - 1); ctx.textAlign = "left";
  }
  var mx = VW - MW - 5, my = 5;
  ctx.fillStyle = "rgba(7,26,68,.8)"; ctx.fillRect(mx - 2, my - 2, MW + 4, MH + 4);
  ROOMS.forEach(function (r) { ctx.fillStyle = r.id === "set1" ? "#2d4f9c" : r.id === "set2" ? "#2a5a8f" : r.id === "boss" ? "#7a5a3c" : "#3b5ca3"; ctx.fillRect(mx + r.x, my + r.y, r.w, r.h); });
  ctx.fillStyle = BR.gold; Object.keys(seatOcc).forEach(function (id) { var s = SEATBY[id]; if (s) ctx.fillRect(mx + Math.floor(s.x / T), my + Math.floor(s.y / T), 1, 1); });
  ctx.fillStyle = "#ffffff"; Object.keys(peersMap).forEach(function (k) { var q = peersMap[k]; ctx.fillRect(mx + Math.round(q.rx / T), my + Math.round(q.ry / T), 2, 2); });
  ctx.fillStyle = "#ff5a5a"; ctx.fillRect(mx + Math.round(P.x / T) - 1, my + Math.round(P.y / T) - 1, 3, 3);
  var rn = roomName(); if (rn !== lastHud) { $("hud").textContent = rn; lastHud = rn; }
}
function loop(ts) {
  var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  update(dt); draw(ts); requestAnimationFrame(loop);
}

function fit() {
  var w = cv.parentElement.clientWidth || 360;
  var s = w < 520 ? 1.8 : (w < 800 ? 2.4 : 2.9);
  VW = Math.round(w / s); VH = Math.round(VW * 0.64);
  cv.width = VW; cv.height = VH; cv.style.aspectRatio = VW + " / " + VH; ctx.imageSmoothingEnabled = false;
}

/* ---------- dialogue for props ---------- */
function openDlg(n) {
  openN = n; $("dName").textContent = n.name; $("dRole").textContent = n.role; $("dSay").textContent = n.say; $("dlg").hidden = false;
  try { $("dlg").scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {}
}
function closeDlg() { openN = null; $("dlg").hidden = true; }
function interact() {
  if (loginOpen) return;
  if (openN) { closeDlg(); return; }
  if (mySeat) { stand(); return; }
  if (!near) { hint("Nothing close enough. Walk up to a desk and press E."); return; }
  if (near.kind === "seat") {
    var oc = seatOcc[near.id];
    if (oc) hint(near.label + " is taken by " + oc.name + ". Try a desk with a green light."); else sit(near);
  } else openDlg(near);
}
$("talk").addEventListener("click", interact);
$("close").addEventListener("click", closeDlg);

/* ---------- input ---------- */
var map = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
addEventListener("keydown", function (e) {
  if (loginOpen || (e.target && e.target.tagName === "INPUT")) return;
  if (map[e.code]) { keys[map[e.code]] = 1; e.preventDefault(); }
  else if (e.code === "KeyE" || e.code === "Space" || e.code === "Enter") {
    if (document.activeElement && document.activeElement.tagName === "BUTTON" && e.code !== "KeyE") return;
    e.preventDefault(); interact();
  } else if (e.code === "Escape") closeDlg();
});
addEventListener("keyup", function (e) { if (map[e.code]) keys[map[e.code]] = 0; });
addEventListener("blur", function () { keys.up = keys.down = keys.left = keys.right = 0; });
Array.prototype.forEach.call(document.querySelectorAll(".pad button"), function (b) {
  var k = b.getAttribute("data-k");
  function on(e) { e.preventDefault(); keys[k] = 1; b.classList.add("on"); }
  function offf(e) { e.preventDefault(); keys[k] = 0; b.classList.remove("on"); }
  b.addEventListener("pointerdown", on); b.addEventListener("pointerup", offf); b.addEventListener("pointerleave", offf); b.addEventListener("pointercancel", offf);
});

/* ---------- login: name and character ---------- */
var pick = 0;
function drawPreview(canvas, L) {
  var c = canvas.getContext("2d"); c.imageSmoothingEnabled = false; c.clearRect(0, 0, canvas.width, canvas.height); person(c, 12, 28, L, 0, 0, false);
}
function buildChars() {
  var box = $("chars"); box.innerHTML = "";
  D.chars.forEach(function (L, i) {
    var b = document.createElement("button"); b.type = "button"; b.className = "ch" + (i === pick ? " sel" : ""); b.setAttribute("aria-label", L.label);
    var cn = document.createElement("canvas"); cn.width = 24; cn.height = 32; b.appendChild(cn);
    var sp = document.createElement("span"); sp.textContent = L.label; b.appendChild(sp);
    b.addEventListener("click", function () { pick = i; buildChars(); });
    box.appendChild(b); drawPreview(cn, L);
  });
}
function checkGo() { $("go").disabled = !$("nm").value.trim(); }
function showLogin() {
  loginOpen = true; closeDlg();
  if (profile) { $("nm").value = profile.name; pick = profile.ch; }
  buildChars(); checkGo(); $("login").hidden = false;
  setTimeout(function () { try { $("nm").focus(); } catch (e) {} }, 50);
}
function startGame() {
  var nm = $("nm").value.trim().slice(0, 12); if (!nm) return;
  var first = !profile; profile = { name: nm, ch: pick };
  try { localStorage.setItem("taeki.profile", JSON.stringify(profile)); } catch (e) {}
  $("login").hidden = true; loginOpen = false;
  if (first) { P.x = 28 * T; P.y = 16 * T + 12; }
  recompute(); push(true);
}
$("nm").addEventListener("input", checkGo);
$("nm").addEventListener("keydown", function (e) { if (e.key === "Enter") startGame(); });
$("go").addEventListener("click", startGame);
$("change").addEventListener("click", showLogin);

/* ---------- start ---------- */
build();
fit(); addEventListener("resize", fit);
try { var sv = JSON.parse(localStorage.getItem("taeki.profile")); if (sv && sv.name && D.chars[sv.ch]) profile = { name: cleanName(sv.name), ch: sv.ch }; } catch (e) {}
if (profile) { $("login").hidden = true; } else { showLogin(); }
recompute(); updateBtn(); connectRoom();
try { if (document.fonts && document.fonts.load) document.fonts.load("italic 700 10px 'Chakra Petch'").then(function () { build(); }, function () {}); } catch (e) {}
requestAnimationFrame(loop);
})();
