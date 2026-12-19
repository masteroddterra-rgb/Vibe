'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const art = JourneyArt;
  const { places, friends, regions, rareChance } = JourneyData;
  const placeById = Object.fromEntries(places.flat().map((place) => [place.id, place]));
  const stopTime = [3600, 3800, 4200];
  const indoorTime = 520;
  const impact = .18;
  const blackoutTime = 2000;
  const yardTime = 3200;
  const returnTime = 2360;
  const returnFadeStart = .82;
  const returnFadeEnd = .96;
  const chargeTime = 960;
  const cuePeriodAtFullPower = 1000; //기본값 3100
  const cuePeriodBonus = 2400;
  const journeyMusicVolume = .72;
  const exitStart = .33;
  const yardExit = .76;
  const narrowStage = matchMedia('(max-width: 590px)');
  const travelKey = 'oddbrain.vibe.journey.v1';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const distanceFormat = new Intl.NumberFormat('ko-KR');
  const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' });
  const canvas = $('landscape');
  const context = canvas.getContext('2d');
  const stageFade = $('stage-fade');
  const rollingBall = $('rolling-ball');
  const blendLayer = document.createElement('canvas');
  blendLayer.width = canvas.width;
  blendLayer.height = canvas.height;
  const blendContext = blendLayer.getContext('2d');
  const powerMeter = $('power-meter');
  const hitButton = $('hit');
  const journeyMusic = $('journey-music');
  const endingMusic = $('ending-music');
  let screen = 'home';
  let frameId = 0;
  let phase = 'idle';
  let cueAim = 0;
  let cueStart = 0;
  let power = 0;
  let press = null;
  let audioContext;
  let currentPhoto;
  let selectedPhoto;
  let storageAvailable = true;
  let journal = loadJournal();

  function validPhoto(photo) {
    return photo && Number.isFinite(photo.distance) && Number.isFinite(photo.date) &&
      Array.isArray(photo.stops) && photo.stops.length > 0 && photo.stops.every((stop) =>
        stop && Object.hasOwn(placeById, stop.placeId) && Array.isArray(stop.friendIds) &&
        stop.friendIds.every((id) => Object.hasOwn(friends, id)));
  }

  function loadJournal() {
    const empty = { best: 0, photos: [] };
    let raw;
    try {
      const probe = `${travelKey}.probe`;
      raw = localStorage.getItem(travelKey);
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
    } catch {
      storageAvailable = false;
    }
    if (!raw) return empty;
    try {
      const data = JSON.parse(raw);
      const photos = Array.isArray(data?.photos) ? data.photos.filter(validPhoto) : [];
      const best = Number.isFinite(data?.best) ? data.best : 0;
      return { best: photos.reduce((record, photo) => Math.max(record, photo.distance), best), photos };
    } catch {
      return empty;
    }
  }

  function storePhoto(photo) {
    const newRecord = photo.distance > journal.best;
    journal = { best: Math.max(journal.best, photo.distance), photos: [photo, ...journal.photos] };
    if (storageAvailable) {
      try { localStorage.setItem(travelKey, JSON.stringify(journal)); }
      catch { storageAvailable = false; }
    }
    updateJournalLabels();
    return newRecord;
  }

  function dist(meters) {
    if (meters < 1000) return `${distanceFormat.format(meters)} m`;
    return `${distanceFormat.format(Number((meters / 1000).toFixed(1)))} km`;
  }

  function updateJournalLabels() {
    $('album-count').textContent = journal.photos.length;
    const best = journal.best ? `최고 기록 ${dist(journal.best)}` : '최고 기록 —';
    $('best').textContent = best;
    $('album-best').textContent = best;
    $('storage-note').hidden = storageAvailable;
  }

  function go(next, focus = true) {
    if (screen === 'album') albumObserver?.disconnect();
    cancelCharge();
    cancelAnimationFrame(frameId);
    if (screen === 'result') {
      stopMusic(endingMusic);
      stopPortrait();
    }
    phase = 'idle';
    $(screen).hidden = true;
    screen = next;
    $(screen).hidden = false;
    window.scrollTo(0, 0);
    if (focus) $(`${screen}-title`).focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('vibe:screen', { detail: { screen } }));
  }

  function oscillate(elapsed, period) {
    const cycle = (Math.max(0, elapsed) % period) / period;
    return 1 - Math.abs(2 * cycle - 1);
  }

  function chargeAt(now) { return oscillate(now - press.started, 2 * chargeTime); }

  function calculateShot(strength, aim) {
    const accuracy = 1 - Math.abs(aim);
    const score = strength * (.20 + .80 * accuracy) * (.65 + .35 * accuracy);
    if (score < .22) return Math.round(35 + score / .22 * 174);
    if (score < .54) return Math.round(210 + ((score - .22) / .32) ** 1.35 * 690);
    if (score < .82) return Math.round(2800 + ((score - .54) / .28) ** 1.5 * 175200);
    return Math.round(1200000 + (score - .82) / .18 * 6400000);
  }

  function pick(items) { return items[Math.floor(Math.random() * items.length)]; }

  function planRoute(tier) {
    return places.slice(0, tier + 1).map((group, index) => {
      const place = pick(group);
      const friendIds = [pick(place.common)];
      if (Math.random() < rareChance[index]) friendIds.push(place.rare);
      return { placeId: place.id, friendIds };
    });
  }

  function ready() {
    go('journey');
    canvas.dataset.scene = 'billiards';
    powerMeter.hidden = false;
    stageFade.style.opacity = '0';
    $('shot-controls').hidden = false;
    $('travel-controls').hidden = true;
    $('location-name').textContent = '당구장';
    hitButton.disabled = false;
    resetPower();
  }

  function updatePower(value) {
    $('power-fill').style.clipPath = `inset(${(1 - value) * 100}% 0 0 0)`;
    $('power-label').textContent = `${Math.round(value * 100)}%`;
  }

  function resetPower() {
    phase = 'power';
    power = 0;
    $('shot-instruction').textContent = '꾹 눌러 힘 조절';
    $('hit-label').textContent = '힘 조절';
    updatePower(0);
    art.billiards(context);
  }

  function startCharge(input) {
    if (phase !== 'power' || press) return;
    press = { ...input, started: performance.now() };
    hitButton.setAttribute('data-charging', '');
    function chargeFrame(now) {
      const amount = chargeAt(now);
      updatePower(amount);
      art.billiards(context, { power: amount });
      frameId = requestAnimationFrame(chargeFrame);
    }
    frameId = requestAnimationFrame(chargeFrame);
  }

  function releaseCharge() {
    const previous = press;
    press = null;
    cancelAnimationFrame(frameId);
    hitButton.removeAttribute('data-charging');
    if (previous?.pointerId != null && hitButton.hasPointerCapture(previous.pointerId)) {
      hitButton.releasePointerCapture(previous.pointerId);
    }
  }

  function cancelCharge() {
    if (!press) return;
    releaseCharge();
    resetPower();
  }

  function lockPower(value, now) {
    releaseCharge();
    primeAudio();
    power = value;
    phase = 'accuracy';
    cueStart = now;
    const period = cuePeriodAtFullPower + (1 - power) * cuePeriodBonus;
    updatePower(power);
    $('shot-instruction').textContent = '큐대가 공 가운데를 가리킬 때 치기';
    $('hit-label').textContent = '공 치기';
    function cueFrame(time) {
      cueAim = 2 * oscillate(time - now, period) - 1;
      art.billiards(context, { power, aim: cueAim, aiming: true });
      frameId = requestAnimationFrame(cueFrame);
    }
    cueFrame(performance.now());
  }

  function confirmCharge() {
    const now = performance.now();
    lockPower(chargeAt(now), now);
  }

  function primeAudio() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      audioContext ??= new Audio();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    } catch {
      // Audio is optional in offline and muted environments.
    }
  }

  function playCollision() {
    if (audioContext?.state !== 'running') return;
    try {
      const rate = audioContext.sampleRate;
      const buffer = audioContext.createBuffer(1, Math.ceil(rate * .075), rate);
      const samples = buffer.getChannelData(0);
      let noise = 321;
      for (let i = 0; i < samples.length; i++) {
        const t = i / rate;
        const ring = Math.sin(2 * Math.PI * 1780 * t) * .48 + Math.sin(2 * Math.PI * 2990 * t) * .24;
        noise = (noise * 1664525 + 1013904223) >>> 0;
        const transient = noise / 2147483648 - 1;
        samples[i] = (ring * Math.exp(-t * 124) + .27 * transient * Math.exp(-t * 310)) * Math.min(1, t * 4000);
      }
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContext.destination);
      source.start();
    } catch {
      // The cut follows the animation clock even if the sound fails.
    }
  }

  function playMusic(track, volume) {
    track.volume = volume;
    track.play().catch(() => {});
  }

  function stopMusic(track) {
    track.pause();
    track.currentTime = 0;
  }

  function routeTimeline(stops) {
    const yardStart = indoorTime + blackoutTime;
    let start = yardStart + yardTime;
    const sections = [
      { kind: 'billiards', start: 0, end: indoorTime },
      { kind: 'blackout', start: indoorTime, end: yardStart },
      { kind: 'opening', start: yardStart, end: start }
    ];
    stops.forEach((stop, index) => {
      const duration = stopTime[index];
      sections.push({ kind: 'visit', stop, index, last: index === stops.length - 1, start, end: start + duration });
      start += duration;
    });
    sections.push({ kind: 'return', start, end: start + returnTime });
    return sections;
  }

  function renderRoute(stops) {
    $('route').replaceChildren();
    return ['출발', ...stops.map((stop) => placeById[stop.placeId].name), '귀가'].map((label, index) => {
      const item = document.createElement('span');
      item.textContent = label;
      if (index) {
        const arrow = document.createElement('span');
        arrow.textContent = '→';
        arrow.setAttribute('aria-hidden', 'true');
        $('route').append(arrow);
      }
      $('route').append(item);
      return item;
    });
  }

  function lockNavigation(locked) {
    $('home-link').disabled = locked;
    $('album-link').disabled = locked;
  }

  function hit() {
    if (phase !== 'accuracy') return;
    const now = performance.now();
    const distance = calculateShot(power, cueAim);
    const tier = distance >= 1200000 ? 2 : distance >= 2800 ? 1 : 0;
    const shot = { power, aim: cueAim, distance, tier, traveler: distance >= 210 };
    primeAudio();
    phase = 'travel';
    cancelAnimationFrame(frameId);
    lockNavigation(true);
    hitButton.disabled = true;
    $('shot-controls').hidden = true;
    $('travel-controls').hidden = false;

    const route = shot.traveler ? planRoute(tier) : [{ placeId: 'yard', friendIds: ['dandelion'] }];
    const routeLabels = renderRoute(route);
    const timeline = routeTimeline(route);
    const visited = [];
    let activeSection;
    let struck = false;
    let musicStarted = false;
    $('travel-status').textContent = `${regions[shot.tier]} · ${dist(shot.distance)}`;

    function advance(section, index) {
      activeSection = section;
      routeLabels.forEach((node) => node.removeAttribute('aria-current'));
      routeLabels[Math.max(0, index - 2)].setAttribute('aria-current', 'step');
      const location = section.stop ? placeById[section.stop.placeId].name : {
        billiards: '당구장', blackout: '', opening: '우리 집 앞마당', return: '우리 집 뒷마당'
      }[section.kind];
      $('location-name').textContent = location;
      if (section.kind === 'blackout') {
        stageFade.style.opacity = '1';
        delete canvas.dataset.scene;
        powerMeter.hidden = true;
        $('travel-status').textContent = '';
      }
      if (section.kind === 'opening') stopMusic(rollingBall);
      if (section.kind === 'return') {
        $('travel-status').textContent = '뒷문으로 돌아와 오늘의 사진을 준비해요.';
      }
      if (section.stop) {
        visited.push({ placeId: section.stop.placeId, friendIds: [...section.stop.friendIds] });
        const names = section.stop.friendIds.map((id) => friends[id].name).join(', ');
        $('travel-status').textContent = `${location}에서 만난 친구 · ${names}`;
      }
    }

    let index = 0;
    function frame(time) {
      const elapsed = Math.max(0, time - now);
      if (!struck && elapsed >= indoorTime * impact && elapsed < indoorTime) {
        struck = true;
        playCollision();
      }
      const musicStart = indoorTime + blackoutTime + yardTime * yardExit;
      if (shot.traveler && !musicStarted && elapsed >= musicStart && elapsed < timeline.at(-1).end) {
        musicStarted = true;
        playMusic(journeyMusic, journeyMusicVolume);
      }
      while (index < timeline.length) {
        const section = timeline[index];
        if (section !== activeSection) {
          advance(section, index);
          if (section.kind === 'blackout' && elapsed < section.end) playMusic(rollingBall, .85);
        }
        if (elapsed < section.end) {
          const progress = (elapsed - section.start) / (section.end - section.start);
          drawTravel(section, progress, shot);
          if (section.kind === 'return') {
            const fade = Math.max(0, Math.min(1, (progress - returnFadeStart) / (returnFadeEnd - returnFadeStart)));
            stageFade.style.opacity = String(fade);
            if (musicStarted) journeyMusic.volume = journeyMusicVolume * (1 - fade);
          }
          frameId = requestAnimationFrame(frame);
          return;
        }
        index++;
      }
      if (musicStarted) stopMusic(journeyMusic);
      showResult({ date: Date.now(), distance, stops: visited, traveler: shot.traveler });
    }
    frame(now);
  }

  function smooth(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }

  function blendYard(doorX, rear, opacity) {
    if (opacity <= 0) return;
    art.yard(blendContext, doorX, 0, rear);
    context.save();
    context.globalAlpha = opacity;
    context.drawImage(blendLayer, 0, 0);
    context.restore();
  }

  function drawTravel(section, progress, shot) {
    const motion = !reducedMotion.matches;
    const p = motion ? progress : .5;
    if (section.kind === 'billiards') {
      art.billiards(context, { travel: motion ? progress : 0, power: shot.power, aim: shot.aim, rolling: true });
      stageFade.style.opacity = String(smooth((progress - impact) / (1 - impact)));
      return;
    }
    if (section.kind === 'blackout') return;

    // Mobile shows the central 620 pixels of the 1200-pixel landscape.
    const frontDoor = narrowStage.matches ? 371 : 224;
    const backDoor = canvas.width - frontDoor;
    const yardEnd = shot.traveler ? 600 : frontDoor + 138;
    if (section.kind === 'opening') {
      stageFade.style.opacity = String(1 - smooth(progress / .65));
      const door = smooth((progress - .22) / .13) * (1 - smooth((progress - .54) / .18));
      art.yard(context, frontDoor, door, false);
      if (!shot.traveler) art.friend(context, friends.dandelion, yardEnd + 50, 551, 1.4);
      if (progress <= exitStart) return;
      const roll = motion ? (progress - exitStart) / (1 - exitStart) : 1;
      const x = frontDoor + (yardEnd - frontDoor) * (1 - (1 - roll) ** 1.5);
      const emerge = Math.min(1, roll / .23);
      const jump = Math.max(0, Math.min(1, (progress - .48) / (yardExit - .48)));
      const lift = motion && shot.traveler ? 100 * Math.sin(Math.PI * jump) : 0;
      const y = 531 + 24 * emerge - 32 * Math.sin(emerge * Math.PI) - lift;
      const traveler = shot.traveler && progress >= yardExit;
      const turn = traveler ? 0 : (x - frontDoor) / 31;
      art.ball(context, x, y, .52 + .61 * emerge, turn, traveler);
      return;
    }
    if (section.kind === 'return') {
      art.homecoming(context, { progress, traveler: shot.traveler, motion, startX: shot.traveler ? 623 : yardEnd, doorX: backDoor });
      return;
    }
    const transition = 480 / (section.end - section.start);
    const arrivingHome = section.last ? smooth((progress - 1 + transition) / transition) : 0;
    if (!shot.traveler) {
      art.yard(context, frontDoor, 0, false);
      art.friend(context, friends.dandelion, yardEnd + 50, 551, 1.4);
      blendYard(backDoor, true, arrivingHome);
      art.ball(context, yardEnd, 555, 1.13, (yardEnd - frontDoor) / 31, false);
      return;
    }
    const drift = p * 286;
    art.landscape(context, section.stop.placeId, drift);
    const flight = motion ? Math.sin(p * 38) * 2.5 : 0;
    const x = section.index === 0 ? 600 + p * 23 : 493 + p * 130;
    const drawTraveler = () => art.ball(context, x, 555 + flight, 1.13, motion ? Math.sin(p * 13) * .15 : 0, true);
    const crossing = section.index === 0 && progress < transition || arrivingHome > 0;
    if (!crossing) drawTraveler();
    section.stop.friendIds.forEach((id, index) => {
      const x = 723 - drift * .49 + index * 64;
      art.friend(context, friends[id], x, 554 - index * 8, 1.14, id);
    });
    if (section.index === 0) blendYard(frontDoor, false, 1 - smooth(progress / transition));
    blendYard(backDoor, true, arrivingHome);
    if (crossing) drawTraveler();
  }

  function routeNames(photo) { return photo.stops.map((stop) => placeById[stop.placeId].name).join(' → '); }

  function drawPhoto(target, photo, gather = 1) {
    const c = target.getContext('2d');
    c.save();
    c.scale(target.width / 1440, target.height / 1010);
    c.fillStyle = '#fff8e8';
    c.fillRect(0, 0, 1440, 1010);
    const last = photo.stops.at(-1);
    const friendIds = photo.stops.flatMap((stop) => stop.friendIds);
    c.save();
    c.translate(43, 43);
    c.scale(1354 / 1200, 734 / 620);
    art.landscape(c, last.placeId);
    const spacing = Math.min(123, 555 / friendIds.length);
    const group = [...friendIds];
    group.splice(Math.ceil(group.length / 2), 0, null);
    group.forEach((id, i) => {
      const x = 600 + (i - (group.length - 1) / 2) * spacing;
      const offset = id ? (x < 600 ? -1 : 1) * (1 - gather) * 220 : 0;
      if (id) art.friend(c, friends[id], x + offset, 560 - i % 2 * 9, 1.54, id);
      else art.ball(c, x, 563, 1.7, -.08, photo.traveler !== false);
    });
    c.restore();
    c.fillStyle = '#526652';
    c.font = '28px Georgia, serif';
    c.fillText(dateFormat.format(photo.date), 60, 832);
    c.fillStyle = '#334c37';
    c.font = 'bold 55px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
    c.fillText(placeById[last.placeId].name, 58, 908, 1040);
    c.font = '30px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
    c.fillText(`${routeNames(photo)} · ${dist(photo.distance)}`, 60, 960, 1110);
    c.textAlign = 'right';
    c.font = 'bold italic 35px Georgia, serif';
    c.fillText('OddBrain', 1380, 956);
    c.restore();
    const names = [...new Set(friendIds)].map((id) => friends[id].name).join(', ');
    target.setAttribute('aria-label', `${routeNames(photo)} · ${dist(photo.distance)} · 친구 ${names} · OddBrain`);
  }

  let stopPortrait = () => {};

  function shutter() {
    if (audioContext?.state !== 'running') return;
    const rate = audioContext.sampleRate;
    const buffer = audioContext.createBuffer(1, Math.ceil(rate * .16), rate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate;
      const envelope = Math.exp(-125 * t) + (t < .066 ? 0 : .64 * Math.exp(-65 * (t - .066)));
      samples[i] = envelope * (.28 * (Math.random() * 2 - 1) + .09 * Math.sin(2600 * t));
    }
    const click = audioContext.createBufferSource();
    click.buffer = buffer;
    click.connect(audioContext.destination);
    click.start();
  }

  function presentPortrait(photo) {
    if (reducedMotion.matches) return;
    // Animate a separate print so saving mid-pose always exports the finished photo.
    const print = document.createElement('canvas');
    print.width = 1440;
    print.height = 1010;
    print.className = 'portrait-preview';
    print.setAttribute('aria-hidden', 'true');
    $('photo').parentElement.append(print);
    const ctx = print.getContext('2d');
    const start = performance.now();
    let frame, snapped = false;
    stopPortrait = () => {
      cancelAnimationFrame(frame);
      print.remove();
      stopPortrait = () => {};
    };
    function pose(now) {
      const elapsed = now - start;
      if (elapsed >= 1500) return stopPortrait();
      if (elapsed < 450) {
        drawPhoto(print, photo, smooth(elapsed / 450));
      } else {
        ctx.drawImage($('photo'), 0, 0);
      }
      if (elapsed >= 950) {
        if (!snapped) {
          snapped = true;
          shutter();
        }
        const age = elapsed - 950;
        const rest = 1 - smooth(age / 550);
        print.style.transform = `translateY(${-12 * rest}px) rotate(${-2 * rest}deg) scale(${1 - .05 * rest})`;
        if (age < 210) {
          ctx.fillStyle = `rgba(255,255,252,${.85 * (1 - age / 210)})`;
          ctx.fillRect(0, 0, print.width, print.height);
        }
      }
      frame = requestAnimationFrame(pose);
    }
    pose(start);
  }

  function showResult(photo) {
    currentPhoto = photo;
    const newRecord = storePhoto(photo);
    drawPhoto($('photo'), photo);
    $('record').textContent = newRecord ? `새 최고 기록 ${dist(photo.distance)}` : `${regions[photo.stops.length - 1]} · ${dist(photo.distance)}`;
    lockNavigation(false);
    go('result');
    playMusic(endingMusic, .65);
    presentPortrait(photo);
  }

  function album() {
    go('album');
    $('empty').hidden = journal.photos.length > 0;
    $('photos').replaceChildren();
    const thumbnails = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const image = entry.target;
          drawPhoto(image, journal.photos[Number(image.dataset.index)]);
          observer.unobserve(image);
        }
      }
    });
    journal.photos.forEach((photo, index) => {
      const card = document.createElement('button');
      card.className = 'album-card';
      card.type = 'button';
      card.setAttribute('aria-label', `${dateFormat.format(photo.date)} ${routeNames(photo)} 사진 보기`);
      const image = document.createElement('canvas');
      image.width = 360;
      image.height = 253;
      image.dataset.index = index;
      image.setAttribute('aria-hidden', 'true');
      card.append(image);
      card.addEventListener('click', () => {
        selectedPhoto = photo;
        drawPhoto($('album-photo'), photo);
        $('photo-dialog').showModal();
      });
      $('photos').append(card);
      thumbnails.observe(image);
    });
    return thumbnails;
  }

  let albumObserver;
  let albumOrigin = 'home';
  let pausedCue, pausedPower;
  function openAlbum() {
    if (screen === 'album') return;
    albumOrigin = screen;
    pausedPower = power;
    pausedCue = phase === 'accuracy' ? performance.now() - cueStart : null;
    $('album-play').textContent = journal.photos.length ? '다시 하기 ↻' : '여행 떠나기 →';
    albumObserver = album();
  }

  function backFromAlbum() {
    if (albumOrigin === 'journey') {
      ready();
      if (pausedCue !== null) lockPower(pausedPower, performance.now() - pausedCue);
      return;
    }
    // Reuse the existing result without saving the same trip twice.
    go(albumOrigin);
  }

  function downloadPhoto(target, photo) {
    const link = document.createElement('a');
    link.download = `OddBrain-journey-${photo.date}.png`;
    link.href = target.toDataURL('image/png');
    document.body.append(link);
    link.click();
    link.remove();
  }

  art.ready.then(() => {
    art.drawCover($('cover'));
    art.drawCover($('game-card-art'), true);
  });
  art.drawCover($('cover'));
  art.drawCover($('game-card-art'), true);
  updateJournalLabels();
  $('home-link').addEventListener('click', () => go('home'));
  $('choose').addEventListener('click', () => go('games'));
  $('play').addEventListener('click', ready);
  hitButton.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    if (phase === 'accuracy') {
      hit();
    } else if (phase === 'power' && !press) {
      hitButton.setPointerCapture(event.pointerId);
      startCharge({ pointerId: event.pointerId });
    }
  });
  hitButton.addEventListener('pointerup', (event) => {
    if (press?.pointerId === event.pointerId) confirmCharge();
  });
  for (const eventName of ['pointercancel', 'lostpointercapture']) {
    hitButton.addEventListener(eventName, (event) => {
      if (press?.pointerId === event.pointerId) cancelCharge();
    });
  }
  hitButton.addEventListener('keydown', (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.repeat) return;
    if (phase === 'accuracy') hit();
    else startCharge({ key: event.key });
  });
  hitButton.addEventListener('keyup', (event) => {
    if (press?.key !== event.key) return;
    event.preventDefault();
    confirmCharge();
  });
  hitButton.addEventListener('click', (event) => {
    // Assistive technologies can activate the button without a pointer or key pair.
    if (event.detail !== 0 || event.pointerType) return;
    if (phase === 'accuracy') hit();
    else if (phase === 'power' && !press) lockPower(.56, performance.now());
  });
  hitButton.addEventListener('contextmenu', (event) => event.preventDefault());
  hitButton.addEventListener('blur', cancelCharge);
  window.addEventListener('blur', cancelCharge);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelCharge();
  });
  $('again').addEventListener('click', ready);
  $('album-back').addEventListener('click', backFromAlbum);
  $('album-play').addEventListener('click', ready);
  $('album-link').addEventListener('click', openAlbum);
  $('result-album').addEventListener('click', openAlbum);
  $('save-result').addEventListener('click', () => downloadPhoto($('photo'), currentPhoto));
  $('save-album').addEventListener('click', () => downloadPhoto($('album-photo'), selectedPhoto));
})();
