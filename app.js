"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const art = $("#art"),
  ctx = art.getContext("2d"),
  W = 1000,
  H = 1250;
const palettes = [
  ["Plum / Original", "#4C1269", "#f4eee3", "#ef7b42"],
  ["Cobalt / Butter", "#1947c4", "#f2eb95", "#f48eac"],
  ["Tomato / Rose", "#e44c2d", "#f5c3d0", "#642b51"],
  ["Forest / Mint", "#164e42", "#c8e3d2", "#ebbc3b"],
  ["Ink / Chalk", "#24242a", "#f3eee3", "#9f9bbb"],
  ["Lilac / Acid", "#7757b2", "#ddeb81", "#e9c5da"],
  ["Ocean / Tangerine", "#13677a", "#f9dfb0", "#ef743b"],
  ["Pink / Wine", "#c75180", "#f2dac7", "#5d1742"],
];
const names = [
  "OP ART",
  "BAUHAUS",
  "RIBBON",
  "MOIRÉ",
  "ORGANIC",
  "DE STIJL",
  "SPACE AGE",
  "MINIMAL",
  "SWISS",
  "MOBILE",
  "HALFTONE",
  "WEAVE",
  "WAVE",
  "PORTAL",
  "FOLD",
  "STACCATO",
  "FAN",
  "ECLIPSE",
  "BALANCE",
  "SIGNAL",
  "RIPPLE",
  "TERRACE",
  "TANGRAM",
  "PETAL GRID",
];
const seriesNotes = [
  "細い放射がつくる、視覚のリズム。",
  "円と幾何学を、遊びのために組み直す。",
  "斜めの帯が走る、動きのある平面。",
  "等間隔の輪郭に、ゆらぐ白い存在。",
  "大きな花弁と、やわらかな余白。",
  "直線と階段状の色面のコンポジション。",
  "繰り返すアーチに、未来のかたち。",
  "静かな色面に、ひとつの出会い。",
  "ずれた十字と広い余白の、端正な配置。",
  "宙に浮く色の断片、静かなバランス。",
  "大小の点がつくる、ゆるやかな濃淡。",
  "縦と横を織り合わせる、色の交差。",
  "大きくうねる波に、白い輪郭を。",
  "異なる窓からのぞく、もうひとつの空間。",
  "紙を折るように、平面へ奥行きを。",
  "短い線を重ねた、軽やかなテンポ。",
  "扇のように開く線と、中央の余白。",
  "重なる円と欠けた月、光のかたち。",
  "細い支点に、丸と四角をつり合わせる。",
  "等間隔の記号が奏でる、小さな合図。",
  "ずれたふたつの波紋と、静かな中心。",
  "段々に広がる面の、ゆっくりしたリズム。",
  "三角と曲面を自由に組む、かたちの遊び。",
  "繰り返す花弁、ところどころの小休止。",
];
let state = {
    pattern: 1,
    palette: 0,
    items: [{ id: "first", asset: 9, x: 530, y: 710, w: 420, r: 0 }],
  },
  selected = "first",
  mode = "cut",
  history = [];
