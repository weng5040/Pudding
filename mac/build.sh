#!/bin/sh
# Builds a universal (Apple silicon + Intel) build/Pudding.app at the repo root. Usage: sh mac/build.sh
# macOS 13 is the floor: the x86_64 Swift compatibility libraries are not shipped for 12.
set -eu
cd "$(dirname "$0")/.."
APP=build/Pudding.app
rm -rf "$APP" build/arch
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources/web" build/arch
for arch in arm64 x86_64; do
    xcrun swiftc -O -swift-version 5 -target "$arch-apple-macosx13.0" \
        -framework Cocoa -framework WebKit -o "build/arch/Pudding-$arch" mac/*.swift
done
lipo -create build/arch/Pudding-arm64 build/arch/Pudding-x86_64 -output "$APP/Contents/MacOS/Pudding"
cp mac/Info.plist "$APP/Contents/Info.plist"
cp web/*.html web/*.js web/THREE_LICENSE "$APP/Contents/Resources/web/"
sh mac/sign.sh "$APP"
echo "built $APP"
