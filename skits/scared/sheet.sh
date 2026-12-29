# sheet.sh <folder prefix> <n> <per sheet>: stills, then contact sheets sheet_*.jpg
bash still.sh $1 $2; rm -f sheet_*.jpg; ffmpeg -v error -y -pattern_type glob -i '/tmp/s_*.jpg' -vf "tile=${3:-7}x2" sheet_%d.jpg; ls sheet_*
