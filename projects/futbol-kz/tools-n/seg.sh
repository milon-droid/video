# seg.sh URL OUT — 5 потоков по 32 МБ
U="$1"; O="$2"; N=$(curl -sIL --max-time 40 "$U" | tr -d '\r' | awk 'tolower($1)=="content-length:"{n=$2}END{print n}'); C=33554432; mkdir -p "$O.d"; export U O C N; echo N=$N
seq 0 $C $((N-1)) | (cat; echo) | awk 'NF' | awk '{a[NR]=$1}END{print a[NR];for(i=1;i<NR;i++)print a[i]}' | xargs -P 5 -I{} bash -c 'a={}; b=$((a+C-1)); [ $b -ge $N ] && b=$((N-1)); for k in 1 2 3 4 5 6 7 8; do curl -sfL --max-time 240 --speed-limit 20000 --speed-time 25 -r $a-$b -o "$O.d/$a" "$U" && [ $(stat -c %s "$O.d/$a") = $((b-a+1)) ] && { dd if="$O.d/$a" of="$O" bs=1M seek=$a oflag=seek_bytes conv=notrunc status=none; rm "$O.d/$a"; echo ok $a; exit; }; sleep 3; done; echo FAIL $a'
echo DONE
