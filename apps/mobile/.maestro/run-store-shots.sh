#!/usr/bin/env sh
# Play Store screenshots at the emulator's full resolution (1080×2340).
# The first cold start at full resolution is slow on the CI emulator, so the
# app is opened once to warm up, and the flow gets a second try.
set -u
adb shell monkey -p com.entrenos.amigosecreto -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
sleep 60
for try in 1 2; do
  find . -type d -name shots -not -path "*/node_modules/*" -prune -exec rm -rf {} +
  # Start each try with empty collections (indexes stay), so Laura begins with no groups.
  mongo=$(docker ps -q --filter ancestor=mongo:8 | head -n 1)
  [ -n "$mongo" ] && docker exec "$mongo" mongosh --quiet entrenos_e2e --eval 'db.getCollectionNames().forEach((c) => db.getCollection(c).deleteMany({}))' >/dev/null
  if maestro test apps/mobile/.maestro/store-shots.yaml -e THEME=store \
    --debug-output "maestro-debug/store-shots-$try"; then
    # Also print the shots into the log, for sandboxes that can read job logs
    # but not artifact storage. Decode: text between the markers | base64 -d | tar x
    echo "STORE-SHOTS-BEGIN"
    find . -path "*/shots/store-*.png" -not -path "./node_modules/*" | tar -cf - -T - | base64 -w 120
    echo "STORE-SHOTS-END"
    exit 0
  fi
  echo "store-shots attempt $try failed"
done
exit 1
