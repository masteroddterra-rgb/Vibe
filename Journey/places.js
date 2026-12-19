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
      { id: 'woods', name: '솔숲 산책길', common: ['squirrel', 'hedgehog'], rare: 'deer' },
      { id: 'hill', name: '북한산', common: ['squirrel', 'rabbit'], rare: 'magpie' },
      { id: 'station', name: '작은 기차역', common: ['cat', 'pigeon'], rare: 'white-butterfly' }
    ],
    [
      { id: 'airport', name: '인천공항', common: ['pigeon', 'sparrow'], rare: 'magpie' },
      { id: 'island', name: '제주도', common: ['gull', 'rabbit'], rare: 'red-lily' },
      { id: 'wetland', name: '순천만', common: ['duck', 'heron'], rare: 'kingfisher' }
    ],
    [
      { id: 'seattle', name: '시애틀', common: ['gull', 'squirrel'], rare: 'fox' },
      { id: 'tundra', name: '핀란드 라플란드', common: ['reindeer', 'snow-bird'], rare: 'polar-fox' }
    ]
  ];
  const friends = {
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
