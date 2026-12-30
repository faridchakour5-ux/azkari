for k in "$@"; do
 [ -f $k/done ] && continue
 rm -rf $k/f; D="$(dirname "$0")"; node "$D/video.mjs" render $k && python3 "$D/enc.py" $k && touch $k/done && rm -rf $k/f && echo "OK $k $(date +%T) $(stat -c %s $k/v.mp4)" || echo "FAIL $k"
done; echo LANE-END
