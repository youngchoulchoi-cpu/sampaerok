# 작업 현황판

파천은 두 대화에서 동시에 고치고 있습니다. **올리기 전에 `git fetch`로 상대가 올린 것을 먼저 합치고, 덮어쓰지 마십시오.** 충돌이 나도 되는 파일은 버전 표시뿐입니다(`index.html`의 `?v=`, `sw.js`, `ver.json`, `check.html`).

| 대화 | 지금 하는 일 | 만지는 파일 |
|---|---|---|
| 파천1 (리니지2 스타일 MMORPG 제작) | 설정 창 정리, 화면 크기별 자리, 게스트 시작과 계정 퀘스트, 실사 얼굴, 이어서: 망토·보스·공성·탑·렉 | `twpn.js` `grip.js` `stance.js` `look.js` `hair.js` `gearfx.js` `chars.js` `view.js` 얼굴·몸·무기 모델 |
| 파천2 | 마을 음악 17분씩 올림(23:50). 이어서 하는 일 없음 | `sound.js` `ost.js` `bgm.js` `b_*.mp3` `epic.js` |

파천2가 끝낸 것: 금룡 체력바·얇은 경험치 줄·둥근 용틀 창·메뉴 그림(`epic.js` `lux.js` `hd_*` `ep_w_*` `pp_sym.webp`), 전투 효과음 비율(`feel.js` `sound.js`)

파천1이 끝낸 것(22:40): 화면 자리 규칙은 `hudfit.js`로 모음(메뉴 세로 배치, 경험치 줄 17px, 임무 창 간격). 업데이트 뒤 소리가 바로 켜지게 `update.js`의 `sndWake`가 `audioOn()`을 부릅니다. `sound.js`의 `audioOn`과 `AC` 이름은 그대로 두십시오.

파천2가 끝낸 것(23:20): 전투 음악은 `bgm.js`가 상황(들판·지역 6곳·난전·보스·레이드·탑·공성·비무·위기)을 보고 `b_나라_상황.mp3`에서 고릅니다. 곡을 바꾸려면 파일만 갈고 `BGM.L`의 길이를 맞추면 됩니다. 새 전투 장소를 만들면 `BGM.now`에 한 줄 더해 주십시오.

클로드 쪽 주소(아티팩트)는 파일이 **512개까지**라 지금 502개로 거의 찼습니다. 그쪽에서는 음악을 5곡씩 묶은 `bp_0~17.mp3`와 `bgmpack.js`를 씁니다(`b_*.mp3`는 올리지 마십시오). 새 그림을 많이 더할 때는 한 장으로 합치거나 안 쓰는 파일을 빼야 합니다.

클로드 쪽 주소에서는 파천1도 작은 그림 18장을 `pack0.js`로 묶었습니다(`index.html`에서 `data.js` 앞에 둠, 지우지 마십시오). 지금 500개입니다.

파천1이 끝낸 것(01:20): 나라 이름을 아스테온(k)·카르디안(c)·세이란(j)으로 바꿈(코드 k·c·j는 그대로), 손가락으로 무기 쥐기(`grip.js`), 전설·천명 검 실사 모델(`twpn.js`), 스타킹·힐·새 상의, 모든 시점에서 하늘 보기(`view.js`), 새 머리 모양(`hair.js`).

파천1이 끝낸 것(00:15): 등 뒤 깃발·부채 장식 없앰(`crest.js`), 여성 새 옷, 회전 창 칼 자세, 탑에서 활동 창 열기.

파천1이 끝낸 것(23:50): 새 머리카락(`hair.js`), 레이드 입장·퇴장 준비(`rdfast.js`), 쌍검 자세.

파천1이 끝낸 것(23:40): 합성을 천명까지 넓히고 모두 합성(`rune.js` `cube.js`), 룬 모두 올리기, 무기 쥐는 자세(`stance.js`). 구천탑 음악 30곡(`tb.js` `tb_*.mp3`)과 망토·후광은 만드는 중.

파천1이 끝낸 것(23:25): 혼혈형 미인·미남 얼굴(`face_*.json` `look.js`의 나라별 기본형 `bk` `bc` `bj`), 남녀 새 몸과 옷(`m*.glb` `f*.glb`), 투구 대신 가는 관(`crest.js`의 `HM` `BM`), 새 아이템 그림(`itm.js` `it_*.webp`), 구천탑 새 경기장과 관중(`aud.js` `tw_*`).

