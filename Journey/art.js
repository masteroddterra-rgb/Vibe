'use strict';

const JourneyArt = (() => {
  const meadow = new Image();
  const sheet = new Image();
  meadow.src = JourneyPictures.meadow;
  sheet.src = JourneyPictures.sheet;
  const painted = () => meadow.naturalWidth && sheet.naturalWidth;
  const scenery = new Image();
  const wildlife = new Image();
  scenery.src = JourneyFieldArt.scenery;
  wildlife.src = JourneyFieldArt.wildlife;
  const nearScenery = new Image();
  const nearWildlife = new Image();
  nearScenery.src = JourneyNearArt.scenery;
  nearWildlife.src = JourneyNearArt.wildlife;
  const worldScenery = new Image();
  const worldWildlife = new Image();
  worldScenery.src = JourneyWorldArt.scenery;
  worldWildlife.src = JourneyWorldArt.wildlife;
  const ready = Promise.allSettled([meadow, sheet, scenery, wildlife, nearScenery, nearWildlife, worldScenery, worldWildlife].map(image => image.decode()));
  const rows = { brook: 0, woods: 1, island: 2 };
  // Atlas source rectangle and display width at unit scale.
  // Panel index and source height to keep the path centered at y=555.
  const nearRows = { market: [0, 508], hill: [1, 505], station: [2, 481] };
  // Source y and height keep each path centered at canvas y=555.
  const worldRows = { airport: [2, 430], wetland: [445, 432], seattle: [889, 431], tundra: [1332, 431] };
  const worldPortraits = {
    heron: [80, 40, 345, 465, 74],
    fox: [583, 64, 343, 431, 75],
    reindeer: [1045, 11, 426, 492, 112],
    'snow-bird': [113, 640, 324, 294, 45],
    'polar-fox': [575, 535, 366, 432, 75]
  };
  const nearPortraits = {
    cat: [122, 51, 396, 531, 59],
    magpie: [633, 118, 558, 451, 75],
    pigeon: [114, 694, 447, 480, 49],
    'white-butterfly': [650, 744, 537, 380, 39]
  };
  const portraits = {
    duck: [38, 60, 356, 352, 54],
    sparrow: [480, 76, 386, 317, 44],
    kingfisher: [896, 69, 391, 326, 52],
    squirrel: [1362, 46, 388, 362, 56],
    hedgehog: [30, 526, 382, 300, 52],
    deer: [469, 447, 370, 411, 74],
    gull: [910, 500, 405, 350, 60],
    'red-lily': [1401, 482, 303, 377, 41]
  };
  function garden(c) {
    c.drawImage(meadow, 0, 0, 1200, 646);
  }

  function house(c, x, opening, scale) {
    c.save();
    c.translate(x, 531);
    c.scale(scale, scale);
    c.drawImage(sheet, 40, 0, 821, 677, -418, -608, 821, 677);
    // Left hinge stays on the jamb throughout the swing.
    c.drawImage(sheet, 924, 155, 250, 476, -63, -235, 126 * (1 - .94 * opening), 235);
    c.restore();
  }

  const ink = '#52624c';
  const skies = {
    home: ['#e6edda', '#a7c69a', '#cad7a1'], yard: ['#e3ecd5', '#a2c49a', '#d6dda2'],
    brook: ['#deede6', '#9bbc9a', '#bbd6ad'], market: ['#f2e5cf', '#b1c396', '#dfcfa1'],
    woods: ['#e1ead4', '#87af88', '#b7ca9c'], hill: ['#e0ebde', '#a0bb9b', '#c8d39c'],
    station: ['#e2e9e3', '#a8b9ad', '#d2d8af'], airport: ['#dce9ea', '#a4bdbc', '#c2d3b1'],
    island: ['#d9ebeb', '#90bcc1', '#b4cf9f'], wetland: ['#e4ead3', '#a2b99f', '#d1d6a0'],
    seattle: ['#e6e8ee', '#a1baba', '#bbc9ae'], tundra: ['#e0ebf1', '#a6bdce', '#d0dddf']
  };

  function shape(c, fill, draw, stroke) {
    c.beginPath();
    draw();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.stroke(); }
  }

  function oval(c, x, y, rx, ry, fill, stroke, angle = 0) {
    shape(c, fill, () => c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2), stroke);
  }

  function line(c, color, width, points) {
    c.lineWidth = width;
    c.lineCap = 'round';
    shape(c, null, () => points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)), color);
  }

  function polygon(c, fill, points, stroke) {
    shape(c, fill, () => {
      points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
      c.closePath();
    }, stroke);
  }

  function cloud(c, x, y, size) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    oval(c, 0, 0, 46, 10, '#fff8e4');
    oval(c, -13, -8, 18, 11, '#fff8e4');
    oval(c, 8, -10, 23, 14, '#fff8e4');
    c.restore();
  }

  function tree(c, x, y, size, type = 0) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    const greens = ['#869f70', '#9fb681', '#718e69'];
    line(c, '#7b7659', 7, [[0, 0], [-2, -52]]);
    if (type === 2) {
      polygon(c, greens[type], [[-28, -24], [-18, -44], [-24, -44], [-11, -60], [-16, -60], [0, -88], [17, -60], [11, -60], [25, -44], [18, -44], [30, -24]]);
    } else {
      oval(c, 0, -56, 26, 33, greens[type]);
      oval(c, -15, -43, 19, 19, greens[type]);
      oval(c, 14, -47, 22, 24, greens[type]);
      line(c, '#647d58', 1.3, [[-1, -20], [-1, -57], [6, -65]]);
    }
    c.restore();
  }

  function flower(c, x, y, height, color) {
    line(c, '#718157', 1.4, [[x, y], [x + 2, y - height]]);
    oval(c, x - 2, y - 4, 4, 1.7, '#82965f', null, .45);
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      oval(c, x + 2 + 3.5 * Math.cos(angle), y - height + 3.5 * Math.sin(angle), 2.9, 2.9, color);
    }
    oval(c, x + 2, y - height, 1.7, 1.7, '#d6a448');
  }

  function cottage(c, x, y, size, tiled = false, door = 0, rear = false) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.lineWidth = 2;
    c.fillStyle = '#e9d7ab';
    c.fillRect(-59, -73, 118, 72);
    c.fillStyle = '#f3e4ba';
    c.fillRect(-59, -70, 31, 67);
    if (!tiled) {
      c.fillStyle = '#9e6d59';
      c.fillRect(26, -116, 15, 40);
    }
    const roof = tiled ? '#71847d' : '#b96c50';
    polygon(c, roof, [[-74, -70], [-52, -100], [-35, -109], [35, -109], [52, -100], [74, -70]], '#6f6551');
    line(c, tiled ? '#576b65' : '#995940', 1.3, [[-61, -83], [61, -83]]);
    line(c, tiled ? '#576b65' : '#995940', 1.3, [[-48, -96], [48, -96]]);
    c.fillStyle = '#403b2c';
    c.fillRect(-12, -52, 25, 51);
    if (door < .98) {
      const edge = 13 - door * 24;
      polygon(c, rear ? '#788d88' : '#798966', [[-12, -52], [edge, -52 + door * 8], [edge, -1 - door * 10], [-12, -1]]);
      oval(c, edge - 3 * (1 - door), -25, 1.6, 1.6, '#e7c97b');
    }
    for (const w of rear ? [-36] : [-36, 37]) {
      c.fillStyle = '#f8e9b1';
      c.fillRect(w - 10, -53, 20, 21);
      c.strokeStyle = '#856d50';
      c.strokeRect(w - 10, -53, 20, 21);
      line(c, '#856d50', 1, [[w, -53], [w, -32]]);
      line(c, '#856d50', 1, [[w - 10, -43], [w + 10, -43]]);
      c.fillStyle = '#aa7956';
      c.fillRect(w - 12, -32, 24, 4);
    }
    c.restore();
  }

  function landmark(c, kind, x, y, size) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    if (kind === 'home' || kind === 'yard') cottage(c, 0, 0, 1);
    if (kind === 'market') {
      cottage(c, -76, 0, .74, true);
      cottage(c, 4, -3, .85, true);
      cottage(c, 86, 0, .66, true);
    }
    if (kind === 'woods') for (let i = 0; i < 7; i++) tree(c, (i - 3) * 33, 4, .8 + (i % 3) * .25, 2);
    if (kind === 'hill') {
      polygon(c, '#9bac9a', [[-127, 0], [-80, -60], [-42, -74], [-18, -113], [8, -122], [53, -80], [81, -66], [128, 0]]);
      polygon(c, '#b7bca3', [[-92, 0], [-37, -66], [-18, -113], [8, -122], [25, -101], [11, -94], [20, -78], [-10, -72], [-8, -55], [-28, -44], [-2, 0]]);
    }
    if (kind === 'brook' || kind === 'wetland') {
      oval(c, 0, 0, 129, 24, '#91bdb4');
      for (let i = 0; i < 6; i++) line(c, '#e2e9ca', 1.3, [[-98 + i * 35, (i % 2) * 9], [-84 + i * 35, (i % 2) * 9]]);
      if (kind === 'brook') {
        shape(c, null, () => { c.moveTo(-65, 2); c.quadraticCurveTo(0, -62, 65, 2); }, '#8b7257');
        c.lineWidth = 3;
        shape(c, null, () => { c.moveTo(-65, -11); c.quadraticCurveTo(0, -75, 65, -11); }, '#8b7257');
        for (let i = -54; i <= 54; i += 18) {
          const railY = -43 + 32 * (i / 65) ** 2;
          line(c, '#8b7257', 2, [[i, railY], [i, railY + 13]]);
        }
      } else {
        for (let i = 0; i < 15; i++) {
          const stemX = (i - 7) * 15;
          const stemY = -13 - (i * 23 % 29);
          line(c, '#81915d', 1.8, [[stemX, 8], [stemX + 4, stemY]]);
          oval(c, stemX + 4, stemY, 2, 5, '#ac8c55');
        }
      }
    }
    if (kind === 'station' || kind === 'airport') {
      c.fillStyle = '#ede0bc';
      c.fillRect(-92, -54, 184, 54);
      polygon(c, kind === 'station' ? '#a67658' : '#82a6a7', [[-105, -52], [-84, -77], [77, -77], [104, -52]]);
      for (let i = -75; i <= 70; i += 22) {
        c.fillStyle = '#9ab8ae';
        c.fillRect(i, -46, 15, 25);
      }
      if (kind === 'airport') {
        polygon(c, '#f9f2dc', [[-69, -91], [-42, -90], [-30, -109], [-21, -109], [-25, -91], [31, -89], [40, -84], [27, -81], [-65, -83], [-78, -99], [-71, -99]]);
        c.fillStyle = '#7f9fa0';
        c.fillRect(62, -108, 11, 45);
        c.fillRect(55, -113, 25, 13);
      } else {
        oval(c, 0, -65, 8, 8, '#fff5d5', '#8c7755');
        line(c, '#7f6951', 1.6, [[0, -70], [0, -65], [4, -64]]);
      }
    }
    if (kind === 'island') {
      oval(c, 8, 4, 148, 27, '#87b9b6');
      polygon(c, '#8da18c', [[-94, -4], [-65, -29], [-25, -61], [10, -59], [31, -63], [92, -5]]);
      for (let i = 0; i < 7; i++) oval(c, -83 + i * 27, 8 + i % 2 * 5, 11, 5, '#6f8476');
    }
    if (kind === 'seattle') {
      for (let i = 0; i < 8; i++) {
        const height = 26 + (i * 17 % 42);
        c.fillStyle = i % 2 ? '#8ca2a1' : '#a4b2ab';
        c.fillRect(-116 + i * 30, -height, 25, height);
      }
      line(c, '#697d83', 4, [[-22, 0], [-15, -95], [-15, -121]]);
      line(c, '#697d83', 3, [[-6, 0], [-15, -95]]);
      oval(c, -15, -99, 30, 8, '#728c8e');
      oval(c, -15, -103, 21, 6, '#e4d9b3');
    }
    if (kind === 'tundra') {
      polygon(c, '#9eb4c0', [[-143, 0], [-92, -63], [-62, -72], [-23, -112], [-8, -107], [13, -73], [40, -87], [120, 0]]);
      polygon(c, '#f5f3e6', [[-94, -60], [-62, -72], [-23, -112], [-8, -107], [13, -73], [40, -87], [65, -55], [38, -64], [27, -47], [11, -64], [-10, -59], [-24, -77], [-48, -54], [-63, -63]]);
    }
    c.restore();
  }

  function landscape(c, kind, drift = 0, cover = false) {
    if (worldScenery.naturalWidth && Object.hasOwn(worldRows, kind)) {
      const [top, height] = worldRows[kind];
      c.drawImage(worldScenery, 1, top, 885, height,
        -Math.min(96, drift * .33), 0, 1296, 646);
      return;
    }
    if (nearScenery.naturalWidth && Object.hasOwn(nearRows, kind)) {
      const [row, height] = nearRows[kind];
      c.drawImage(nearScenery, 1, row * 512 + 2, 1022, height,
        -Math.min(96, drift * .33), 0, 1296, 646);
      return;
    }
    if (scenery.naturalWidth && Object.hasOwn(rows, kind)) {
      // Leave a small inset between panels to avoid sampling the adjacent sky.
      c.drawImage(scenery, 1, rows[kind] * 512 + 2, 1022, 508,
        -Math.min(96, drift * .33), 0, 1296, 646);
      return;
    }
    if (painted() && (kind === 'home' || kind === 'yard')) {
      garden(c);
      house(c, 230, 0, .51);
      return;
    }
    const [sky, hill, field] = skies[kind] || skies.home;
    const gradient = c.createLinearGradient(0, 0, 0, 430);
    gradient.addColorStop(0, sky);
    gradient.addColorStop(1, '#f8edcd');
    c.fillStyle = gradient;
    c.fillRect(0, 0, 1200, 620);
    oval(c, cover ? 979 : 902, 132, 54, 54, '#f5e4aa');
    cloud(c, 180 - drift * .10, 137, 1.36);
    cloud(c, 998 - drift * .10, 208, 1.24);
    cloud(c, 1094 - drift * .10, 101, .85);
    const lower = cover ? 70 : 0;
    shape(c, hill, () => {
      c.moveTo(0, 300 + lower);
      c.bezierCurveTo(214, 200 + lower, 322, 344 + lower, 500, 304 + lower);
      c.bezierCurveTo(778, 240 + lower, 831, 191 + lower, 1200, 294 + lower);
      c.lineTo(1200, 620); c.lineTo(0, 620); c.closePath();
    });
    shape(c, field, () => {
      c.moveTo(0, 399 + lower * .60);
      c.bezierCurveTo(275, 429, 406, 342 + lower, 620, 386 + lower * .60);
      c.bezierCurveTo(864, 441, 974, 307 + lower * .55, 1200, 371 + lower * .48);
      c.lineTo(1200, 620); c.lineTo(0, 620); c.closePath();
    });
    if (cover) {
      landmark(c, 'home', 398, 483, 1.02);
      landmark(c, 'hill', 801, 434, 1.12);
    } else {
      landmark(c, kind, 680 - drift * .47, 432, 1.59);
    }
    for (let i = 0; i < 11; i++) {
      const x = ((i * 123 + 29 - drift * .53) % 1300 + 1300) % 1300 - 53;
      const y = 422 + (i * 19 % 42) + (cover ? 39 : 0);
      if (Math.abs(x - (cover ? 417 : 680 - drift * .47)) > 125) tree(c, x, y, .52 + (i * 13 % 55) / 65, i % 3);
    }
    shape(c, '#e9d3a5', () => {
      c.moveTo(0, 504); c.bezierCurveTo(400, 486, 670, 555, 1200, 485);
      c.lineTo(1200, 560); c.bezierCurveTo(715, 619, 354, 539, 0, 596); c.closePath();
    });
    for (let i = 0; i < 75; i++) {
      const x = ((i * 139 + 941 - drift * .9) % 1230 + 1230) % 1230 - 15;
      const y = i % 2 ? 602 + i * 29 % 24 : 475 + i * 31 % 19;
      if (i % 3) line(c, '#8b9b67', 1.4, [[x, y], [x - 3, y - 5 - i % 5]]);
      else flower(c, x, y, 7 + i % 10, i % 4 ? '#fff1c8' : '#e2a089');
    }
  }

  function billiards(c, { travel = 0, power = 0, aim = 0, aiming = false, rolling = false } = {}) {
    const x = 620;
    const ballY = 297;
    const radius = 37;
    const pivotY = 612;
    const spread = Math.asin(radius * .8 / (pivotY - ballY));
    const angle = aim * spread;
    const light = c.createRadialGradient(x, 282, 90, x, 282, 640);
    light.addColorStop(0, '#504537');
    light.addColorStop(1, '#171c19');
    c.fillStyle = light;
    c.fillRect(0, 0, 1200, 620);
    for (const y of [380, 433, 490, 550, 610]) line(c, '#222722', 2, [[0, y], [1200, y]]);
    oval(c, x, 573, 257, 33, '#171b18b5');
    polygon(c, '#674e3b', [[366, 530], [874, 530], [871, 573], [369, 573]]);
    line(c, '#8a694e', 2, [[385, 557], [855, 557]]);
    c.lineWidth = 3;
    polygon(c, '#b78f66', [[442, 54], [798, 54], [874, 536], [366, 536]], '#d8b58c');
    polygon(c, '#385240', [[462, 77], [778, 77], [846, 511], [394, 511]]);
    const felt = c.createLinearGradient(0, 86, 0, 498);
    felt.addColorStop(0, '#4d7353');
    felt.addColorStop(1, '#395e46');
    polygon(c, felt, [[470, 86], [770, 86], [834, 498], [406, 498]]);
    for (const mark of [-2, -1, 0, 1, 2]) {
      oval(c, x + mark * 48, 65, 2.5, 1.5, '#edcda4');
      oval(c, x + mark * 73, 523, 3, 2, '#edcda4');
    }
    for (const [px, py] of [[462, 79], [778, 79], [428, 293], [812, 293], [396, 505], [844, 505]]) {
      oval(c, px, py, 10, 6, '#263329');
    }

    if (aiming) {
      const arcStart = -Math.PI / 2 - spread;
      const arcEnd = -Math.PI / 2 + spread;
      const guideRadius = 488;
      c.lineWidth = 1.5;
      shape(c, '#e8efb933', () => {
        c.moveTo(x, pivotY);
        c.arc(x, pivotY, guideRadius, arcStart, arcEnd);
        c.closePath();
      }, '#d7e5b78a');
      c.lineWidth = 3;
      shape(c, null, () => c.arc(x, pivotY, guideRadius - 10, arcStart, arcEnd), '#e0edc1');
      line(c, '#eaf5cb', 2, [[x, pivotY - guideRadius + 4], [x, pivotY - guideRadius + 24]]);
      line(c, '#e1ebba92', 1.4, [[x, 142], [x, 565]]);
      line(c, '#f5edbeb0', 1.4, [[x, pivotY], [x + Math.sin(angle) * 475, pivotY - Math.cos(angle) * 475]]);
    }

    const impact = .18;
    if (!rolling || travel < .36) {
      const offset = (pivotY - ballY) * Math.sin(angle);
      const contact = (pivotY - ballY) * Math.cos(angle) - Math.sqrt(radius ** 2 - offset ** 2);
      const pullBack = 20 + 42 * power;
      const stroke = rolling ? pullBack * Math.min(1, travel / impact) : 0;
      const reach = contact - pullBack + stroke;
      c.save();
      c.translate(x, pivotY);
      c.rotate(angle);
      c.lineWidth = 2;
      polygon(c, '#bc9569', [[-9, 12], [-4.25, -reach], [4.25, -reach], [9, 12]], '#493d2d');
      line(c, '#ecc99a', 2, [[-3, -20], [-1.7, -reach + 2]]);
      line(c, '#e6ddbd', 7, [[-3, -reach + 5], [3, -reach + 5]]);
      line(c, '#393e32', 6, [[-5, -36], [5, -36]]);
      c.restore();
    }

    const roll = Math.max(0, (travel - impact) / (1 - impact));
    const distance = (1 - (1 - roll) ** 2) * (115 + 45 * power);
    const bx = x + Math.sin(angle) * distance;
    const by = ballY - Math.cos(angle) * distance;
    const r = radius - roll * 7;
    oval(c, bx + 2, by + r * .82, r * 1.05, r * .38, '#172c2166');
    const shine = c.createRadialGradient(bx - r * .3, by - r * .4, 1, bx, by, r);
    shine.addColorStop(0, '#fff9e9');
    shine.addColorStop(1, '#d5c7ab');
    c.lineWidth = 1.8;
    oval(c, bx, by, r, r, shine, '#94866a');
    if (aiming) {
      oval(c, bx, by, 7, 7, null, '#6a8367');
      const contactX = x + (pivotY - ballY) * Math.tan(angle);
      oval(c, contactX, by, 3.8, 3.8, Math.abs(aim) <= .12 ? '#2d6e51' : '#725747');
    }
  }

  function fence(c, from, to, y) {
    line(c, '#aa855d', 6, [[from, y - 24], [to, y - 24]]);
    line(c, '#b2956a', 5, [[from, y - 10], [to, y - 10]]);
    c.lineWidth = 1.4;
    for (let post = from; post <= to; post += 16) {
      polygon(c, '#d6bc89', [[post - 4, y], [post - 4, y - 32], [post, y - 37], [post + 4, y - 32], [post + 4, y]], '#9c845d');
    }
  }

  function yard(c, doorX, door, rear) {
    if (painted()) {
      garden(c);
      const mobile = doorX === 371 || doorX === 829;
      house(c, doorX, door, mobile ? .36 : .52);
      const fenceX = rear ? doorX - 154 : doorX + (600 - doorX) * .56;
      const width = mobile ? 90 : 151;
      c.drawImage(sheet, 134, 705, 526, 221, fenceX - width / 2, 533 - width * .42, width, width * .42);
      if (!rear) {
        friend(c, { kind: 'rabbit' }, mobile ? 772 : 854, 529, 1.65);
        friend(c, { kind: 'dandelion' }, mobile ? 700 : 760, 551, 1.1);
      }
      return;
    }
    landscape(c, 'opening');
    oval(c, doorX, 535, 107, 13, '#74865144');
    cottage(c, doorX, 531, 1.53, false, door, rear);
    polygon(c, '#c8b796', [[doorX - 19, 530], [doorX + 19, 530], [doorX + 26, 538], [doorX - 26, 538]]);
    const fenceStart = doorX + (rear ? -183 : 93);
    fence(c, fenceStart, fenceStart + 90, 502);
  }

  function homecoming(c, { progress, traveler, motion, startX, doorX }) {
    const arrive = .72;
    const door = Math.max(0, Math.min(1, (progress - .38) / .14, (.82 - progress) / .1));
    yard(c, doorX, door, true);
    if (progress >= arrive) return;
    const approach = motion ? progress / arrive : .6;
    const x = startX + (doorX - startX) * approach;
    const entry = Math.max(0, (progress - .57) / (arrive - .57));
    c.save();
    c.globalAlpha = 1 - entry ** 3;
    const turn = (x - startX) / 31;
    ball(c, x, 555 - 24 * entry, 1.13 - .6 * entry, traveler ? Math.sin(turn) * .15 : turn, traveler);
    c.restore();
  }

  function ball(c, x, y, scale, turn = 0, traveler = true) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    oval(c, 1, 0, 32, 6, '#88735145');
    c.translate(0, -28);
    c.rotate(turn);
    if (painted()) {
      if (traveler) c.drawImage(sheet, 483, 933, 268, 297, -31, -46, 65, 74);
      else c.drawImage(sheet, 117, 984, 239, 242, -28, -28, 56, 56);
      c.restore();
      return;
    }
    c.lineWidth = 2.2;
    oval(c, 0, 0, 27, 27, '#fff2cf', '#806c50');
    oval(c, -9, -12, 10, 5, '#fffbe6', null, -.35);
    if (traveler) {
      oval(c, -6, 0, 2.6, 3.7, ink);
      oval(c, 10, 0, 2.6, 3.7, ink);
      oval(c, -13, 6, 4, 2.1, '#e8a990');
      oval(c, 16, 6, 4, 2.1, '#e8a990');
      shape(c, null, () => { c.moveTo(-2, 7); c.quadraticCurveTo(2, 12, 6, 7); }, ink);
      polygon(c, '#bb6e50', [[13, 19], [36, 14], [32, 24], [20, 26]], '#a9644a');
      shape(c, '#bd7353', () => { c.moveTo(-22, 14); c.quadraticCurveTo(1, 27, 25, 13); c.lineTo(23, 22); c.quadraticCurveTo(0, 34, -19, 22); c.closePath(); });
    } else {
      shape(c, null, () => { c.moveTo(-20, -13); c.quadraticCurveTo(4, -4, 17, 19); }, '#c78b6c');
      shape(c, null, () => { c.moveTo(-24, -6); c.quadraticCurveTo(0, 1, 11, 25); }, '#dca78b');
    }
    c.restore();
  }

  function friend(c, animal, x, y, size, id) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    oval(c, 0, 0, 23, 5, '#8873513b');
    const atlas = worldPortraits[id] ? worldWildlife : nearPortraits[id] ? nearWildlife : wildlife;
    if (atlas.naturalWidth && (worldPortraits[id] || nearPortraits[id] || portraits[id])) {
      const [sx, sy, sw, sh, width] = worldPortraits[id] || nearPortraits[id] || portraits[id];
      const height = width * sh / sw;
      c.drawImage(atlas, sx, sy, sw, sh, -width / 2, -height, width, height);
      c.restore();
      return;
    }
    if (painted() && animal.kind === 'rabbit') {
      c.drawImage(sheet, 909, 926, 207, 301, -27, -81, 54, 81);
      c.restore();
      return;
    }
    if (painted() && (animal.kind === 'dandelion' || animal.color === '#ebc66d')) {
      c.drawImage(sheet, 779, 675, 321, 251, -33, -51, 66, 51);
      c.restore();
      return;
    }
    if (animal.kind === 'flower') {
      c.scale(1.7, 1.7);
      flower(c, 0, 0, 27, animal.color);
      oval(c, 0, -27, .7, .8, ink);
      oval(c, 4, -27, .7, .8, ink);
      c.restore();
      return;
    }
    if (animal.kind === 'butterfly') {
      c.translate(0, -30);
      c.lineWidth = 1.2;
      for (const side of [-1, 1]) {
        oval(c, side * 11, -5, 7, 11, animal.color, '#99825c', side * -.54);
        oval(c, side * 8, 5, 6, 6, '#efddae', '#99825c', side * .5);
        line(c, '#75674e', 1.2, [[0, -7], [side * 5, -14], [side * 7, -15]]);
      }
      oval(c, 0, 0, 2, 8, '#7a7053');
      c.restore();
      return;
    }
    const color = animal.color;
    const kind = animal.kind;
    c.lineWidth = 1.7;
    if (kind === 'fox' || kind === 'squirrel') oval(c, -22, -15, 19, 9, color, '#786b55', -.70);
    if (kind === 'rabbit') {
      oval(c, -9, -47, 5.8, 16, color, '#786b55', -.23);
      oval(c, 8, -48, 5.8, 16, color, '#786b55', .14);
      oval(c, -9, -50, 2.5, 9, '#dcae9a', null, -.23);
      oval(c, 8, -51, 2.5, 9, '#dcae9a', null, .14);
    }
    if (kind === 'fox' || kind === 'cat') {
      polygon(c, color, [[-24, -49], [-8, -39], [-19, -28]], '#786b55');
      polygon(c, color, [[23, -49], [8, -39], [19, -28]], '#786b55');
    }
    if (kind === 'bear' || kind === 'squirrel' || kind === 'deer') {
      oval(c, -14, -42, 7, 8, color, '#786b55');
      oval(c, 14, -42, 7, 8, color, '#786b55');
    }
    if (kind === 'deer') {
      line(c, '#806748', 2, [[-10, -45], [-17, -58], [-15, -64]]);
      line(c, '#806748', 2, [[10, -45], [17, -58], [15, -64]]);
    }
    if (kind === 'hedgehog') {
      const points = Array.from({ length: 34 }, (_, i) => {
        const angle = i * Math.PI / 17;
        return [Math.cos(angle) * (i % 2 ? 27 : 22), -25 + Math.sin(angle) * (i % 2 ? 25 : 20)];
      });
      polygon(c, '#9b805f', points, '#786b55');
    }
    oval(c, 0, -13, 16, 15, color, '#786b55');
    oval(c, 0, -30, 20, 15, color, '#786b55');
    if (kind === 'bird') {
      oval(c, -12, -19, 10, 7, '#f1d4a3', null, .55);
      polygon(c, '#c78e51', [[15, -30], [26, -27], [15, -24]], '#96734d');
    }
    oval(c, -6, -30, 1.9, 2.5, ink);
    oval(c, 7, -30, 1.9, 2.5, ink);
    if (kind !== 'bird') oval(c, 1, -25, 2.4, 1.9, '#765d4d');
    oval(c, -12, -25, 3, 1.8, '#d99c84');
    oval(c, 13, -25, 3, 1.8, '#d99c84');
    c.restore();
  }

  function drawCover(canvas, close = false) {
    const c = canvas.getContext('2d');
    c.save();
    c.scale(canvas.width / 1200, canvas.height / (close ? 370 : 620));
    if (close) c.translate(0, -242);
    landscape(c, 'home', 0, true);
    ball(c, 598, 567, 1.74, -.12);
    friend(c, { kind: 'rabbit', color: '#e1c7a1' }, 685, 563, 1.27);
    friend(c, { kind: 'flower', color: '#ebc66d' }, 517, 574, 1.13);
    c.restore();
  }

  return { ready, landscape, ball, friend, drawCover, billiards, yard, homecoming };
})();
