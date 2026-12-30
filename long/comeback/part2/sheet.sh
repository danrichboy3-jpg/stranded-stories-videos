# sheet.sh <folder prefix> <first shot> <out> [n] : 2 stills per shot (0.5 s per step, video ends at the last step), 6 across
for i in $(seq 20); do ls /mnt/user-data/uploads/mcp/$1*/*.mp4 >/dev/null 2>&1 && break; sleep 1; done; sleep 1; cp /mnt/user-data/uploads/mcp/$1*/*.mp4 st.mp4; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 st.mp4); N=${4:-48}; rm -f /tmp/s_*.jpg
for i in $(seq 1 $N); do T=$(python3 -c "print(max(0,$D-($N-$i)*.5-1.0))"); S=$i; echo "ffmpeg -v error -y -ss $T -i st.mp4 -frames:v 1 -vf scale=640:-1,drawtext=text=$S:fontsize=40:fontcolor=white:box=1:boxcolor=black /tmp/s_$(printf %03d $i).jpg"; done | xargs -P 8 -I{} sh -c '{}'
ffmpeg -v error -y -pattern_type glob -i '/tmp/s_*.jpg' -vf tile=4x6 $3_%d.jpg; ls $3_*