const brandImage = new Image();
brandImage.src = "assets/omochi-touch-primary-purple.png";
const images = new Map();
function imageFor(index) {
  const src = ASSETS[index].src;
  if (!images.has(src)) {
    const img = new Image();
    img.onload = () => draw();
    img.onerror = () => tell("写真を読み込めませんでした。もう一度ページを開いてください。");
    images.set(src, img);
    img.src = src;
  }
  return images.get(src);
}
try {
  const v = JSON.parse(localStorage.getItem("omochi-cooking-v1"));
  if (
    v &&
    Number.isInteger(v.pattern) &&
    v.pattern < 24 &&
    v.pattern >= 0 &&
    Number.isInteger(v.palette) &&
    v.palette < 8 &&
    v.palette >= 0 &&
    Array.isArray(v.items) &&
    v.items.length <= 60 &&
    v.items.every(
      (o) =>
        ((o.type === "text" &&
          typeof o.text === "string" &&
          o.text.length <= 120 &&
          /^#[0-9a-f]{6}$/i.test(o.color)) ||
          (Number.isInteger(o.asset) && ASSETS[o.asset])) &&
        ["x", "y", "w", "r"].every((k) => Number.isFinite(o[k])),
    )
  ) {
    state = v;
    selected = v.items.at(-1)?.id;
  }
} catch {}
function emitAction(name, detail = {}) {
  try {
    document.dispatchEvent(
      new CustomEvent("omochi-action", { detail: { name, ...detail } }),
    );
  } catch {}
}
function tell(t) {
  $("#status").textContent = t;
}
function persist() {
  try {
    localStorage.setItem("omochi-cooking-v1", JSON.stringify(state));
  } catch {
    tell("保存領域が利用できません。PNGで保存してください。");
  }
}
function remember() {
  history.push(JSON.stringify(state));
  if (history.length > 50) history.shift();
  $("#undo").disabled = false;
}
function current() {
  return state.items.find((x) => x.id === selected);
}
function background(c, n, p, w = 1000, h = 1250) {
  c.save();
  c.scale(w / 1000, h / 1250);
  const [_, a, b, d] = palettes[p];
  c.fillStyle = b;
  c.fillRect(0, 0, 1000, 1250);
  c.fillStyle = a;
  c.strokeStyle = a;
  if (n === 0) {
    for (let i = 0; i < 46; i++) {
      let t = (i * Math.PI * 2) / 46;
      c.beginPath();
      c.moveTo(510, 630);
      c.arc(510, 630, 1800, t, t + 0.055);
      c.closePath();
      c.fill();
    }
    c.fillStyle = b;
    c.beginPath();
    c.ellipse(510, 630, 210, 310, -0.25, 0, Math.PI * 2);
    c.fill();
  }
  if (n === 1) {
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 4; x++) {
        c.fillStyle = (x + y) % 3 === 0 ? d : a;
        c.beginPath();
        c.arc(x * 270 + 95, y * 270 + 90, 125, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = b;
        c.beginPath();
        c.arc(x * 270 + 95, y * 270 + 90, 70, 0, Math.PI * 2);
        c.fill();
      }
  }
  if (n === 2) {
    c.save();
    c.translate(500, 625);
    c.rotate(-0.48);
    for (let j = 0; j < 19; j++) {
      c.fillStyle = j % 3 === 0 ? d : a;
      c.fillRect(-1400 + j * 155, -1600, 90, 3200);
    }
    c.restore();
  }
  if (n === 3) {
    c.lineWidth = 3;
    for (let i = 0; i < 66; i++) {
      c.beginPath();
      c.ellipse(370, 560, 50 + i * 18, 70 + i * 22, 0.7, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = d;
    c.beginPath();
    c.arc(790, 230, 100, 0, Math.PI * 2);
    c.fill();
  }
  if (n === 4) {
    c.fillStyle = a;
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(500, 625);
      c.rotate((i * Math.PI) / 2);
      c.beginPath();
      c.ellipse(0, -270, 205, 350, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.fillStyle = d;
    c.beginPath();
    c.arc(500, 625, 120, 0, Math.PI * 2);
    c.fill();
  }
  if (n === 5) {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? a : d;
      c.fillRect(i * 125, i * 110, 125, 1250 - i * 110);
    }
    c.fillStyle = b;
    c.fillRect(180, 250, 640, 470);
  }
  if (n === 6) {
    for (let i = 0; i < 12; i++) {
      c.strokeStyle = i % 2 ? b : a;
      c.lineWidth = 60;
      c.beginPath();
      c.roundRect(70 + i * 30, 80 + i * 35, 860 - i * 60, 1700, 430 - i * 30);
      c.stroke();
    }
  }
  if (n === 7) {
    c.fillStyle = a;
    c.fillRect(0, 0, 1000, 330);
    c.fillStyle = d;
    c.beginPath();
    c.arc(830, 1050, 350, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = a;
    c.lineWidth = 2;
    c.strokeRect(50, 50, 900, 1150);
  }

  if (n === 8) {
    c.fillStyle = a;
    c.fillRect(160, 0, 105, 1250);
    c.fillRect(0, 250, 1000, 105);
    c.fillStyle = d;
    c.fillRect(720, 855, 200, 200);
    c.fillStyle = b;
    c.fillRect(205, 295, 500, 500);
    c.strokeStyle = a;
    c.lineWidth = 3;
    c.strokeRect(205, 295, 500, 500);
  }
  if (n === 9) {
    c.strokeStyle = a;
    c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      let x = 170 + i * 215,
        y = 250 + (i % 2) * 200;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, y);
      c.stroke();
      c.fillStyle = i % 2 ? d : a;
      c.beginPath();
      c.ellipse(x, y + 95, 125, 85, i * 0.6, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = a;
    c.fillRect(90, 1020, 820, 12);
  }
  if (n === 10) {
    for (let y = 0; y < 15; y++)
      for (let x = 0; x < 12; x++) {
        let rad = 3 + 27 * (0.5 + 0.5 * Math.sin(x * 0.7 + y * 0.32));
        c.fillStyle = (x + y) % 7 === 0 ? d : a;
        c.beginPath();
        c.arc(45 + x * 85, 40 + y * 86, rad, 0, Math.PI * 2);
        c.fill();
      }
    c.fillStyle = b;
    c.beginPath();
    c.ellipse(500, 650, 240, 320, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (n === 11) {
    for (let i = 0; i < 7; i++) {
      c.fillStyle = a;
      c.fillRect(i * 170 - 60, 0, 70, 1250);
      c.fillStyle = d;
      c.fillRect(0, i * 190 + 35, 1000, 70);
    }
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < 7; x++)
        if ((x + y) % 2 === 0) {
          c.fillStyle = a;
          c.fillRect(x * 170 - 60, y * 190 + 35, 70, 70);
        }
  }
  if (n === 12) {
    for (let j = 0; j < 7; j++) {
      c.strokeStyle = j % 3 === 0 ? d : a;
      c.lineWidth = 65;
      c.beginPath();
      c.moveTo(-100, j * 180 - 180);
      c.bezierCurveTo(
        250,
        j * 180 + 450,
        700,
        j * 180 - 450,
        1100,
        j * 180 + 250,
      );
      c.stroke();
    }
  }
  if (n === 13) {
    c.fillStyle = a;
    c.fillRect(0, 0, 1000, 1250);
    for (let j = 0; j < 3; j++) {
      c.fillStyle = j === 1 ? d : b;
      c.beginPath();
      c.roundRect(100 + j * 280, 170 + j * 80, 220, 830 - j * 80, 110);
      c.fill();
    }
  }
  if (n === 14) {
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        let k = 250;
        c.fillStyle = (x + y) % 2 ? a : d;
        c.beginPath();
        c.moveTo(x * k, y * 320);
        c.lineTo((x + 1) * k, y * 320);
        c.lineTo(x * k, (y + 1) * 320);
        c.closePath();
        c.fill();
      }
    c.fillStyle = b;
    c.fillRect(230, 350, 540, 560);
  }
  if (n === 15) {
    c.lineWidth = 15;
    c.lineCap = "round";
    for (let y = 0; y < 10; y++)
      for (let x = 0; x < 8; x++) {
        c.strokeStyle = (x + y) % 4 ? a : d;
        c.beginPath();
        c.moveTo(x * 150 + 20, y * 130 + 50);
        c.lineTo(x * 150 + 70, y * 130 + 85);
        c.stroke();
      }
    c.lineCap = "butt";
  }
  if (n === 16) {
    c.fillStyle = a;
    c.beginPath();
    c.arc(50, 1200, 1100, -Math.PI / 2, 0);
    c.lineTo(50, 1200);
    c.fill();
    c.strokeStyle = b;
    c.lineWidth = 5;
    for (let j = 0; j < 32; j++) {
      let t = -Math.PI / 2 + (j * Math.PI) / 64;
      c.beginPath();
      c.moveTo(50, 1200);
      c.lineTo(50 + 1500 * Math.cos(t), 1200 + 1500 * Math.sin(t));
      c.stroke();
    }
    c.fillStyle = d;
    c.beginPath();
    c.arc(760, 200, 130, 0, Math.PI * 2);
    c.fill();
  }
  if (n === 17) {
    c.fillStyle = a;
    c.beginPath();
    c.arc(380, 570, 460, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = b;
    c.beginPath();
    c.arc(550, 440, 380, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = d;
    c.beginPath();
    c.arc(820, 1010, 160, 0, Math.PI * 2);
    c.fill();
  }
  if (n === 18) {
    c.strokeStyle = a;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(500, 180);
    c.lineTo(500, 1090);
    c.moveTo(140, 500);
    c.lineTo(870, 350);
    c.stroke();
    c.fillStyle = a;
    c.beginPath();
    c.arc(210, 430, 130, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = d;
    c.fillRect(700, 230, 200, 200);
    c.fillStyle = a;
    c.beginPath();
    c.moveTo(350, 1120);
    c.lineTo(650, 1120);
    c.lineTo(500, 940);
    c.fill();
  }
  if (n === 19) {
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 4; x++) {
        let u = x * 270 + 70,
          v = y * 270 + 40;
        c.fillStyle = (x + y) % 3 ? a : d;
        if ((x + y) % 2) {
          c.fillRect(u, v, 130, 30);
          c.fillRect(u + 50, v - 50, 30, 130);
        } else {
          c.beginPath();
          c.arc(u + 65, v + 15, 65, 0, Math.PI * 2);
          c.fill();
        }
      }
  }
  if (n === 20) {
    c.lineWidth = 5;
    for (let j = 0; j < 22; j++) {
      c.strokeStyle = a;
      c.beginPath();
      c.arc(20, 380, 80 + j * 31, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = d;
      c.beginPath();
      c.arc(980, 920, 80 + j * 31, 0, Math.PI * 2);
      c.stroke();
    }
  }
  if (n === 21) {
    for (let j = 0; j < 9; j++) {
      c.fillStyle = j % 3 === 0 ? d : j % 2 ? a : b;
      c.beginPath();
      c.roundRect(40 + j * 48, 40 + j * 58, 920 - j * 96, 1170 - j * 116, 10);
      c.fill();
    }
  }
  if (n === 22) {
    c.fillStyle = a;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(1000, 0);
    c.lineTo(0, 1000);
    c.fill();
    c.fillStyle = d;
    c.beginPath();
    c.moveTo(1000, 1250);
    c.lineTo(350, 1250);
    c.lineTo(1000, 600);
    c.fill();
    c.fillStyle = b;
    c.beginPath();
    c.arc(420, 420, 230, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = a;
    c.lineWidth = 5;
    c.strokeRect(520, 720, 300, 300);
  }
  if (n === 23) {
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 4; x++) {
        c.save();
        c.translate(x * 270 + 90, y * 270 + 80);
        c.rotate(((x + y) * Math.PI) / 2);
        c.fillStyle = (x + y) % 4 === 0 ? d : a;
        c.beginPath();
        c.ellipse(0, 0, 110, 47, Math.PI / 4, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.ellipse(0, 0, 110, 47, -Math.PI / 4, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
  }
  c.restore();
}
function textLayout(o) {
  const size = o.w / 8,
    lines = [];
  ctx.save();
  ctx.font = `bold ${size}px Nimbus,Helvetica,"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP",sans-serif`;
  for (const paragraph of o.text.split("\n")) {
    let line = "";
    for (const ch of paragraph) {
      if (line && ctx.measureText(line + ch).width > o.w) {
        lines.push(line);
        line = "";
      }
      line += ch;
    }
    lines.push(line);
  }
  ctx.restore();
  return {
    size,
    lines: lines.slice(0, 24),
    h: Math.max(1, Math.min(24, lines.length)) * size * 1.25,
  };
}
function drawText(c, o, selection) {
  const t = textLayout(o);
  c.save();
  c.translate(o.x, o.y);
  c.rotate((o.r * Math.PI) / 180);
  c.fillStyle = o.color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `bold ${t.size}px Nimbus,Helvetica,"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP",sans-serif`;
  t.lines.forEach((line, i) =>
    c.fillText(line, 0, -t.h / 2 + t.size * 0.625 + i * t.size * 1.25),
  );
  if (selection) {
    c.strokeStyle = "#ff8c48";
    c.lineWidth = 2;
    c.setLineDash([9, 7]);
    c.strokeRect(-o.w / 2 - 7, -t.h / 2 - 7, o.w + 14, t.h + 14);
  }
  c.restore();
}
const MIN_WIDTH = 80, MAX_WIDTH = 900;
function dims(o) {
  if (o.type === "text") return { h: textLayout(o).h };
  const a = ASSETS[o.asset], image = imageFor(o.asset),
    crop = (o.detail && a.detailCrop) || a.crop || [
      0,
      0,
      image.naturalWidth,
      image.naturalHeight,
    ];
  return { crop, h: o.w / (a.frameRatio || crop[2] / crop[3]) };
}
function drawItem(c, o, selection = false) {
  if (o.type === "text") {
    drawText(c, o, selection);
    return;
  }
  const asset = ASSETS[o.asset], i = imageFor(o.asset);
  if (!i.complete || !i.naturalWidth) return;
  let { crop, h } = dims(o);
  c.save();
  c.translate(o.x, o.y);
  c.rotate((o.r * Math.PI) / 180);
  if (asset.mode === "photo") {
    c.fillStyle = "#f5f0e6";
    c.fillRect(-o.w / 2 - 12, -h / 2 - 12, o.w + 24, h + 24);
  }
  let imageW = o.w, imageH = h;
  c.save();
  if (asset.paper) {
    c.fillStyle = asset.paper;
    c.fillRect(-o.w / 2, -h / 2, o.w, h);
    const fit = .92 * Math.min(o.w / crop[2], h / crop[3]);
    imageW = crop[2] * fit;
    imageH = crop[3] * fit;
  } else if (asset.mode === "cut") {
    c.shadowColor = "rgba(47, 32, 55, .24)";
    c.shadowBlur = 3 * Math.hypot(c.getTransform().a, c.getTransform().b);
    c.shadowOffsetY = 1;
  }
  c.drawImage(i, ...crop, -imageW / 2, -imageH / 2, imageW, imageH);
  c.restore();
  if (selection) {
    c.strokeStyle = "#ff8c48";
    c.lineWidth = 2;
    c.setLineDash([9, 7]);
    c.strokeRect(-o.w / 2 - 7, -h / 2 - 7, o.w + 14, h + 14);
    c.setLineDash([]);
    for (const x of [-o.w / 2 - 7, o.w / 2 + 7])
      for (const y of [-h / 2 - 7, h / 2 + 7]) {
        c.fillStyle = "#ff8c48";
        const radius = 4.5 * W / art.getBoundingClientRect().width;
        c.beginPath();
        c.arc(x, y, radius, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = "#fff";
        c.stroke();
      }
  }
  c.restore();
}
function draw(c = ctx, sel = true) {
  background(c, state.pattern, state.palette);
  state.items.forEach((o) => drawItem(c, o, sel && o.id === selected));
  c.fillStyle = palettes[state.palette][2];
  c.fillRect(35, 35, 240, 147);
  c.fillRect(0, 1165, 1000, 85);
  c.fillStyle = palettes[state.palette][1];
  if (brandImage.complete && brandImage.naturalWidth)
    c.drawImage(brandImage, 45, 46, 220, 123.75);
  else {
    c.font = "20px Nimbus,Helvetica,Arial,sans-serif";
    c.fillText("OMOCHI TOUCH", 50, 110);
  }
  c.fillRect(50, 1180, 900, 1);
  c.font = "18px Nimbus,Helvetica,Arial,sans-serif";
  c.fillText("OMOCHI × " + names[state.pattern], 50, 1210);
  c.textAlign = "right";
  c.fillText(
    "COMPOSITION / " + String(state.pattern + 1).padStart(2, "0"),
    950,
    1210,
  );
  c.textAlign = "left";
}
function refresh() {
  state.items.forEach((o) => {
    o.w = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, o.w));
  });
  draw();
  $("#seriesName").textContent = "OMOCHI × " + names[state.pattern];
  $("#seriesNote").textContent = seriesNotes[state.pattern];
  $("#edition").textContent =
    "COMPOSITION / " + String(state.pattern + 1).padStart(2, "0");
  $$(".pattern").forEach((b, i) =>
    b.setAttribute("aria-pressed", i === state.pattern),
  );
  $$(".palette").forEach((b, i) =>
    b.setAttribute("aria-pressed", i === state.palette),
  );
  $("#paletteName").textContent = palettes[state.palette][0];
  const o = current();
  $("#selectedName").textContent = o
    ? o.type === "text"
      ? "TEXT / " + o.text.slice(0, 16)
      : "OMOCHI / " + ASSETS[o.asset].label
    : "写真・文字を選択してください";
  $$(".edit input,.edit button").forEach(
    (e) => (e.disabled = e.id === "reset" ? false : !o),
  );
  if (o) {
    $("#size").max = MAX_WIDTH;
    $("#size").value = o.w;
    $("#rotation").value = o.r;
    $("#sizeVal").value = Math.round(o.w / 10) + "%";
    $("#rotationVal").value = Math.round(o.r) + "°";
  }
  const cropToggle = $("#cropToggle");
  cropToggle.hidden = !o || o.type === "text" || !ASSETS[o.asset].detailCrop;
  if (!cropToggle.hidden) {
    cropToggle.textContent = o.detail ? "写真全体を表示" : "おもちに寄る";
  }
  $("#undo").disabled = !history.length;
  syncTextEditor();
  persist();
}
names.forEach((name, i) => {
  let b = document.createElement("button");
  b.className = "pattern";
  b.setAttribute("aria-label", name + " アート");
  b.innerHTML =
    '<canvas width="100" height="100" aria-hidden="true"></canvas><span>' +
    name +
    "</span>";
  background(b.firstChild.getContext("2d"), i, 0, 100, 100);
  b.onclick = () => {
    remember();
    state.pattern = i;
    refresh();
    emitAction("art_select", { art_id: i });
  };
  $("#patterns").append(b);
});
palettes.forEach((p, i) => {
  let b = document.createElement("button");
  b.className = "palette";
  b.style.background = `linear-gradient(135deg,${p[1]} 50%,${p[2]} 50%)`;
  b.setAttribute("aria-label", p[0]);
  b.onclick = () => {
    remember();
    state.palette = i;
    refresh();
    emitAction("palette_select", { palette_id: i });
  };
  $("#palettes").append(b);
});
function photoMenu() {
  $("#photos").replaceChildren();
  const groups = mode === "cut"
    ? ["表情としぐさ", "横向きと寝姿", "立ち姿とおすわり", "ゲスト"]
    : ["カラー台紙", "ポートレート", "風景と暮らし"];
  for (const group of groups) {
    const heading = document.createElement("h3");
    heading.className = "photo-group";
    heading.textContent = group;
    $("#photos").append(heading);
    ASSETS.forEach((a, i) => {
      if (a.mode !== mode || a.group !== group) return;
      let b = document.createElement("button");
      b.className = "photo";
      b.setAttribute("aria-label", a.label + " を追加");
      let img = new Image();
      img.src = a.thumb || a.src;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      b.append(img);
      const caption = document.createElement("span");
      caption.className = "photo-caption";
      caption.textContent = a.caption;
      b.append(caption);
      b.onclick = () => {
        if (state.items.length >= 60) {
          tell("最大60枚まで配置できます。");
          return;
        }
        remember();
        let id = crypto.randomUUID();
        state.items.push({
          id,
          asset: i,
          x: 400 + Math.random() * 200,
          y: 550 + Math.random() * 150,
          w: a.initialW,
          ...(a.detailCrop ? { detail: true } : {}),
          r: 0,
        });
        selected = id;
        refresh();
        if (window.matchMedia("(max-width: 760px)").matches) {
          art.scrollIntoView({ block: "center", behavior: "instant" });
          art.focus({ preventScroll: true });
        }
        tell(a.caption + "を追加しました。");
        emitAction("photo_add", { asset_id: i });
      };
      $("#photos").append(b);
    });
  }
}
$("#cropToggle").onclick = () => {
  const o = current();
  if (!o || o.type === "text" || !ASSETS[o.asset].detailCrop) return;
  remember();
  o.detail = !o.detail;
  refresh();
};
$$("[data-mode]").forEach(
  (b) =>
    (b.onclick = () => {
      mode = b.dataset.mode;
      $$("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      photoMenu();
    }),
);
for (const [id, key] of [
  ["size", "w"],
  ["rotation", "r"],
]) {
  let e = $("#" + id);
  e.addEventListener("pointerdown", remember);
  e.addEventListener("change", () => emitAction("transform_end"));
  e.addEventListener("keydown", (e) => {
    if (e.key.startsWith("Arrow") || ["Home", "End", "PageUp", "PageDown"].includes(e.key)) remember();
  });
  e.oninput = () => {
    let o = current();
    if (o) {
      o[key] = +e.value;
      refresh();
    }
  };
}
$("#duplicate").onclick = () => {
  let o = current();
  if (!o || state.items.length >= 60) return;
  remember();
  let n = {
    ...o,
    id: crypto.randomUUID(),
    x: Math.min(950, o.x + 50),
    y: Math.min(1200, o.y + 50),
  };
  state.items.push(n);
  selected = n.id;
  refresh();
  emitAction("layer_duplicate");
};
$("#delete").onclick = () => {
  if (!current()) return;
  remember();
  state.items = state.items.filter((o) => o.id !== selected);
  selected = state.items.at(-1)?.id;
  refresh();
};
$("#front").onclick = () => {
  let o = current();
  if (!o) return;
  remember();
  state.items = state.items.filter((x) => x !== o);
  state.items.push(o);
  refresh();
};
$("#back").onclick = () => {
  let o = current();
  if (!o) return;
  remember();
  state.items = state.items.filter((x) => x !== o);
  state.items.unshift(o);
  refresh();
};
$("#undo").onclick = () => {
  if (!history.length) return;
  state = JSON.parse(history.pop());
  selected = state.items.at(-1)?.id;
  refresh();
};
$("#reset").onclick = () => {
  if (
    !confirm(
      "作品を最初から作り直しますか？\n写真・文字・背景の配置だけをリセットします。操作音・計測の設定は変わりません。\n実行後も「戻す」で復元できます。",
    )
  )
    return;
  remember();
  state = {
    pattern: 1,
    palette: 0,
    items: [{ id: "first", asset: 9, x: 530, y: 710, w: 420, r: 0 }],
  };
  selected = "first";
  refresh();
};
function point(e) {
  let r = art.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * W) / r.width,
    y: ((e.clientY - r.top) * H) / r.height,
  };
}
const activePointers = new Map();
let drag = null,
  gesture = null,
  corner = null;
function localPoint(p, o) {
  const angle = -o.r * Math.PI / 180, dx = p.x - o.x, dy = p.y - o.y;
  return { x: dx * Math.cos(angle) - dy * Math.sin(angle), y: dx * Math.sin(angle) + dy * Math.cos(angle) };
}
function onCorner(p, o) {
  if (!o || o.type === "text" || !imageFor(o.asset).naturalWidth) return false;
  const local = localPoint(p, o);
  const dx = Math.abs(local.x) - (o.w / 2 + 7);
  const dy = Math.abs(local.y) - (dims(o).h / 2 + 7);
  return Math.hypot(dx, dy) < 12 * W / art.getBoundingClientRect().width;
}
const alphaMasks = new Map();
function containsPoint(o, p) {
  if (o.type !== "text" && !imageFor(o.asset).naturalWidth) return false;
  const { x, y } = localPoint(p, o), { crop, h } = dims(o);
  if (Math.abs(x) > o.w / 2 || Math.abs(y) > h / 2) return false;
  if (o.type === "text" || ASSETS[o.asset].mode === "photo") return true;
  if (!alphaMasks.has(o.asset)) {
    const mask = document.createElement("canvas");
    mask.width = 96;
    mask.height = Math.max(1, Math.round(96 * crop[3] / crop[2]));
    const c = mask.getContext("2d", { willReadFrequently: true });
    c.drawImage(imageFor(o.asset), ...crop, 0, 0, mask.width, mask.height);
    alphaMasks.set(o.asset, c.getImageData(0, 0, mask.width, mask.height));
  }
  const mask = alphaMasks.get(o.asset);
  const mx = Math.min(mask.width - 1, Math.floor((x / o.w + .5) * mask.width));
  const my = Math.min(mask.height - 1, Math.floor((y / h + .5) * mask.height));
  return mask.data[(my * mask.width + mx) * 4 + 3] > 12;
}
function rotationFrom(start, angle) {
  return ((start + angle * 180 / Math.PI + 540) % 360) - 180;
}
function pair() {
  const p = [...activePointers.values()];
  return {
    cx: (p[0].x + p[1].x) / 2,
    cy: (p[0].y + p[1].y) / 2,
    distance: Math.max(1, Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y)),
    angle: Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x),
  };
}
art.onpointerdown = (e) => {
  if (e.button > 0 || activePointers.size >= 2) return;
  let p = point(e);
  if (activePointers.size === 0) {
    const handle = onCorner(p, current());
    const hit = handle ? current() : [...state.items].reverse().find(o => containsPoint(o, p));
    selected = hit?.id;
    if (!hit) {
      refresh();
      return;
    }
    remember();
    const dx = p.x - hit.x, dy = p.y - hit.y;
    if (handle) {
      corner = { w: hit.w, r: hit.r, distance: Math.max(1, Math.hypot(dx, dy)), angle: Math.atan2(dy, dx) };
    } else {
      drag = { id: hit.id, x: dx, y: dy };
    }
  }
  if (!current()) return;
  activePointers.set(e.pointerId, p);
  art.setPointerCapture(e.pointerId);
  if (activePointers.size === 2) {
    gesture = { ...pair(), item: { ...current() } };
    corner = null;
    drag = null;
  }
  refresh();
};
art.onpointermove = (e) => {
  if (!activePointers.has(e.pointerId)) return;
  const p = point(e);
  activePointers.set(e.pointerId, p);
  const o = current();
  if (!o) return;
  if (activePointers.size === 2 && gesture) {
    const g = pair(),
      scale = g.distance / gesture.distance,
      angle = g.angle - gesture.angle;
    const w = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, gesture.item.w * scale)),
      ratio = w / gesture.item.w;
    const dx = gesture.item.x - gesture.cx,
      dy = gesture.item.y - gesture.cy;
    o.w = w;
    o.r = rotationFrom(gesture.item.r, angle);
    o.x = Math.max(0, Math.min(W, g.cx + ratio * (dx * Math.cos(angle) - dy * Math.sin(angle))));
    o.y = Math.max(
      0,
      Math.min(H, g.cy + ratio * (dx * Math.sin(angle) + dy * Math.cos(angle))),
    );
  } else if (corner) {
    const dx = p.x - o.x, dy = p.y - o.y;
    o.w = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, corner.w * Math.hypot(dx, dy) / corner.distance));
    o.r = rotationFrom(corner.r, Math.atan2(dy, dx) - corner.angle);
  } else if (drag) {
    o.x = Math.max(0, Math.min(W, p.x - drag.x));
    o.y = Math.max(0, Math.min(H, p.y - drag.y));
  }
  draw();
  $("#size").value = o.w;
  $("#sizeVal").value = Math.round(o.w / 10) + "%";
  $("#rotation").value = o.r;
  $("#rotationVal").value = Math.round(o.r) + "°";
};
art.onpointerup = (e) => {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.delete(e.pointerId);
  gesture = null;
  corner = null;
  if (activePointers.size === 1 && current()) {
    const p = [...activePointers.values()][0];
    drag = { id: current().id, x: p.x - current().x, y: p.y - current().y };
  } else drag = null;
  refresh();
  if (activePointers.size === 0) emitAction("transform_end");
};
art.onpointercancel = (e) => {
  if (e && !activePointers.has(e.pointerId)) return;
  activePointers.clear();
  drag = null;
  gesture = null;
  corner = null;
  refresh();
};

art.onkeydown = (e) => {
  let o = current();
  if (e.key === "Delete" || e.key === "Backspace") {
    e.preventDefault();
    $("#delete").click();
  }
  if (
    o &&
    ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)
  ) {
    e.preventDefault();
    remember();
    const s = e.shiftKey ? 20 : 5;
    if (e.key === "ArrowLeft") o.x -= s;
    if (e.key === "ArrowRight") o.x += s;
    if (e.key === "ArrowUp") o.y -= s;
    if (e.key === "ArrowDown") o.y += s;
    o.x = Math.max(0, Math.min(W, o.x));
    o.y = Math.max(0, Math.min(H, o.y));
    refresh();
  }
};
let editorKey = null,
  editorBase = "",
  editorDirty = false;
const textDrafts = new Map();
function textDraft() {
  return $("#textEntry")
    .value.replace(/\r\n?/g, "\n")
    .slice(0, 120)
    .split("\n")
    .slice(0, 8)
    .join("\n");
}
function editorData() {
  return { text: textDraft(), color: $("#textColor").value };
}
function updateTextPreview() {
  const d = editorData(),
    has = d.text.trim().length > 0;
  editorDirty = JSON.stringify(d) !== editorBase;
  if (!editorDirty) textDrafts.delete(editorKey);
  $("#textPreview").textContent = has
    ? d.text
    : "ここにプレビューが表示されます";
  $("#textPreview").style.color = d.color;
  $("#textCount").textContent =
    d.text.length +
    " / 120 · " +
    (d.text ? d.text.split("\n").length : 0) +
    " / 8行";
  $("#addText").disabled = !has;
  $("#applyText").disabled = !has || !editorDirty;
  $("#discardText").hidden = !editorDirty;
  $("#textDraftStatus").textContent = editorDirty
    ? "まだ作品には反映されていません。下書きは文字を切り替えても保持します。"
    : editorKey === "new"
      ? "ことばと色を決めて「作品に追加」。"
      : "選択中の文字を編集中。変更は「変更を反映」で確定します。";
}
function syncTextEditor(force = false) {
  const o = current(),
    key = o?.type === "text" ? o.id : "new",
    base = JSON.stringify(
      key === "new"
        ? { text: "", color: "#4c1269" }
        : { text: o.text, color: o.color },
    );
  if (editorKey !== key) {
    if (editorKey && editorDirty) textDrafts.set(editorKey, editorData());
    editorKey = key;
    editorDirty = false;
    force = true;
  }
  if (force || (!editorDirty && editorBase !== base)) {
    editorBase = base;
    const d = textDrafts.get(key) || JSON.parse(base);
    $("#textEntry").value = d.text;
    $("#textColor").value = d.color;
  }
  $("#textMode").textContent =
    key === "new" ? "新規作成" : "選択した文字を編集";
  $("#textLabel").textContent =
    key === "new" ? "作品に入れることば" : "選択した文字の内容";
  $("#addText").hidden = key !== "new";
  $("#applyText").hidden = key === "new";
  const layerKey =
    JSON.stringify(
      state.items.filter((x) => x.type === "text").map((x) => [x.id, x.text]),
    ) + key;
  if ($("#textLayers").dataset.key !== layerKey) {
    $("#textLayers").dataset.key = layerKey;
    $("#textLayers").replaceChildren();
    for (const t of state.items.filter((x) => x.type === "text")) {
      let b = document.createElement("button");
      b.textContent = t.text.replace(/\n/g, " ").slice(0, 20) || "文字";
      b.setAttribute("aria-pressed", t.id === key);
      b.onclick = () => {
        selected = t.id;
        refresh();
      };
      $("#textLayers").append(b);
    }
  }
  updateTextPreview();
}
$("#textEntry").oninput = () => {
  const normalized = textDraft();
  if ($("#textEntry").value !== normalized) $("#textEntry").value = normalized;
  updateTextPreview();
};
$("#textColor").oninput = updateTextPreview;
$("#newText").onclick = () => {
  selected = null;
  refresh();
  $("#textEntry").focus?.();
};
$("#discardText").onclick = () => {
  textDrafts.delete(editorKey);
  editorDirty = false;
  syncTextEditor(true);
};
$("#addText").onclick = () => {
  const text = textDraft();
  if (!text.trim()) {
    tell("入れたい文字を入力してください。");
    return;
  }
  if (state.items.length >= 60) {
    tell("写真と文字は合計60個までです。");
    return;
  }
  remember();
  const id = crypto.randomUUID();
  state.items.push({
    id,
    type: "text",
    text,
    color: $("#textColor").value,
    x: 500,
    y: 650,
    w: 500,
    r: 0,
  });
  textDrafts.delete("new");
  editorDirty = false;
  selected = id;
  refresh();
  tell("文字を追加しました。写真と同じように移動・回転できます。");
  emitAction("text_add");
};
$("#applyText").onclick = () => {
  const o = current(),
    text = textDraft();
  if (o?.type !== "text") return;
  if (!text.trim()) {
    tell("文字を入力してください。消す場合は「削除」を。");
    return;
  }
  remember();
  o.text = text;
  o.color = $("#textColor").value;
  textDrafts.delete(o.id);
  editorDirty = false;
  refresh();
  tell("文字を更新しました。");
  emitAction("text_update");
};
// This only changes the saving instructions; sharing still uses feature detection.
const usesApplePhotos = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
if (usesApplePhotos) $("#export").firstChild.textContent = "写真に保存 ";
let exportFile = null,
  exportURL = null;
$("#export").onclick = async () => {
  const button = $("#export");
  button.disabled = true;
  try {
    if (document.fonts) await document.fonts.ready;
    await brandImage.decode();
    await Promise.all(
      [
        ...new Set(
          state.items.filter((o) => o.type !== "text").map((o) => o.asset),
        ),
      ].map((i) => imageFor(i).decode()),
    );
    let c = document.createElement("canvas");
    c.width = 2000;
    c.height = 2500;
    let q = c.getContext("2d");
    q.scale(2, 2);
    draw(q, false);
    const blob = await new Promise((resolve, reject) =>
      c.toBlob(
        (b) => (b ? resolve(b) : reject(Error("PNG generation failed"))),
        "image/png",
      ),
    );
    const url = URL.createObjectURL(blob);
    const preview = $("#exportImage");
    preview.src = url;
    try {
      await preview.decode();
    } catch {
      URL.revokeObjectURL(url);
      throw Error("Preview failed");
    }
    if (exportURL) URL.revokeObjectURL(exportURL);
    exportURL = url;
    $("#downloadLink").href = url;
    $("#openImage").href = url;
    exportFile = null;
    let share = false;
    try {
      exportFile = new File([blob], "OMOCHI-TOUCH.png", { type: "image/png" });
      share = typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [exportFile] });
    } catch {}
    $("#shareImage").hidden = !share;
    $("#exportTitle").textContent = usesApplePhotos ? "写真に保存" : "作品を保存";
    $("#photoSaveGuide").hidden = !usesApplePhotos;
    $("#photoSaveHelp").hidden = !usesApplePhotos;
    $("#fileSaveOptions").open = !usesApplePhotos;
    preview.setAttribute("aria-describedby", usesApplePhotos ? "photoSaveGuide" : "exportStatus");
    $("#exportStatus").textContent =
      "2000 × 2500 px・PNG";
    $("#downloadDialog").showModal();
    $("#downloadDialog").scrollTop = 0;
    tell("2000 × 2500 px の作品ができました。");
    emitAction("export_generated", { item_count: state.items.length });
  } catch (e) {
    tell(
      e.name === "SecurityError"
        ? "画像の安全制約で保存できませんでした。再読み込みしてお試しください。"
        : "画像を保存できませんでした。再読み込みしてお試しください。",
    );
  } finally {
    button.disabled = false;
  }
};
$("#shareImage").onclick = async () => {
  const button = $("#shareImage");
  if (!exportFile || button.disabled) return;
  button.disabled = true;
  try {
    // The file is ready before this tap so Safari keeps user activation.
    // A resolved share does not tell us whether the image was saved to Photos.
    await navigator.share({ files: [exportFile] });
  } catch (e) {
    if (e.name !== "AbortError")
      $("#exportStatus").textContent = usesApplePhotos
        ? "作品を長押しして「“写真”に保存」を選んでください。メニューが出ない場合は「画像だけを開く」からお試しください。"
        : "「PNGをダウンロード」または「画像だけを開く」から保存してください。";
  } finally {
    button.disabled = false;
  }
};
$("#downloadLink").onclick = () => {
  $("#exportStatus").textContent = usesApplePhotos
    ? "PNGをファイルとして保存します。写真に保存するときは、上の作品を長押ししてください。"
    : "ダウンロードが始まらない場合は「画像だけを開く」から保存してください。";
};
$("#closeDialog").onclick = () => $("#downloadDialog").close();
photoMenu();
refresh();

if (document.fonts) document.fonts.ready.then(() => draw());

brandImage
  .decode()
  .then(() => draw())
  .catch(() =>
    tell("ロゴの読み込みに失敗しました。再読み込みしてお試しください。"),
  );
