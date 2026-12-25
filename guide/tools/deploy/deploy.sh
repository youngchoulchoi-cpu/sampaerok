#!/bin/bash
# 새 내용을 저장소에 올림: ./deploy.sh "바뀐 점". 상대 대화(파천2)가 먼저 올린 것이 있으면 멈춤
set -e
cd /home/claude/sampaerok; git fetch -q
if [ -n "$(git diff --name-only HEAD origin/main -- . ':!WORK.md')" ] && [ -z "$MERGED" ]; then echo "!! 상대가 먼저 올림:"; git log --oneline HEAD..origin/main; git diff --stat HEAD origin/main | tail -20; exit 3; fi
git reset -q --hard origin/main
cd /home/claude/p2p && ./build.sh; cd /home/claude/sampaerok; find . -mindepth 1 -maxdepth 1 ! -name .git ! -name WORK.md -exec rm -rf {} +; cp -r /home/claude/p2p/site/. .
[ -n "$WORK" ] && cp "$WORK" WORK.md
git add -A; git diff --cached --stat | tail -40; git commit -qm "$1

Co-Authored-By: Claude <noreply@anthropic.com>"; git push origin main 2>&1 | tail -1
