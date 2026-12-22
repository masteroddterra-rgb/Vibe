'use strict';

// 가까운 곳 → 중간거리 → 먼 곳 순서. 앨범이 참조하는 기존 ID는 유지한다.
const JourneyData = (() => {
  const regions = ['가까운 곳', '중간거리', '먼 곳'];
  const rareChance = [0.24, 0.18, 0.14];
  const places = [
    [
      { id: 'yard', name: '앞마당', common: ['dandelion', 'rabbit'], rare: 'white-butterfly' },
      { id: 'brook', name: '동네 개울', common: ['duck', 'sparrow'], rare: 'kingfisher' },
      { id: 'market', name: '한옥마을', common: ['cat', 'sparrow'], rare: 'red-lily' },
      { id: 'woods', name: '솔숲 산책길', common: ['squirrel', 'hedgehog', 'tit', 'raccoon-dog'], rare: 'deer' },
      { id: 'hill', name: '북한산', common: ['squirrel', 'rabbit', 'crow', 'red-squirrel'], rare: 'magpie' },
      { id: 'school', name: '초등학교', common: ['sparrow', 'pigeon'], rare: 'magpie' },
      { id: 'playground', name: '어린이놀이터', common: ['cat', 'sparrow'], rare: 'white-butterfly' },
      { id: 'bazaar', name: '재래시장', common: ['cat', 'pigeon'], rare: 'magpie' },
      { id: 'badminton', name: '배드민턴장', common: ['sparrow', 'squirrel'], rare: 'white-butterfly' },
      { id: 'bulgwang', name: '불광천', common: ['duck', 'heron', 'otter'], rare: 'kingfisher' },
      { id: 'cafe', name: '동네 커피숍', common: ['cat', 'dandelion'], rare: 'white-butterfly' },
      { id: 'store', name: '평상 달린 동네 슈퍼마켓', common: ['cat', 'sparrow'], rare: 'magpie' },
      { id: 'alley', name: '빨간 벽돌집 골목길', common: ['cat', 'dandelion'], rare: 'white-butterfly' },
      { id: 'station', name: '작은 기차역', common: ['cat', 'pigeon'], rare: 'white-butterfly' }
    ],
    [
      { id: 'airport', name: '인천공항', common: ['pigeon', 'sparrow'], rare: 'magpie' },
      { id: 'island', name: '제주도', common: ['gull', 'rabbit'], rare: 'red-lily' },
      { id: 'bakery', name: '대전 큰 빵집', common: ['pigeon', 'sparrow'], rare: 'cat' },
      { id: 'jeonju', name: '전주 한옥마을', common: ['cat', 'sparrow'], rare: 'magpie' },
      { id: 'folk', name: '민속촌', common: ['rabbit', 'dandelion', 'pheasant'], rare: 'white-butterfly' },
      { id: 'seorak', name: '설악산', common: ['squirrel', 'hedgehog', 'maple', 'eagle'], rare: 'deer' },
      { id: 'beach', name: '해운대', common: ['gull', 'pigeon'], rare: 'white-butterfly' },
      { id: 'orchard', name: '사과 과수원', common: ['rabbit', 'hedgehog'], rare: 'magpie' },
      { id: 'berries', name: '딸기밭', common: ['rabbit', 'sparrow'], rare: 'white-butterfly' },
      { id: 'rice', name: '벼가 자라는 논', common: ['duck', 'heron', 'stork', 'water-deer'], rare: 'kingfisher' },
      { id: 'bamboo', name: '담양 대나무밭', common: ['squirrel', 'sparrow'], rare: 'deer' },
      { id: 'tea', name: '보성 녹차밭', common: ['rabbit', 'dandelion'], rare: 'red-lily' },
      { id: 'wetland', name: '순천만', common: ['duck', 'heron', 'otter'], rare: 'kingfisher' }
    ],
    [
      { id: 'seattle', name: '시애틀', common: ['gull', 'squirrel', 'elk'], rare: 'fox' },
      { id: 'tundra', name: '핀란드 라플란드', common: ['reindeer', 'snow-bird', 'seal', 'polar-bear'], rare: 'polar-fox' },
      { id: 'tokyo', name: '도쿄', common: ['crow', 'cat'], rare: 'tit' },
      { id: 'hawaii', name: '하와이', common: ['gull', 'white-butterfly'], rare: 'penguin' },
      { id: 'paris', name: '프랑스 파리 에펠탑', common: ['pigeon', 'sparrow'], rare: 'red-squirrel' },
      { id: 'rome', name: '로마 콜로세움', common: ['cat', 'pigeon'], rare: 'eagle' },
      { id: 'platform', name: '영국 기차 승강장', common: ['pigeon', 'crow'], rare: 'fox' },
      { id: 'palace', name: '태국의 궁전', common: ['sparrow', 'white-butterfly'], rare: 'stork' }
    ]
  ];
  const friends = {
    'maple': { name: '단풍잎', kind: 'guest', color: '#d95835' },
    'crow': { name: '까마귀', kind: 'guest', color: '#41404b' },
    'raccoon-dog': { name: '너구리', kind: 'guest', color: '#b59471' },
    'water-deer': { name: '고라니', kind: 'guest', color: '#c59669' },
    'eagle': { name: '독수리', kind: 'guest', color: '#986942' },
    'tit': { name: '오목눈이', kind: 'guest', color: '#fff5e7' },
    'stork': { name: '황새', kind: 'guest', color: '#fff7e3' },
    'pheasant': { name: '꿩', kind: 'guest', color: '#b68a50' },
    'seal': { name: '하프물범', kind: 'guest', color: '#fff7e6' },
    'elk': { name: '엘크', kind: 'guest', color: '#a9784d' },
    'polar-bear': { name: '북극곰', kind: 'guest', color: '#fff9ed' },
    'penguin': { name: '펭귄', kind: 'guest', color: '#383942' },
    'otter': { name: '수달', kind: 'guest', color: '#a37855' },
    'red-squirrel': { name: '청설모', kind: 'guest', color: '#887360' },
    dandelion: { name: '민들레', kind: 'flower', color: '#ebc66d' },
    'red-lily': { name: '분홍 들꽃', kind: 'flower', color: '#dfa28f' },
    'white-butterfly': { name: '하얀 나비', kind: 'butterfly', color: '#fff4d7' },
    rabbit: { name: '토끼', kind: 'rabbit', color: '#e1c7a1' },
    duck: { name: '오리', kind: 'bird', color: '#e8c37d' },
    sparrow: { name: '참새', kind: 'bird', color: '#b88e6b' },
    kingfisher: { name: '물총새', kind: 'bird', color: '#87bab9' },
    cat: { name: '고양이', kind: 'cat', color: '#d9ae83' },
    squirrel: { name: '다람쥐', kind: 'squirrel', color: '#b77953' },
    hedgehog: { name: '고슴도치', kind: 'hedgehog', color: '#dcc29c' },
    deer: { name: '사슴', kind: 'deer', color: '#c99c6e' },
    magpie: { name: '까치', kind: 'bird', color: '#7c8184' },
    pigeon: { name: '비둘기', kind: 'bird', color: '#acafc0' },
    gull: { name: '갈매기', kind: 'bird', color: '#f2ebdc' },
    heron: { name: '왜가리', kind: 'bird', color: '#b7c4ba' },
    fox: { name: '붉은여우', kind: 'fox', color: '#d09262' },
    reindeer: { name: '순록', kind: 'deer', color: '#a58d74' },
    'snow-bird': { name: '눈새', kind: 'bird', color: '#e4e6e2' },
    'polar-fox': { name: '북극여우', kind: 'fox', color: '#f1e9d4' }
  };
  return { places, friends, regions, rareChance };
})();