파천2가 끝낸 것(23:50): 본성 음악은 `ost.js`의 `TWN`·`TQ`가 나라 노래와 `tw_나라.mp3`(여섯 곡, 17분)를 번갈아 틉니다. `h_` `hx_` `hy_` `s_` 곡은 이제 예비용입니다.

## 2026-12-26 08:20 #65 (bb462eb) 올림
- 목/승모근/어깨/쇄골(gearf.py neckline·softarm·subfine·clavi, packf.mjs neck), 좁은 옆트임+옆끈, 장비 창 새 배치(gearui.js), 쌍검(sheath.js SHEATH), 장비 창 망토(dollCape), 후광 옅게(cloak.js), move.js+fight.js, 우두머리+큰 맵
- 사용자 확정: 어깨 높이, 목 굵기 원래에 가깝게. 티팬티·엉덩이 노출은 안 만듦
- 재부팅 뒤 서버: bash /tmp/srv.sh. 몸만 빨리 보기: /tmp/bv/run.sh → /tmp/lgw/bv3.jpg
- 다음: 미인형 얼굴(먼저 보여주기), 탈것 모습·마을(멈춤 → 앞 일 끝나면 재개), 344/360 폭 stick 겹침

## 09:35 #66 올림 (직전 73079aa = #65 얼굴 사라짐 긴급 수정)
- 구천탑(tx), 레이드 1000(bs3), 선택창 줄서기(ln), 얼굴 고르기(LKPN: 여 9, 남 8, f=10~). 새 얼굴을 기본값으로 바꾸는 건 사용자 답 기다림
- 시험은 메모리 때문에 한 번에 하나: /tmp/solo.sh <명령>, 병렬은 br.sh(칸 1개)
- 올리기 전 /tmp/look2.sh 로 남녀 앞모습 확인
- 남은 병렬: 렉, 말 위 전투·비행, 공성전, 옷·신발, 빛·재질, 풍경, 움직임 3단계, 우두머리 실사화 / 멈춤: 탈것 모습, 마을

## 09:50 #67 올림 (6345435): pose.js 포즈·눈웃음·쓰러짐·살아 있는 캐릭터 창
- 탈것 모습(8201)·마을 확장(8202)은 새 작업으로 다시 시작(기준 bk_game67)

## 12/26 오후: #68(1b712c9), #69(105c8a3) 올림
- #68: 외형 메모리(audLite·fsFree·MG 비우기·steady.js 그래픽 메모리 보호), 지도 배경 다시 받기+끌기/두 손가락 확대, 가방 거르기(bag.js bagList), 합성·승급을 룬 합성 방식(cube.js q:1,k:'up',it), 얼굴(brow.py 일자 눈썹, LKBT 비율), 맨다리
- #69: pf_ready(turbo·sgperf), ride_ready(ridefight·fly), wear_ready(wear.js), respond.js(가다가 맞으면 싸우고 다시 감, 채팅창 반투명, 경험치 막대)
- 진행: 공성전 af51073…, 마을 a53c76…, 새 머리 모델(head_ready). 쉬는 중: 빛 a897a5…, 풍경 ae8c0d…, 우두머리 acf2f2…, 탈것 모습 aba7df…
- 사용자 지시: 스타킹 금지(맨다리), 여자 눈썹 일자·볼살, 남자는 남자답게, 합성·승급은 룬 합성처럼
- 못 재현: 외형 고를 때 튕김(실제 폰 확인 필요)
- #70(5681d84): 버프 자리(fit.js bufPut), 단계별 레이드 보상(raid2.js RWDT, LG.forge), 등급 차이 GX=[1,1.9,3.6]·GO 옵션 배율, 신발 색(wear.js shoeM), 종아리(wear_b2에서 다시 구움, body pkl은 wear_ready), 경험치 막대(레벨 없음, 두껍게, 보라→금)
- #71: 정령탄·마정탄 삭제(job.js, S.son=-1이 바꾼 표시, 탄→냥 0.6배, 힘은 항상 적용)
- #72: 천명 무기 9종(heav.js, hv_*.webp, hv<직업><D용|P봉황|S초승달>.json, 만드는 곳 /home/claude/hw = guide/tools/heaven), 무기 크기 키에 맞춤(WSZ), 망토: turbo.js 빠른 계산에 빠졌던 다리 규칙(bk) 복구 + 골반 뒤 막음(cape.js/turbo.js 둘 다 고쳐야 함), 경험치 막대 금빛 단색
- #73: swordgrip.js(동작 계산이 다 끝난 뒤 칼을 주먹 방향 17도 안으로, 팔뚝 비틀기+손목+달릴 때 팔 낮춤, 다음 계산 전 되돌림), 칼 길이 키의 0.72배(쌍검 0.66), 달릴 때 칼끝 위·바깥(stance.js), 남자 얼굴 9번 까만 얼굴 고침(look.js)
- #74: 레벨 9999(data.js need 완화, feel.js 사냥터 이름, raid2 tb), 환생 rbKeep(필요 레벨만 씀), 순위 번호 rb*1e5+lv(서버 top_list에 rb 추가), 무협 달리기(swordgrip.js arm/dir), 캐릭터 창에서 손목 보정 쌓이던 것(stand 감쌈), 남자 복근(absk.py, 칠 제거·비대칭 굴곡)

