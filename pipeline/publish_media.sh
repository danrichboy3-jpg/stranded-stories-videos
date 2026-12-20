#!/bin/bash
# Put one episode's finished files on the "media" branch so YouTube Studio can fetch them from
#   https://raw.githubusercontent.com/<owner>/<repo>/media/<EP>/<file>
# The branch is rewritten each time (only the newest episode is kept) so the repository stays small.
set -e
EP="$1"; cd "$(dirname "$0")/.."
REMOTE=$(git remote get-url origin)
TMP=$(mktemp -d); mkdir -p "$TMP/$EP"; cp out/$EP/* "$TMP/$EP/"
cd "$TMP"; git init -q -b media; git add -A
git -c user.name="Stranded Stories" -c user.email="bot@stranded-stories" commit -qm "media for $EP"
git push -q -f "$REMOTE" media
SLUG=$(echo "$REMOTE" | sed -E 's#.*github.com[:/](.*)$#\1#; s#\.git$##')
for f in "$EP"/*; do echo "https://raw.githubusercontent.com/$SLUG/media/$f"; done
