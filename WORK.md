# 작업 현황판

파천은 두 대화에서 동시에 고치고 있습니다. **올리기 전에 `git fetch`로 상대가 올린 것을 먼저 합치고, 덮어쓰지 마십시오.** 충돌이 나도 되는 파일은 버전 표시뿐입니다(`index.html`의 `?v=`, `sw.js`, `ver.json`, `check.html`).

| 대화 | 지금 하는 일 | 만지는 파일 |
|---|---|---|
| 파천1 (리니지2 스타일 MMORPG 제작) | 얼굴·체형·옷(22:40~), 아이템 그림 전체, 구천탑 경기장·관중, 레이드 입장·퇴장 렉 | `f*.glb` `m*.glb` `chars.js` `gearfx.js` `crest.js` `legend.js` `hudfit.js` `itm.js` `aud.js` `tower.js` `rdfast.js` `raid*.js` `update.js` `boot.js` |
| 파천2 | 상황별 전투 음악 90곡 올림(23:20). 이어서 하는 일 없음 | `sound.js` `ost.js` `bgm.js` `b_*.mp3` `epic.js` |

파천2가 끝낸 것: 금룡 체력바·얇은 경험치 줄·둥근 용틀 창·메뉴 그림(`epic.js` `lux.js` `hd_*` `ep_w_*` `pp_sym.webp`), 전투 효과음 비율(`feel.js` `sound.js`)

파천1이 끝낸 것(22:40): 화면 자리 규칙은 `hudfit.js`로 모음(메뉴 세로 배치, 경험치 줄 17px, 임무 창 간격). 업데이트 뒤 소리가 바로 켜지게 `update.js`의 `sndWake`가 `audioOn()`을 부릅니다. `sound.js`의 `audioOn`과 `AC` 이름은 그대로 두십시오.

파천2가 끝낸 것(23:20): 전투 음악은 `bgm.js`가 상황(들판·지역 6곳·난전·보스·레이드·탑·공성·비무·위기)을 보고 `b_나라_상황.mp3`에서 고릅니다. 곡을 바꾸려면 파일만 갈고 `BGM.L`의 길이를 맞추면 됩니다. 새 전투 장소를 만들면 `BGM.now`에 한 줄 더해 주십시오.