## #75~#77 (12-26)
- #75 분장실(`studio.js`), 치마 앞자락 뼈, 외형 바꿈 순서대로. #76 구천탑에서 활동 보상.
- #77 선택 화면(`lineup.js`): 손가락 신호를 놓쳐 돌리기가 죽던 것, 몸을 눌러 고르기, 위치값이 깨지던 것. 얼굴 빚기(`sculpt.js` `sculptui.js` `look.js` `make.js`): 27개 부위, 저장은 외형 숫자 30칸 뒤에 이어 붙임(0이면 자름). 새 부위는 `SCP.K` 맨 뒤에만 더함. 이도류 왼손 진짜 역수(`stance.js` `rv`, `swordgrip.js`).
- 작업 폴더 art/game 에는 아직 안 올린 남자 옷(`suit.js` `gat.js`)이 섞여 있음. 급한 배포는 마지막 bk_gameNN 을 복사해서 고침.
- #78 환생 99차(`rebirth.js` rbMul·rbTier), 환생 단추(#rbb)와 연출(`rbfx.js`), 자연 화장·쌍꺼풀·혼혈 골격(`look.js` `sculpt.js` U.B, `fo_k/l.webp` = hw/makeup.py), 승급 필터(`legend.js` AF), 봉화 버그(`twx.js` ocPick), 맞으면 반격(`respond.js`), 비행 정리(`fly.js`: 날개 있는 비호·주작만, 스스로 뜨지 않음, 산에 안 걸림).
- #79 그래픽 메모리 관리(`mem.js`): 기기 등급 lv(아이패드 1, 아이폰·저사양 2), 한도 넘으면 오래 안 쓴 그림부터 내림, 화면이 꺼지면 한 단계 가볍게 다시 엶(gl_lv, 7일). 재는 도구 /tmp/gmem.py. 환생 자세 3단계(`rbfx.js` aim).
- #80 보스 레이드 자동 반복(`raid2.js` LP=RLOOP): 끄기·5·10·30·다 쓸 때까지(S.rar). 이기면 6초 뒤 초기화권 1장으로 재입장, 지면 4초 뒤 권 없이 재도전(두 번 이어 지면 멈춤). 가방 6칸 이하·권 소진·멈추기·나가기에서 멈춤.
- #81 술사 마법검(`msword.js`, 모형 hvm*.json ← tools/heaven/magic.py): 모양·쥐는 자세는 칼(WPK(o)=0), 동작 m1~m4, 빛 글자 흐름. 의선·적 술사는 지팡이 그대로. 구천탑 단추 #m-twq(메뉴 줄)·#m-tower(펼침판).
- #82 런지 하체(`lunge.js`), 양손 대검(`gsword.js`, S.gs, 차림 값 gs, 모형 hvg*·hvs* ← tools/heaven/great.py), 휜 칼 코등이 새로, 전투 뒤 자세 calm(`pose.js`), 자리 배치기(`dock.js` DOCK.F에 이름만 더하면 됨), 들판 피해 상한(`fair.js`), 탈것 옷 뼈 물려받기(`mountfit.js`), 쌍검 왼손 효과(`twin.js`).
- #83 룬 완성품 승급(`legend.js` nd·upOf·lowR: 영웅→전설→신화→천명, 재료는 같은 부위, 완성품 옵션에도 GO 배수, 룬을 빼면 신옥 반환 `rune.js` skClear). 유저 피해에 방어력 반영(`main.js` defCut = d²/(d+6×방어), `field.js` pkHurt, `pvp.js` pvTake). 이전에는 방어력이 상쇄되어 무시됐음.
- #84 체력 새는 버그(`fair.js` 끝의 calc 감싸기): 능력치를 다시 셈할 때 환생 단계의 최대 체력에 맞춰 현재 체력을 깎아, 활동·만금전 보너스만큼(38%) 매번 사라졌음. 최대 체력을 곱하는 calc 를 새로 넣을 때는 반드시 fair.js 보다 앞에 둘 것.
- #85 남자 새 옷(`suit.js`: 몸 표면에서 떠낸 상의 a·x·d·b·c·v + 바지 a·b, 나머지는 쫄쫄이처럼 보여 뺌), 경험치 바(`respond.js`, hd_xr 금테·hd_xc 구름·hd_xp 액체), 연속 처치 고정 자리(`dock.js` DOCK.pin — 버프 줄도 이 자리를 피함), 캐릭터 창 무기 효과(`glow.js`, auraOne), 선택창 강화 수치(`lineup.js` optOf e·f), 신화·전설 칼 강화 띠가 지워지던 것(`twpn.js`는 userData.keep 만 남김 → `arms.js` mk 에 keep), 전투 뒤·축하 포즈의 고개 숙임값(`pose.js`). 관모(`gat.js`)는 U.on=false 로 꺼 둠.
- #86 전투 개편(`melee.js`): 적에게 갈 때 MEL.v 로 최대 1.72배 돌진(몸 숙임 P.m.chg → swordgrip.js), 사거리+3.4m 에서 몸을 날려 첫 칼(open_), 벨 때마다 칼 닿는 거리로 파고들고 옆으로 돌아 섬(P.rm), 둘째 칼은 가끔 한 바퀴, 맞은 적은 젖혀짐(u.jt), 적은 젖혔다 파고들며 침(hitBy). 피해·공속은 그대로. 남자 천명 부조 갑옷(`suit.js` HS, su_h*), 여자 천명·신화 a·b·c(`wheav.js`, wh_fH*). 둘 다 참고 사진 기준 2차 디자인 진행 중.
- #87 가슴 크기(`bust.js`, 외형 값 'bs' = LKV 맨 끝): 합친 모형의 점을 자리로 골라 가슴 뼈 둘(DEF-bustL/R)에 나눠 줌. 몸·옷이 같은 식이라 안 뚫림. 0이면 아무 일도 안 함. LKV 에 새 값을 넣을 때는 반드시 맨 끝에.
- #88 무기별 보여 주기 자세 36개(`wpose.js`, 남녀 × 한손검·대검·쌍검·활·마법검·지팡이 × 3): 선택창·캐릭터 창·분장실·새 캐릭터. 손이 자루를 감싸고 두 손 무기는 왼손까지 닿음, 활은 손가락이 시위에 걸림. 도움 고침: pose.js(끼우는 자리), fight.js·swordgrip.js(역수), gsword.js(두 손 쥐기 공개).
- #89 여자 천명 네 벌(`wheav.js`·`whmat.js`, wh_fHd~g: 백금 드레스·붉은 천마복·흑요 야회복·은갑 무관; 신화는 a·b·c), 망토가 긴 치마 바깥으로 물러남(cape·turbo capeHv). 구천탑 신 넷·12지신·정령 다섯 새 모델(`div.js`, tw_div.json; DIV.on=0 이면 예전).
- #90 깊은 레이드 공격력 상쇄 버그(`raid3.js` RB2.PFX=.5: 힘 r배면 우두머리는 r^.5배만 단단해짐), 공성전 X/3 바닥 제거(`siege.js`), 마나 NaN(`melee.js` 돌진 정보를 P.rm→P.lmv 로 바꿈: P.rm 은 `job.js` 의 마나 회복 값), 들판 우두머리·쌍월 발 높이(o.ly). 레이드 16마리를 구천탑 신 넷·12지신으로 교체(`rdfast.js` 끝 R_, 초상 rb_div.webp 4x4, 모형은 `div.js` DIV.raw·geo·stdM; 뼈가 없어 uB 로 몸을 굽힘), 우두머리 대사(`rdfast.js` 끝 W, 자동 반복·여럿일 때 생략), 보스별 차등 보상(`raid2.js` RWQ).
- #91 레이드 16마리에 뼈 있는 몸·동작 9가지, 연꽃 없앰(`rdfast.js`), 밑창 점을 재서 바닥에 맞춤(soleY). 들판 우두머리 발 맞춤(`roam.js` gSet·gLow·gFit: 사람은 발 뼈의 점, 짐승은 선 자세의 가장 낮은 점, 비탈 따라 기울임; 뱀·나는 것 제외). 흑뢰장군·거암역사가 안 보이던 것(`main.js`: 출현 시각 off 를 '치워짐'으로 읽음). 장비 방어력(`fair.js` GDF: 공격력에 비례, 비무장 제외; GDF.cut 은 레이드·공성전 피해 감소). 천기함 완성품의 바탕 아이템 고르기(`rune.js` rwBases·rwPick, CB.pk).
- #92 고른 장비에서 바로 룬 조합(`rune.js` rwNow·rwList·rwCards, 단추 c_me, 맨 위 장비 줄 .rwq; 가방 단추의 개수는 `ui2.js` rwReady). 전투 렉 원인: `twx.js` 의 `:has(.tx2)>*` 가 숫자가 바뀔 때마다 화면 전체를 다시 계산 → class hx2. 걷기·달리기 흔들림 줄임과 모델 걸음(`move.js` MOVE.calm, 0이면 예전). 외형 화면 전신 확대(`studio.js`·`roamui.js`), 치마 트임(`wh_fH*.json`).
- #93 구천탑 이어하기(`sculptui.js` 끝 TWS, 저장 sp_tw: 층·축복·다시 뽑기·보상, 30분 안·세 번까지)와 메모리(TWS.ease: 터치 기기는 탑 안에서 8초 넘게 안 그린 도형을 내림, `tb.js` dec: 32kHz로 풀기). 구천탑 잡음(`sound.js` 등), 탈것 안 보임(`mount.js` 다시 받기·mPre, `beast.js`), 하늘 제단(`sculptui.js` SKY, S.sky)과 탈것 신화·천명(S.mg, mGr·mR), 룬 모두 올리기는 능력마다 최고 룬 유지, 합성에 강화·룬 장비 허용(S.cmx) (`rune.js`). 새 모듈은 index.html 을 못 바꾸므로 끝 파일 `sculptui.js` 뒤에 붙임.
- #94 레이드 결과 창(`raid2.js` panel): 창틀(FRM)이 스크롤되는 칸 안에 있어 같이 밀리던 것 → 보상만 .rdb 안에서 스크롤, 창틀·단추 고정. 창틀을 붙이는 창(FRM.add)은 자기 자신을 스크롤하지 말 것. 하늘 제단 단추 그림(`sculptui.js`): #more 단추는 img 가 숨겨지므로 반드시 .pps 를 넣을 것.
- #95 최강 장비 착용(`adv.js` best): 조합 3~5천 번을 한 번에 셈하며 매번 ensure(가방 전체 점검)까지 돌아 화면이 멎던 것 → 셈하는 동안 ensure 를 쉬고(noEns), 9ms씩 나눠 셈(bestG/bestS, 쉬는 동안 S.eq 는 원래 차림), 같은 조합은 한 번만. 고르는 결과는 전과 같음. best() 는 이제 바로 돌아오므로 결과를 이어 쓰지 말 것. 가방의 더 강함 표시는 betterQ 로 나눠 붙임. 중앙 요새 안내(`main.js` warTick)를 무슨 뜻인지 알 수 있는 말로 바꾸고 탑·레이드·대결 중에는 띠를 띄우지 않음.
- #96 최소화·다른 탭에서도 계속 진행(`main.js` frame·loop): 최소화하면 rAF 가 1초에 0~1번으로 줄어 멈추던 것 → 200ms 넘게 끊기면 Worker 타이머가 loop 를 이어 부름(bgRun=1, 그리기 생략, 밀린 시간은 50ms 씩 최대 2초). ★`main.js` 를 저장소에서 직접 고쳤으므로 art/game 원본에도 같은 내용을 옮긴 뒤 묶을 것 — 안 옮기면 다음 배포에서 사라짐.
- #97 다른 앱·절전 탭에서도 계속(`sculptui.js` 끝 BGK, 설정 `hudfit.js` OPTV.bg·`setwin.js` 전투 칸): 들리지 않는 소리를 재생해 브라우저가 재우지 않게 함. 무음(0)으로 바꾸면 효과가 없어질 수 있음. 네 파일(`main.js` `hudfit.js` `setwin.js` `sculptui.js`)을 저장소에서 직접 고쳤으니 art/game 에 옮길 것.
- 접속은 채널이 아니라 서버 단위(entry.js 의 목록 `[{id:'1',n:'1서버'}]`). maxUsers 12 는 기기끼리 직접 연결하는 수일 뿐이고, 서로 보이는 사람은 60명까지(12-28 로컬 측정: 65명 접속 시 각자 60명 보임).
- #98 파티로 함께(`sculptui.js` 끝 PF, 접속 정보 U=들판; 키 이름은 네 글자 미만이어야 전달됨): ①들판의 적이 같은 나라 누구에게나 같은 자리(이름표로 난수를 고정), 파티원끼리 체력·처치·노리는 사람을 나눔(처치 보상은 쓰러뜨린 사람 + 기존 35% 나눔) ②레이드는 파티장이 아니어도 먼저 든 사람을 따라 들어감. 피해는 최대 체력의 비율로 주고받음. 구천탑은 혼자 오르는 곳으로 둠(12-28 결정). ★`main.js` `raid2.js` `party.js` `sculptui.js` 를 저장소에서 직접 고쳤으니 art/game 에 옮길 것.
- #99 폰에서 간단한 화면(`sculptui.js` 끝 HSM, 설정 `hudfit.js` OPTV.hs·`setwin.js` 전투 칸): 터치 기기이면서 너비 700 미만 또는 높이 560 이하일 때 body 에 `hs`. 싸울 때 쓰는 단추와 가방·메뉴만 남기고 활동·기술·천기함·탈것·시점·무차별은 메뉴(☰) 맨 위 줄로 옮김. 채팅은 메뉴에서 열 때만 나옴(`hs-c`). 새 단추를 `#menu` 에 붙이면 폰에서는 숨으니 HSM 의 L 목록에도 넣을 것. ★세 파일을 저장소에서 직접 고쳤으니 art/game 에 옮길 것.
- #100 유저끼리 싸울 때 체력이 안 줄던 것: ①누적 피해(presence g)를 1e9 에서 잘라, 공격력이 높으면 몇 분 뒤부터 피해가 0 → 1e15(`main.js` 두 곳, `pvp.js`) ②회복이 받는 피해 상한(1초 26%)보다 컸음 → 싸우는 동안 1초 2%·모은 몫 8%(`sculptui.js` 끝), 회피는 25%까지(`field.js` pkHurt) ③힘 차이가 크면 상한을 풂(`field.js` pkBig, `fair.js` FAIR.off). 상대 공격력은 접속 정보 A 로 받음. 비무장(대기열)은 자체 능력치라 그대로. ★`main.js` `pvp.js` `field.js` `fair.js` `sculptui.js` 를 저장소에서 직접 고쳤으니 art/game 에 옮길 것.
- #101 유저끼리 싸우기 점검에서 더 찾은 것: ①일곱 명 넘게 싸운 뒤 처음 상대와 다시 붙으면 피해가 0 → 때린 상대를 P.pk 맨 뒤로(`main.js` deal), 받는 쪽은 목록에 내가 없으면 누적을 그대로 둠(`main.js` onPeers·`pvp.js`) ②공격력이 몇 배 높아도 한 번에 7%씩만 닳던 것 → 공격력 비율(1~8배)만큼 상한도 늘림(`field.js` pkHurt, `fair.js` FAIR.k) ③보호막이 회복 제한을 비켜 가던 것 → 싸우는 동안 최대 체력의 20%까지, 상대 창에 보호막 표시(접속 정보 D) ④흡수로 체력이 잠깐 100%로 보이던 것(`sculptui.js` deal) ⑤내 기기가 멈칫하면 상대를 자리 비움으로 보고 0으로 만들던 것(`field.js` gw) ⑥체력 1% 미만이 0으로 전송되던 것, 쓰러진 상대를 계속 때리던 것(`main.js` h·gone). ⑦공성 상태(접속 정보 F[3])를 `roam.js` 가 덮어써 상대 나라·동료가 공성전을 몰랐던 것 → F[6](`siege.js`). F 의 칸: 0 칭호·1 탑·2 버전·3·4 roam·5 sink·6 공성. ★고친 파일은 art/game 원본에도 옮길 것.
- #102 렉·누수 점검: ①나간 유저의 모형·빛·망토가 남던 것(`main.js` freeP) ②유저가 모이면 가까운 7명만 온전히, 나머지는 덜 자주 움직임(`main.js` crowdLod, `cape.js` 셈 횟수 한도, `arms.js`, `fxb.js` 양면 효과 한 번에) ③최소화 중에도 청소(`clean.js`) ④창·공성·탑·비무 첫 멈칫(`batch.js` `chars.js` `crowd.js` `cube.js` `glory.js` `look.js` `mountfit.js` `pvp.js` `rebirth.js`).
- #103 먼 곳까지 미리 보여 주기(`mem.js` U.far, `main.js` farMk, `flora.js` `field.js` `realism.js` `roam.js`): 적 120m, 덤불 70m. 초당 52프레임 아래로 떨어지면 한 단계씩 거둠(MEM.farGov, 기기에 far_lv 저장). 거리를 늘릴 때는 CPU 를 4배 느리게 한 상태로도 잴 것.
- #104 한 계정은 한 곳에서만(`solo.js`, `lobby.js` acPush): 나중에 접속한 쪽이 이어 가고 먼저 있던 쪽이 끊김. 끊을지는 서버의 저장 거절(old)과 캐릭터의 sid 로만 정함. 같은 브라우저의 탭은 BroadcastChannel 로 기록까지 넘겨줌(저장소는 다른 탭에 늦게 비침).
- #105 화면 크기별 자리(`seat.js`, 맨 나중에 부름): 오른쪽 메뉴의 차례 ORD 와 줄 수, 메뉴 창, 지도 표시 비켜 놓기. 새 메뉴 단추는 ORD 에, 잠깐 뜨는 표시는 `dock.js` F 에 이름을 더할 것. ★#102~#105 는 저장소에서 직접 고쳤으니 art/game 에 옮길 것(`guide/patch/art-game-102-105.patch`).
- #106 다른 게임과 함께 켤 때·유저가 모일 때의 렉: ①유저가 모여 느려지면 `main.js` CRD.gov 가 유저 표현을 0~3단계로 줄임(온전히 그리는 사람 7→4→2→1, 3단계는 가까운 다섯 밖은 이름만, 장식은 crowdDeco 로 층을 0 으로) ②`main.js` GV2: 해상도가 안 바뀌는 단계는 건너뛰고 빨리 내려감(slow 0~6), 몹시 느렸던 기기는 12시간 동안 가벼운 단계로 시작(pc_slow), slow 2 부터 아주 작게 보이는 물체 생략 ③설정 전투 칸 '가볍게 하기'(OPTV.lt): 1초 30번만 그림 ④세상 짓기를 토막 냄: ★buildWorld 는 이제 async 이므로 감쌀 때 반드시 await 할 것(`world.js` `land.js` `realism.js` `roam.js`) ⑤레이드 그림 자르기는 창을 처음 열 때(`rdfast.js` `raid3.js`). 재는 법: CPU 를 2·4배 느리게 하고 유저 15명을 넣어 볼 것. 같은 화면에서도 그리기 횟수가 아니라 CPU 가 먼저 모자람.
