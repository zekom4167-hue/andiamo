#!/bin/bash
# يعيد بناء بيئة العمل بعد ما الـsandbox يتفرّغ: JDK + Android build-tools + platform + puppeteer + mkvideo
set -e
cd ~
mkdir -p dl proj sdk/platforms sdk/build-tools
[ -d ~/andiamo ] || git clone -q https://github.com/zekom4167-hue/andiamo.git ~/andiamo
if [ ! -x ~/jdk/bin/javac ]; then
  curl -sL -o ~/dl/jdk.tgz "https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse"
  tar xzf ~/dl/jdk.tgz -C ~ && mv ~/jdk-* ~/jdk
fi
if [ ! -x ~/sdk/build-tools/33.0.2/aapt2 ]; then
  curl -sL -o ~/dl/bt.zip "https://dl.google.com/android/repository/build-tools_r33-linux.zip"
  rm -rf /tmp/bt && unzip -q -o ~/dl/bt.zip -d /tmp/bt && mv /tmp/bt/android-13 ~/sdk/build-tools/33.0.2
fi
if [ ! -f ~/sdk/platforms/android-33/android.jar ]; then
  curl -sL -o ~/dl/plat.zip "https://dl.google.com/android/repository/platform-33-ext3_r03.zip"
  rm -rf /tmp/plat && unzip -q -o ~/dl/plat.zip -d /tmp/plat && mv /tmp/plat/android-13 ~/sdk/platforms/android-33
fi
[ -d ~/proj/node_modules/puppeteer-core ] || (cd ~/proj && npm install --silent puppeteer-core@23 >/dev/null 2>&1)
cp ~/andiamo/tools/mkvideo.js ~/proj/mkvideo.js
echo SETUP_OK
