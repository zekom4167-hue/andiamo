#!/bin/bash
# usage: release.sh 1.1 "notes"
set -e
V=$1; N=$2; CODE=$(python3 -c "a,b=\"$V\".split('.');print(int(a)*100+int(b))")
cd ~/andiamo
export PATH=$HOME/jdk/bin:$PATH
export GH_TOKEN="$(cat ~/.vault/github-pat-zekom4167-hue-95302b/password)"
sed -i "s/var C=\"andiamo-v[^\"]*\"/var C=\"andiamo-v$V\"/" docs/sw.js
sed -i "s/window.APPV=\"[^\"]*\"/window.APPV=\"$V\"/" docs/data/changelog.js
node --check docs/app.js
(cd android && ./build.sh $CODE $V >/tmp/build.log 2>&1) || { tail -20 /tmp/build.log; exit 1; }
cp android/out/Andiamo-$V.apk docs/download/
cp android/out/Andiamo-$V.apk docs/download/Andiamo-latest.apk
ls -t docs/download/Andiamo-*.apk | grep -v 'Andiamo-latest.apk' | tail -n +5 | while read f; do rm -f "$f"; done
git add -A; git commit -qm "Andiamo v$V: $N"
git -c credential.helper='!f(){ echo username=zekom4167-hue; echo password=$GH_TOKEN; };f' push -q https://github.com/zekom4167-hue/andiamo.git main
gh release create v$V android/out/Andiamo-$V.apk --repo zekom4167-hue/andiamo --title "Andiamo $V" --notes "$N" >/dev/null 2>&1 || true
M=$(md5sum android/out/Andiamo-$V.apk | cut -d' ' -f1)
for i in $(seq 1 15); do curl -sL -o /tmp/dl.apk -w "%{http_code}" https://zekom4167-hue.github.io/andiamo/download/Andiamo-$V.apk > /tmp/code; [ "$(cat /tmp/code)" = 200 ] && [ "$(md5sum /tmp/dl.apk|cut -d' ' -f1)" = "$M" ] && break; sleep 10; done
echo "v$V pages=$(cat /tmp/code) size=$(stat -c%s /tmp/dl.apk) md5=$(md5sum /tmp/dl.apk|cut -d' ' -f1) local=$M"
echo "https://zekom4167-hue.github.io/andiamo/download/Andiamo-$V.apk"
