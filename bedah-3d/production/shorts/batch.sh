P=/root/lemo-opuscar/.venv/bin/python
E=/home/user/long1/Elevator_Cable_Snaps_1080p.mp4
A=/home/user/long2/Plane_Loses_Both_Engines_1080p.mp4
S=/home/user/long3/Submarine_Too_Deep_1080p.mp4
$P mkshort.py $E 0.0 32.6 Elevator_Short1_WhatIf.mp4 "WHAT IF THE|CABLE SNAPS?" "HERE'S THE TRUTH"
$P mkshort.py $E 181.0 241.2 Elevator_Short2_Otis.mp4 "HE CUT HIS|OWN ROPE" "IN FRONT OF A CROWD"
$P mkshort.py $E 384.2 451.6 Elevator_Short3_Fall.mp4 "SHE FELL|75 FLOORS" "AND SURVIVED"
$P mkshort.py $A 0.0 41.6 Plane_Short1_Java.mp4 "ALL 4 ENGINES|STOPPED" "OVER INDONESIA"
$P mkshort.py $A 164.4 213.0 Plane_Short2_Hudson.mp4 "BIRDS KILLED|BOTH ENGINES" "155 PEOPLE ON BOARD"
$P mkshort.py $A 214.0 271.0 Plane_Short3_Gimli.mp4 "THIS JET RAN|OUT OF FUEL" "AT 41,000 FT"
$P mkshort.py $S 0.0 40.4 Sub_Short1_Titan.mp4 "THEN THE|MESSAGES STOPPED" "WHAT HAPPENED?"
$P mkshort.py $S 89.9 137.6 Sub_Short2_Implode.mp4 "WHY SUBMARINES|IMPLODE" "IN < 1 SECOND"
$P mkshort.py $S 250.4 298.3 Sub_Short3_Kursk.mp4 "23 SAILORS|STILL ALIVE" "ON THE SEA FLOOR"
for f in *_Short*.mp4; do ffmpeg -loglevel error -y -ss 4 -i $f -frames:v 1 -vf scale=360:-1 chk_${f%.mp4}.jpg; done
ffmpeg -loglevel error -y -i 'chk_%*.jpg' 2>/dev/null; echo BATCH DONE
