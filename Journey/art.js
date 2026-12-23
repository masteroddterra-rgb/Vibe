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
  const washes = Array.from({length: 10}, (_, i) => {
    const image = new Image();
    image.src = 'Journey/wash-' + i + '.webp';
    return image;
  });
  const destinations = ["school","playground","bazaar","badminton","bulgwang","cafe","store","alley","bakery","jeonju","folk","seorak","beach","orchard","berries","rice","bamboo","tea","tokyo","hawaii","paris","rome","platform","palace"];
  const guests = {
 "maple": [
  8,
  85,
  81,
  294,
  312,
  39
 ],
 "crow": [
  8,
  483,
  99,
  367,
  285,
  55
 ],
 "raccoon-dog": [
  8,
  911,
  111,
  382,
  277,
  68
 ],
 "water-deer": [
  8,
  1366,
  62,
  315,
  343,
  68
 ],
 "eagle": [
  8,
  60,
  502,
  356,
  319,
  66
 ],
 "tit": [
  8,
  484,
  550,
  380,
  239,
  47
 ],
 "stork": [
  8,
  923,
  475,
  329,
  364,
  68
 ],
 "pheasant": [
  8,
  1338,
  523,
  412,
  303,
  71
 ],
 "seal": [
  9,
  47,
  171,
  373,
  235,
  69
 ],
 "elk": [
  9,
  477,
  27,
  347,
  396,
  79
 ],
 "polar-bear": [
  9,
  908,
  122,
  389,
  292,
  83
 ],
 "penguin": [
  9,
  1423,
  89,
  271,
  331,
  48
 ],
 "otter": [
  9,
  28,
  565,
  405,
  254,
  66
 ],
 "red-squirrel": [
  9,
  505,
  491,
  334,
  336,
  55
 ]
};
  const ready = Promise.allSettled([...washes, meadow, sheet, scenery, wildlife, nearScenery, nearWildlife, worldScenery, worldWildlife].map(image => image.decode()));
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

  const localScenes = new Set([
    'tokyo', 'hawaii', 'paris', 'rome', 'platform', 'palace',
    'school',
    'playground',
    'bazaar',
    'badminton',
    'bulgwang',
    'cafe',
    'store',
    'alley',
    'bakery',
    'jeonju',
    'folk',
    'seorak',
    'beach',
    'orchard',
    'berries',
    'rice',
    'bamboo',
    'tea'
  ]);
  // Keep the current panorama for the scrolling frames, including the paper grain.
  let panorama;
  function drawPanorama(c, kind, drift) {
    if (panorama?.kind !== kind) {
      const canvas = document.createElement('canvas');
      canvas.width = 1296;
      canvas.height = 646;
      const ctx = canvas.getContext('2d');
      ctx.scale(1296 / 1200, 646 / 620);
      landscape(ctx, kind, 0, false, true);
      const pixels = ctx.getImageData(0, 0, 1296, 646);
      let seed = 123;
      for (let i = 0; i < pixels.data.length; i += 4) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const grain = (seed >>> 27) * .55 - 8;
        for (let j = i; j < i + 3; j++) pixels.data[j] += grain;
      }
      ctx.putImageData(pixels, 0, 0);
      panorama = { kind, canvas };
    }
    c.drawImage(panorama.canvas, -Math.min(96, drift * .33), 0);
  }

  function localScene(c, kind) {
    c.save();
    const wood = '#91664d', cream = '#fff0ce', red = '#ca7056', blue = '#739fa1';
    const box = (x,y,w,h,color) => { c.fillStyle = color; c.fillRect(x,y,w,h); };
    const dot = (x,y,r,color) => oval(c,x,y,r,r,color);
    const stroke = (color,w,...points) => line(c,color,w,points);
    function windowPane(x,y,w,h) {
      box(x-4,y-4,w+8,h+8,wood);
      box(x,y,w,h,blue);
      polygon(c,'#b6d2c8',[[x,y],[x+w,y],[x,y+h]]);
      box(x+w/2-2,y,4,h,cream);
      box(x,y+h*.4,w,3,cream);
    }
    function sign(name,x,y) {
      c.fillStyle = wood;
      c.font = 'bold 24px "Malgun Gothic", sans-serif';
      c.textAlign = 'center';
      c.fillText(name,x,y);
    }
    function awning(x,y,w,color) {
      for (let i=0; i<12; i++) {
        const u = x+i*w/12, v = w/12, paint = i%2 ? cream : color;
        box(u,y,v+1,36,paint);
        oval(c,u+v/2,y+36,v/2,10,paint);
      }
    }
    function skyline() {
      for (let i=0; i<18; i++) {
        const x = i*69, y = 176 + i*47%94;
        box(x,y,57,340-y,i%2 ? '#bfcfcc' : '#dbd9ca');
        for (let j=y+12; j<320; j+=16) box(x+6,j,44,6,'#a8bfbb');
      }
    }
    if (kind === 'tokyo' || kind === 'paris') {
      const tokyo = kind === 'tokyo';
      if (tokyo) skyline();
      else for (let i=0;i<10;i++) cottage(c,65+i*120,396,1.25,true);
      const iron = tokyo ? red : '#736556';
      for (const side of [-1,1]) {
        const point = (x,y) => [600+side*x,y];
        const sections = [[11,96],[22,182],[38,254],[73,337],[141,431]];
        for (let i=1;i<sections.length;i++) {
          const [a,y] = sections[i-1], [b,z] = sections[i];
          const paint = tokyo && i%2 ? cream : iron;
          stroke(paint,8,point(a,y),point(b,z));
          stroke(paint,6,point(a*.52,y),point(b*.62,z));
          stroke(paint,4,point(a,y),point(b*.62,z),point((a+b)/2,(y+z)/2),point(a*.52,y));
        }
      }
      box(596,54,8,80,iron);
      for(const [w,y] of [[71,176],[108,251],[182,333]]) box(600-w/2,y,w,13,iron);
      c.beginPath(); c.arc(600,436,86,Math.PI,2*Math.PI); c.lineWidth=9; c.strokeStyle=iron; c.stroke();
      if(tokyo) for(const x of [328,881]) {
        tree(c,x,440,1.7);
        for(let i=0;i<24;i++) dot(x+i*37%142-70,275+i*53%85,24,i%2?'#e7a69f':'#f6c9bc');
      }
    } else if (kind === 'hawaii') {
      polygon(c,'#739c83',[[210,346],[542,240],[671,264],[734,230],[844,300],[1100,346]]);
      box(0,335,1200,130,'#68bbbc');
      for(let i=0;i<62;i++) box(i*89%1200,349+i*37%109,34,3,'#d4efe0');
      box(0,461,1200,38,'#f1d69e');
      for(const side of [-1,1]) {
        const x=600+side*215;
        stroke(wood,17,[x+side*81,471],[x+side*27,320],[x,181]);
        for(let i=0;i<9;i++) {
          const angle=i*.7;
          oval(c,x+Math.cos(angle)*65,180+Math.sin(angle)*41,88,17,i%2?'#588c66':'#89aa63',null,angle);
        }
        for(let i=-1;i<=1;i++) dot(x+i*19,208-i*i*12,13,wood);
      }
    } else if (kind === 'rome') {
      for(let i=0;i<13;i++) {
        const x=288+i*48, drop=Math.round(25*Math.cos((i-6)*.32));
        const top=i<6 ? 147 : i<8 ? 222 : 295;
        box(x,top+drop,49,430-top-drop,'#d8aa77');
        for(let y=top+drop;y<374;y+=74) {
          box(x,y,49,6,'#f2ce96');
          dot(x+24,y+34,15,wood); box(x+9,y+34,30,33,wood);
          box(x,y+12,5,55,'#edc58f');
        }
      }
    } else if (kind === 'platform') {
      box(0,410,1200,52,'#baaa91');
      box(0,441,1200,6,cream);
      box(180,259,816,145,'#42756a');
      for(let x=204;x<968;x+=87) windowPane(x,280,61,63);
      box(180,368,816,8,'#e6b85f');
      for(const x of [335,825]) {
        box(x,179,17,257,'#405c54');
        stroke('#405c54',11,[x-67,184],[x+9,253],[x+75,184]);
      }
      polygon(c,'#506c65',[[140,190],[288,133],[911,133],[1060,190]]);
      box(449,196,302,47,'#354f4b');
      c.fillStyle=cream; c.font='bold 24px Georgia'; c.textAlign='center'; c.fillText('LONDON   •   4',600,228);
      dot(768,226,38,wood); dot(768,226,32,cream);
      stroke(wood,4,[768,204],[768,226],[787,232]);
    } else if (kind === 'palace') {
      for(const [x,s] of [[343,.75],[857,.75],[600,1]]) {
        c.save(); c.translate(x,427); c.scale(s,s);
        box(-119,-146,238,146,cream);
        for(let i=-2;i<=2;i++) {
          box(i*48-17,-125,34,125,'#dba344');
          box(i*48-11,-118,22,118,'#994e42');
        }
        for(let i=0;i<3;i++) {
          const y=-145-i*43, w=168-i*29;
          polygon(c,i%2?'#488573':red,[[-w,y-32],[-w+22,y-8],[0,y-102],[w-22,y-8],[w,y-32],[w-10,y],[-w+10,y]],'#ecb74e');
        }
        polygon(c,'#df9f32',[[-15,-317],[0,-382],[15,-317]]);
        c.restore();
      }
    } else if (kind === 'school') {
      box(322,221,556,197,'#deb58d');
      box(312,211,576,12,wood);
      for (let i=0; i<8; i++) for (let j=0; j<3; j++)
        windowPane(340+i*68,236+j*61,44,37);
      box(537,177,126,241,'#f6dbac');
      polygon(c,red,[[515,183],[600,129],[685,183]]);
      dot(600,222,31,wood); dot(600,222,27,cream);
      stroke(wood,4,[600,202],[600,222],[615,232]);
      sign('초등학교',600,302);
      windowPane(563,326,74,88);
      stroke(cream,7,[340,456],[340,385],[475,385],[475,456]);
    } else if (kind === 'playground') {
      for (const x of [452,551]) box(x,246,11,185,wood);
      polygon(c,red,[[413,248],[506,168],[598,248]]);
      box(440,305,130,17,blue);
      for(let i=0;i<5;i++) box(459,330+22*i,92,6,'#dca850');
      stroke(red,22,[568,316],[684,427],[732,427]);
      stroke(blue,10,[710,422],[760,244],[895,244],[938,422]);
      for(const x of [796,854]) box(x,244,4,129,wood);
      box(783,371,89,12,'#dba444');
    } else if (kind === 'bazaar') {
      for(let i=0;i<3;i++) {
        const x=211+i*264;
        box(x,286,249,134,'#ac8865');
        awning(x-4,259,257,[red,blue,'#daa446'][i]);
        for(let j=0;j<24;j++) dot(x+18+j%12*19,356+Math.floor(j/12)*20,11,[red,'#a7bc65','#efb64d'][i]);
        box(x,382,249,43,'#dab07c');
        box(x,396,249,4,wood);
      }
      box(513,213,174,46,cream); sign('재래시장',600,245);
    } else if (kind === 'badminton') {
      polygon(c,'#82b7a0',[[294,312],[906,312],[1040,464],[160,464]]);
      for(const x of [351,600,849]) stroke(cream,4,[x,318],[600+(x-600)*1.48,456]);
      for(const y of [320,413,452]) box(240,y,720,4,cream);
      for(let x=320;x<=880;x+=10) box(x,249,1,83,wood);
      for(let y=249;y<=332;y+=9) box(320,y,560,1,wood);
      for(const x of [315,880]) box(x,238,9,146,blue);
      box(315,244,574,8,cream);
      polygon(c,'#fffdf0',[[605,201],[566,187],[591,160]]);
      dot(605,200,10,wood);
    } else if (kind === 'bulgwang' || kind === 'beach') {
      skyline();
      box(0,311,1200,144,'#88c6c8');
      for(let i=0;i<52;i++) box(i*91%1200,322+i*41%121,13+i%33,3,'#dff1da');
      if (kind === 'bulgwang') {
        for(let x=0;x<1200;x+=53) tree(c,x,322,.6+x%7*.09);
        for(let x=0;x<1200;x+=25) box(x,248,4,32,wood);
        for(let x=120;x<1200;x+=310) box(x,284,35,87,'#99897a');
        box(0,245,1200,6,wood); box(0,275,1200,24,'#b99475');
      } else {
        box(0,405,1200,82,'#f4d9a1');
        for(const x of [445,789]) {
          box(x,299,7,138,wood);
          for(let i=0;i<6;i++) polygon(c,i%2?cream:red,[[x,260],[x-102+i*34,317],[x-68+i*34,317]]);
        }
      }
    } else if (['cafe','store','bakery'].includes(kind)) {
      box(400,202,400,222,'#e8bd86');
      box(385,186,430,18,wood);
      windowPane(435,287,185,132); windowPane(658,280,98,139);
      awning(388,249,424,kind==='store'?blue:kind==='cafe'?'#80986b':red);
      sign({store:'동네 슈퍼',cafe:'커피와 하루',bakery:'대전 큰 빵집'}[kind],600,237);
      if(kind==='store') {
        for(const x of [345,588]) box(x,409,14,46,wood);
        for(let i=0;i<5;i++) box(330,383+i*8,290,7,i%2?wood:'#c79c68');
        oval(c,467,365,29,20,'#789754');
      } else if(kind==='bakery') {
        oval(c,600,160,95,35,'#cc8a46',wood,-.15);
        for(let i=0;i<4;i++) stroke(cream,9,[535+i*35,156-i*4],[552+i*35,183-i*4]);
        for(let i=0;i<5;i++) oval(c,451+i*38,382,19,13,'#eeb565',wood);
      } else {
        oval(c,639,150,22,18,cream,wood);
        box(556,127,83,56,cream); oval(c,597,128,42,10,wood);
        for(const x of [355,842]) { tree(c,x,413,1); box(x-23,388,46,40,red); }
      }
    } else if (kind === 'alley') {
      for(const x of [135,701]) {
        box(x,219,365,220,'#e3af86');
        for(let i=0;i<13;i++) for(let j=0;j<10;j++)
          box(x+j*35+i%2*14,220+i*17,33,15,(i+j)%3?red:'#b35e48');
        polygon(c,wood,[[x-22,223],[x+184,107],[x+386,223]]);
        windowPane(x+42,265,103,83); windowPane(x+224,291,87,143);
      }
      polygon(c,'#ead5b6',[[560,364],[633,364],[804,520],[384,520]]);
    } else if (kind === 'jeonju' || kind === 'folk') {
      for(const [x,y,s] of [[580,338,1.55],[305,397,1.72],[868,392,1.83],[554,438,1.97]]) {
        cottage(c,x,y,s,true);
        if(kind==='folk') {
          oval(c,x,y-85*s,83*s,36*s,'#d4ad63',wood);
          for(let i=-6;i<=6;i++) stroke('#be924c',3,[x+i*9*s,y-104*s],[x+i*12*s,y-64*s]);
        } else {
          for(const dx of [-1,1]) stroke('#555f61',8,[x,y-77*s],[x+dx*61*s,y-77*s],[x+dx*84*s,y-92*s]);
          for(const dx of [-52,52]) oval(c,x+dx*s,y-63*s,10,16,red);
        }
      }
      if(kind==='folk') {
        box(743,195,10,247,wood);
        for(let i=0;i<4;i++){
          c.save(); c.translate(748,219); c.rotate(i*Math.PI/2+.3);
          polygon(c,cream,[[0,0],[14,-99],[53,-70]]); c.restore();
        }
        dot(748,219,13,wood);
      }
    } else if (kind === 'seorak') {
      for(let i=0;i<9;i++){
        const x=135+i*114, y=92+(i*73)%138;
        polygon(c,'#919e99',[[x-179,370],[x-40,y+44],[x,y],[x+45,y+22],[x+144,370]]);
        polygon(c,'#c4c4ad',[[x-179,370],[x-40,y+44],[x,y],[x-34,289]]);
      }
      for(let i=0;i<34;i++) {
        const x=i*37, y=339+i*47%90;
        tree(c,x,y,1.24,2);
        dot(x+21,y-21,29,[red,'#d8a147','#b85438'][i%3]);
      }
    } else if (kind === 'orchard') {
      for(let i=0;i<6;i++) {
        const x=110+i*190;
        tree(c,x,434,2.92,i%2);
        for(let j=0;j<13;j++) {
          const u=x+j*43%132-66, v=228+j*67%106;
          dot(u,v,12,'#bc503d'); dot(u-4,v-4,3,cream);
          oval(c,u+5,v-13,7,3,'#55774d',null,-.45);
        }
      }
    } else if (kind === 'bamboo') {
      for(let i=0;i<39;i++) {
        const x=i*32, lean=(600-x)*.16, y=420+i*31%48;
        if(x>515 && x<685) continue;
        c.save(); c.translate(x,y); c.rotate(lean/500);
        box(-9,-490,18,490,i%2?'#708e5c':'#99b475');
        box(-6,-490,4,490,'#b4c88c');
        for(let j=1;j<7;j++) {
          box(-11,-74*j,22,4,'#536f4d');
          const side=(i+j)%2?1:-1;
          stroke('#648454',2,[0,-74*j],[side*49,-74*j-26]);
          for(let k=1;k<4;k++) oval(c,side*k*15,-74*j-k*8,22,5,'#678952',null,side*(k-2)*.8);
        }
        c.restore();
      }
    } else if (kind === 'tea') {
      for(let i=0;i<9;i++) {
        const y=258+i*25;
        for(const [offset,color] of [[0,'#65894f'],[-9,'#a6bf63']]) {
          c.beginPath(); c.moveTo(-20,y+offset);
          c.bezierCurveTo(470,y-161+offset,744,y+92+offset,1220,y-55+offset);
          c.lineWidth=16; c.strokeStyle=color; c.stroke();
        }
      }
      for(let i=0;i<5;i++) tree(c,735+i*44,246,1+i%2*.5,2);
    } else {
      const rice = kind === 'rice';
      box(0,316,1200,151,rice?'#b9ceaf':'#b18a66');
      cottage(c,735,319,1.04);
      for(let j=0;j<6;j++) for(let i=-22;i<=22;i++) {
        const x=600+i*(29+j*6), y=336+j*25;
        if(rice) {
          for(let k=-2;k<=2;k++) {
            stroke('#889339',3,[x,y],[x+k*5,y-28],[x+k*9,y-21]);
            oval(c,x+k*9,y-20,3,7,'#e0b64d',null,-k*.3);
          }
        } else {
          for(let k=-1;k<=1;k++) oval(c,x+k*10,y-9,10,14,k?'#739457':'#537c4b',null,k);
          oval(c,x,y,9,12,'#d84e43');
          for(const dx of [-4,0,4]) dot(x+dx,y+dx%3,1.3,cream);
          polygon(c,'#62834b',[[x-9,y-11],[x+9,y-11],[x,y-4]]);
        }
      }
    }
    c.restore();
  }

  function landscape(c, kind, drift = 0, cover = false, painting = false) {
    if (!painting && localScenes.has(kind)) {
      const index = destinations.indexOf(kind);
      const page = washes[Math.floor(index / 3)];
      if (!page?.naturalWidth) return drawPanorama(c, kind, drift);
      const row = page.naturalHeight / 3;
      c.drawImage(page, 1, index % 3 * row + 3, page.naturalWidth - 2, row - 6,
        -Math.min(96, drift * .33), 0, 1296, 666);
      return;
    }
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
    if (painting) {
      localScene(c, kind);
    } else if (cover) {
      landmark(c, 'home', 398, 483, 1.02);
      landmark(c, 'hill', 801, 434, 1.12);
    } else {
      landmark(c, kind, 680 - drift * .47, 432, 1.59);
    }
    for (let i = 0; i < 11; i++) {
      const x = ((i * 123 + 29 - drift * .53) % 1300 + 1300) % 1300 - 53;
      const y = 422 + (i * 19 % 42) + (cover ? 39 : 0);
      if ((!painting || (!['hawaii','bulgwang','beach','tea','rice','berries'].includes(kind) && (x < 190 || x > 1010))) && Math.abs(x - (cover ? 417 : 680 - drift * .47)) > 125) tree(c, x, y, .52 + (i * 13 % 55) / 65, i % 3);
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

  function guest(c, id, fur) {
    const edge='#665044', milk='#fff4dd', dark='#383942', gold='#df963d';
    const blob=(x,y,w,h,color,angle=0)=>oval(c,x,y,w,h,color,edge,angle);
    const eye=(x,y)=>{ oval(c,x,y,2.1,2.6,'#251e21'); oval(c,x+.6,y-1,.7,.8,'white'); };
    const sides=[-1,1];
    c.lineWidth=1.2;
    if (id==='maple') {
      line(c,edge,2,[[0,0],[0,-39]]);
      for(const s of sides) {
        polygon(c,fur,[[0,-8],[s*15,-7],[s*12,-13],[s*26,-24],[s*20,-26],[s*21,-36],[s*9,-30],[s*11,-45],[s*6,-42],[0,-55]],edge);
        line(c,'#edb14b',1.5,[[0,-10],[s*16,-27]]);
      }
    } else if (['crow','eagle','tit','stork','pheasant'].includes(id)) {
      const tall=id==='stork', small=id==='tit', y=tall?-39:small?-16:-21;
      const head=tall?-74:y-15;
      for(const x of [-5,5]) line(c,tall?'#c65d3d':gold,2.5,[[x,y],[x,-2],[x+5,-2]]);
      if(tall) line(c,milk,9,[[8,y],[17,-51],[12,head]]);
      c.lineWidth=1.2;
      if(!tall) polygon(c,small?dark:fur,[[-10,y-6],[id==='pheasant'?-46:-33,y-13],[-13,y+4]],edge);
      blob(0,y,small?13:18,small?12:15,fur);
      blob(-6,y-1,small?9:14,8,tall||small?dark:id==='pheasant'?'#aa6737':'#514136',-.28);
      blob(12,head,small?10:12,11,id==='eagle'?milk:id==='pheasant'?'#387066':fur);
      polygon(c,id==='crow'||small?dark:tall?'#ce6140':gold,[[21,head-2],[tall?49:32,head+2],[22,head+5]],edge);
      if(id==='eagle') polygon(c,gold,[[21,head],[32,head+2],[30,head+9],[26,head+5],[21,head+5]]);
      if(id==='pheasant') oval(c,15,head,7,5,'#cd5035');
      if(id==='crow') oval(c,16,head,3.5,3.5,milk);
      eye(16,head);
    } else if(id==='penguin') {
      for(const s of sides) {
        blob(s*8,-3,9,4,gold);
        blob(s*16,-24,5,16,dark,s*-.46);
      }
      blob(0,-29,18,28,dark);
      blob(0,-21,14,17,milk);
      for(const s of sides) { oval(c,s*6,-38,8,10,milk); eye(s*6,-39); }
      polygon(c,gold,[[-6,-34],[0,-29],[6,-34]]);
    } else if(id==='elk'||id==='water-deer') {
      for(const x of [-14,-9,8,14]) line(c,edge,4,[[x,-26],[x,0]]);
      blob(-3,-28,21,12,fur);
      blob(11,-41,9,20,fur,.24);
      for(const s of sides) {
        if(id==='elk') {
          line(c,edge,3,[[14+s*5,-62],[14+s*18,-72],[14+s*20,-86]]);
          for(const x of [10,16]) line(c,edge,2,[[14+s*x,-69],[14+s*(x-2),-80]]);
        }
        blob(14+s*12,-65,5,11,fur,s*.8);
      }
      c.lineWidth=1.2;
      blob(14,-55,15,13,fur);
      for(const s of sides) eye(14+s*6,-56);
      oval(c,15,-49,5,3,edge);
    } else {
      const seal=id==='seal', tuft=id==='red-squirrel', bear=id==='polar-bear';
      if(tuft) {
        blob(-20,-23,11,22,fur,-.42); blob(-25,-41,12,13,fur);
      }
      if(seal||id==='otter') blob(-22,-10,18,6,fur,.42);
      const y=seal?-27:-40;
      blob(0,-16,seal?25:18,16,fur);
      oval(c,4,-14,11,12,milk);
      for(const s of sides) {
        blob(s*12,-5,8,5,fur);
        if(!seal) blob(5+s*13,y-12,6,tuft?12:7,fur,s*.34);
      }
      blob(5,y,bear?20:17,15,fur);
      for(const s of sides) {
        if(id==='raccoon-dog') oval(c,5+s*8,y,9,6,'#60473c',null,s*.35);
        eye(5+s*7,y-1);
      }
      oval(c,5,y+6,10,6,milk);
      oval(c,5,y+4,4,3,dark);
      if(seal||id==='otter') for(const s of sides) for(const dy of [4,8])
        line(c,edge,.8,[[5+s*6,y+dy],[5+s*21,y+dy*2-6]]);
    }
  }

  function friend(c, animal, x, y, size, id) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    oval(c, 0, 0, 23, 5, '#8873513b');
    if (animal.kind === 'guest') {
      const [page, sx, sy, sw, sh, width] = guests[id];
      if (washes[page].naturalWidth) {
        const height = width * sh / sw;
        c.drawImage(washes[page], sx, sy, sw, sh, -width / 2, -height, width, height);
      } else guest(c, id, animal.color);
      c.restore();
      return;
    }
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
