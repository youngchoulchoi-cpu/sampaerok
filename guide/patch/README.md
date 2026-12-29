> **이제 필요 없는 안내입니다(2026-12-29).** 원본이 이 저장소의 `main`으로 바뀌었고, 아래 패치 세 개는 모두 들어 있습니다. 지난 기록으로만 남겨 둡니다.

# art/game 원본에 옮길 수정 (WORK.md #96~#101)

저장소에서 직접 고친 내용입니다. 원본에 옮기기 전에 원본으로 배포하면 최소화·파티·폰 화면·PvP 수정이 모두 사라집니다.

- 변경분: `art-game-96-101.patch` (커밋 42ec04d → 4129c4e)
- 파일 10개: fair.js field.js hudfit.js main.js party.js pvp.js raid2.js sculptui.js setwin.js siege.js

## 옮기는 순서

1. art/game 을 백업합니다.
2. 변경분을 내려받습니다.

       curl -fL -o /tmp/p.patch https://raw.githubusercontent.com/youngchoulchoi-cpu/sampaerok/main/guide/patch/art-game-96-101.patch

3. art/game 안에서 먼저 확인하고, 문제가 없으면 적용합니다.

       patch -p1 --dry-run < /tmp/p.patch
       patch -p1 < /tmp/p.patch

4. 파일 10개를 저장소 main 과 비교해, 남은 차이가 아직 안 올린 작업뿐인지 확인합니다.

## 주의

- 파일을 통째로 덮어쓰지 않습니다. 원본에만 있는 작업이 사라집니다. 안 맞는 부분은 양쪽을 모두 살려 손으로 합칩니다.
- index.html, sw.js, ver.json, check.html 은 버전 번호만 바뀐 것이라 옮기지 않습니다. 다음 배포 버전은 261229114110 보다 커야 합니다.

## 이어서 옮길 것 (WORK.md #102~#105)

`art-game-96-101.patch` 를 먼저 적용한 뒤 같은 방법으로 `art-game-102-105.patch` 를 적용합니다. 새 파일은 `solo.js`, `seat.js` 이고, `index.html` 의 `sculptui.js` 다음에 `seat.js`, `solo.js` 차례로 부릅니다.

    curl -fL -o /tmp/p2.patch https://raw.githubusercontent.com/youngchoulchoi-cpu/sampaerok/main/guide/patch/art-game-102-105.patch

## 이어서 옮길 것 (WORK.md #106)

`art-game-102-105.patch` 다음에 같은 방법으로 `art-game-106.patch` 를 적용합니다. 새 파일은 없습니다. `buildWorld` 가 async 로 바뀌었으니, 원본에서 이 함수를 감싼 곳이 더 있으면 `await` 를 붙입니다.

    curl -fL -o /tmp/p3.patch https://raw.githubusercontent.com/youngchoulchoi-cpu/sampaerok/main/guide/patch/art-game-106.patch
