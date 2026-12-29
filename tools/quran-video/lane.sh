for k in "$@"; do
 [ -f $k/done ] && continue
 rm -rf $k/f; node "$(dirname "$0")/video.mjs" render $k || { echo "FAIL $k"; continue; }
 T=$(cat $k/total); E=$(node -p "JSON.parse(require('fs').readFileSync('$k/cfg.json')).E")
 (cd $k && ffmpeg -v error -y -f concat -safe 0 -i l.txt -loop 1 -framerate 25 -i ../bar.png -i a.mp3 -filter_complex "[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,fps=25[v];[v][1:v]overlay=x='W-W*clip((t-4)/$E,0,1)':y=1073:eval=frame[o];[2:a]afade=t=out:st=$(node -p "($E-0.4).toFixed(2)"):d=0.4,adelay=4000:all=1,apad=whole_dur=$T[a]" -map "[o]" -map "[a]" -t $T -c:v libx264 -preset veryfast -tune stillimage -crf 21 -g 250 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart v.mp4 && touch done && rm -rf f && echo "OK $k $(date +%T) $(stat -c %s v.mp4)")
done; echo LANE-END
