# still.sh <folder> <n> : contact sheets from a stepped-freeze recording (0.5 s per step, ends at the end)
sleep 2; cp /mnt/user-data/uploads/mcp/$1*/*.mp4 st.mp4; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 st.mp4); rm -f /tmp/s_*.jpg
for i in $(seq 1 $2); do T=$(python3 -c "print(max(0,$D-($2-$i)*.5-.42))"); ffmpeg -v error -y -ss $T -i st.mp4 -frames:v 1 -vf "transpose=2,crop=ih*9/16:ih,scale=360:-1,drawtext=text=$i:fontsize=36:fontcolor=white:box=1:boxcolor=black" /tmp/s_$(printf %02d $i).jpg; done
