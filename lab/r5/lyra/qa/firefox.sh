#!/usr/bin/env bash
set -eu
v=${1:-v5}
browser=${FIREFOX_BIN:-/snap/firefox/current/usr/lib/firefox/firefox}
root="$(pwd)/lab/r5/lyra/screens/$v"
profile="$(mktemp -d "$root/ff-test.XXXXXX")"
trap 'rm -r -- "$profile"' EXIT
export XDG_CACHE_HOME="$profile/cache" XDG_CONFIG_HOME="$profile/config" HOME="$profile"
mkdir -p "$profile/prefs"
printf '%s\n' 'user_pref("ui.prefersReducedMotion",1);' 'user_pref("browser.newtabpage.enabled",false);' 'user_pref("datareporting.healthreport.uploadEnabled",false);' > "$profile/prefs/user.js"
for dimensions in '390,844' '1440,900'; do
  timeout 25 "$browser" --headless --no-remote --new-instance --profile "$profile/prefs" --window-size="$dimensions" --screenshot "$root/firefox-${dimensions%,*}.png" "http://127.0.0.1:4321/lab/r5/lyra/$v/"
done
