#!/usr/bin/env node

// buddy-reroll.js
// 暴力搜索：找到一个 userID，使得 buddy 是指定 legendary 动物
// 用法：node buddy-reroll.js [species]
//   species 可选值：duck goose blob cat dragon octopus owl penguin
//                  turtle snail ghost axolotl capybara cactus robot rabbit mushroom chonk
//   默认：dragon
//
// 逆向自 Claude Code cli.js 的 buddy 生成算法：
//   seed key = userID + "friend-2026-401"
//   hash     = FNV-1a 32bit (Xk_)
//   prng     = Mulberry32 变体 (Mk_)
//   rarity   = weighted pick from {common:60, uncommon:25, rare:10, epic:4, legendary:1}
//   species  = pick from 18 species list

const JD = String.fromCharCode;
const SPECIES = [
  JD(100,117,99,107),              // duck
  JD(103,111,111,115,101),         // goose
  JD(98,108,111,98),               // blob
  JD(99,97,116),                   // cat
  JD(100,114,97,103,111,110),      // dragon  ← 目标
  JD(111,99,116,111,112,117,115),  // octopus
  JD(111,119,108),                 // owl
  JD(112,101,110,103,117,105,110), // penguin
  JD(116,117,114,116,108,101),     // turtle
  JD(115,110,97,105,108),          // snail
  JD(103,104,111,115,116),         // ghost
  JD(97,120,111,108,111,116,108),  // axolotl
  JD(99,97,112,121,98,97,114,97),  // capybara
  JD(99,97,99,116,117,115),        // cactus
  JD(114,111,98,111,116),          // robot
  JD(114,97,98,98,105,116),        // rabbit
  JD(109,117,115,104,114,111,111,109), // mushroom
  JD(99,104,111,110,107),          // chonk
];

const RARITY_ORDER  = ["common", "uncommon", "rare", "epic", "legendary"];
const RARITY_WEIGHT = { common:60, uncommon:25, rare:10, epic:4, legendary:1 };
const SALT = "friend-2026-401";

// FNV-1a 32bit hash（Xk_ 函数）
function fnv1a(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Mulberry32 变体（Mk_ 函数）
function mulberry32(seed) {
  let K = seed >>> 0;
  return function () {
    K |= 0;
    K = (K + 1831565813) | 0;
    let t = Math.imul(K ^ (K >>> 15), 1 | K);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 从数组随机选一个（$T6 函数）
function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

// 按权重选 rarity（Pk_ 函数）
function pickRarity(rng) {
  const total = Object.values(RARITY_WEIGHT).reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (const key of RARITY_ORDER) {
    r -= RARITY_WEIGHT[key];
    if (r < 0) return key;
  }
  return "common";
}

// 生成 buddy bones（Zk_ 函数）
function rollBones(rng) {
  const rarity  = pickRarity(rng);
  const species = pick(rng, SPECIES);
  return { rarity, species };
}

// 完整流程（dh1 函数）：userID → bones
function getBones(userID) {
  const key  = userID + SALT;
  const hash = fnv1a(key);
  const rng  = mulberry32(hash);
  return rollBones(rng);
}

// 生成随机 64 位十六进制 userID（格式同真实 userID）
function randomUserID() {
  return Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join("");
}

// ── 参数解析 ──────────────────────────────────────────────────────────────────
const EMOJI = {
  duck: "🦆", goose: "🪿", blob: "🫧", cat: "🐱", dragon: "🐉",
  octopus: "🐙", owl: "🦉", penguin: "🐧", turtle: "🐢", snail: "🐌",
  ghost: "👻", axolotl: "🦎", capybara: "🐾", cactus: "🌵", robot: "🤖",
  rabbit: "🐰", mushroom: "🍄", chonk: "🐾",
};

const arg = process.argv[2]?.toLowerCase();

if (arg === "--list" || arg === "-l") {
  console.log("可用的 species：");
  SPECIES.forEach(s => console.log(`  ${EMOJI[s] || "✨"} ${s}`));
  process.exit(0);
}

const TARGET_SPECIES = arg || "dragon";
const TARGET_RARITY  = "legendary";

if (!SPECIES.includes(TARGET_SPECIES)) {
  console.error(`❌ 未知 species: "${TARGET_SPECIES}"`);
  console.error(`   可用值: ${SPECIES.join(", ")}`);
  console.error(`   或用 --list 查看完整列表`);
  process.exit(1);
}

const icon = EMOJI[TARGET_SPECIES] || "✨";

// ── 主循环 ────────────────────────────────────────────────────────────────────
console.log(`🔍 正在搜索 LEGENDARY ${TARGET_SPECIES.toUpperCase()} ${icon}...\n`);

let attempts = 0;
const startTime = Date.now();

while (true) {
  const uid   = randomUserID();
  const bones = getBones(uid);
  attempts++;

  // 每 500k 次打印进度
  if (attempts % 500_000 === 0) {
    const now     = Date.now();
    const elapsed = ((now - startTime) / 1000).toFixed(1);
    const rate    = (attempts / ((now - startTime) / 1000) / 1000).toFixed(0);
    process.stdout.write(`\r⏳ ${attempts.toLocaleString()} 次尝试 · ${elapsed}s · ${rate}k/s`);
  }

  if (bones.rarity === TARGET_RARITY && bones.species === TARGET_SPECIES) {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`\n\n${icon}✨ 找到了！经过 ${attempts.toLocaleString()} 次尝试（${elapsed}s）\n`);
    console.log(`  userID  : ${uid}`);
    console.log(`  rarity  : ${bones.rarity}  ★★★★★`);
    console.log(`  species : ${bones.species}`);
    console.log(`\n  将以下内容写入 ~/.claude.json，然后重启 Claude Code：`);
    console.log(`\n  "userID": "${uid}"`);
    break;
  }
}
