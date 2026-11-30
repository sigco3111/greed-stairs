#!/bin/bash
# 사용: tools/withserver.sh "명령..." (명령 안에서 $URL 사용)
cd /downloads/greed-stairs-game
npx vite --port 5173 --host 127.0.0.1 > /tmp/vite.log 2>&1 &
PID=$!
for i in $(seq 1 30); do curl -s -o /dev/null http://127.0.0.1:5173/ && break; sleep 0.3; done
export URL=http://127.0.0.1:5173
bash -c "$1"
kill $PID 2>/dev/null; wait $PID 2>/dev/null
