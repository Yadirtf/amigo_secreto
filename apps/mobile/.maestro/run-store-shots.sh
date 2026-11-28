#!/usr/bin/env sh
# Play Store screenshots at the emulator's full resolution (1080×2340).
set -eu
maestro test apps/mobile/.maestro/store-shots.yaml -e THEME=store \
  --debug-output maestro-debug/store-shots
