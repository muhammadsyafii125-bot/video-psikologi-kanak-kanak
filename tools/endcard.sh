#!/bin/bash
# usage: tools/endcard.sh <video_siap.mp4> <poster.png> <keluar.mp4> [saat poster, lalai 4]
# Menyambung poster di hujung video siap (1080x1920, ada audio) dengan peralihan lembut 0.5 saat.
set -euo pipefail
in="$1"; img="$2"; out="$3"; hold="${4:-4}"; x=0.5
d=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$in" | tr -d ',')
off=$(python3 -c "print(round($d-$x,3))"); tot=$(python3 -c "print(round($d+$hold-$x,3))")
ffmpeg -y -loglevel error -i "$in" -loop 1 -framerate 30 -t "$hold" -i "$img" \
 -f lavfi -t 3 -i "aevalsrc='0.10*exp(-2.2*t)*sin(2*PI*523.25*t)+0.08*exp(-2.2*max(t-0.12,0))*gte(t,0.12)*sin(2*PI*659.25*t)+0.07*exp(-2.0*max(t-0.24,0))*gte(t,0.24)*sin(2*PI*783.99*t)':s=48000" \
 -filter_complex "[0:v]fps=30,format=yuv420p,setsar=1,settb=1/30[a];[1:v]scale=1080:1920,fps=30,format=yuv420p,setsar=1,settb=1/30[b];[a][b]xfade=transition=fade:duration=$x:offset=$off[v];[0:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st=$off:d=$x,apad=whole_dur=$tot[m];[2:a]aformat=channel_layouts=stereo,adelay=delays=$(python3 -c "print(int(($off+0.15)*1000))"):all=1[c];[m][c]amix=inputs=2:duration=first:normalize=0[s]" \
 -map "[v]" -map "[s]" -t "$tot" -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$out"
ffprobe -v error -show_entries stream=codec_type,width,height,duration -of csv=p=0 "$out"
