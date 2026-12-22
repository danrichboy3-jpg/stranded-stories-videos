#!/bin/bash
# Put finished episode files on the "media" branch so YouTube Studio can fetch them from
#   https://raw.githubusercontent.com/<owner>/<repo>/media/<EP>/<file>
# The branch is rewritten each time (only the episodes named are kept) so the repository stays small.
# usage: pipeline/publish_media.sh ep5          (one episode)
#        pipeline/publish_media.sh ep4 ep5      (keep an episode whose uploads are still pending)
set -e
[ -n "$1" ] || { echo "usage: $0 EP [EP...]"; exit 1; }
cd "$(dirname "$0")/.."
REMOTE=$(git remote get-url origin)
TMP=$(mktemp -d)
for EP in "$@"; do mkdir -p "$TMP/$EP"; cp out/$EP/* "$TMP/$EP/"; done
cd "$TMP"; git init -q -b media; git add -A
git -c user.name="Stranded Stories" -c user.email="bot@stranded-stories" commit -qm "media for $*"
git push -q -f "$REMOTE" media
SLUG=$(echo "$REMOTE" | sed -E 's#.*github.com[:/](.*)$#\1#; s#\.git$##')
for EP in "$@"; do for f in "$EP"/*; do echo "https://raw.githubusercontent.com/$SLUG/media/$f"; done; done
