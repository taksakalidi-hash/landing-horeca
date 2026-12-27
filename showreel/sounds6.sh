#!/bin/bash
# Записи CC0 (Freesound, набор FSD50K): скачать в папку sounds/, затем SND=sounds python3 audio6.py
mkdir -p sounds
while read -r s id _; do curl -sfL -o sounds/$id.wav https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/$s/$id.wav || echo "нет $id"; done <<'L'
dev 374953 OldTrombone - A#1 (Trombone_Sustain_A#1_v5_1.wav) | Samulis
dev 374951 OldTrombone - A#1 (Trombone_Sustain_A#1_v4_2.wav) | Samulis
dev 374969 OldTrombone - A1 (Trombone_Sustain_A1_v5_1.wav) | Samulis
dev 374962 OldTrombone - A#2 (Trombone_Sustain_A#2_v5_1.wav) | Samulis
dev 374978 OldTrombone - A2 (Trombone_Sustain_A2_v5_1.wav) | Samulis
dev 328009 Epic Drum.wav | Terry93D
dev 430977 Big impact.wav | AudioPapkin
dev 401609 Air Explosion.wav | 1histori
dev 255111 CinematicBoom_Re-created_Rhapsodize.wav | rhapsodize
dev 413219 Energy impact 1 | ihitokage
dev 340632 Factory_Crane_Bang.wav | mickyman5000
dev 216872 Doorslam.wav | CastIronCarousel
dev 375530 Gong (gong_hit_ff.wav) | Samulis
dev 375497 Cymbals (crash_hit_fff_loose_2.wav) | Samulis
dev 149177 shot and reload | deathnsorrow
dev 214232 Cell door 4.aiff | kd_jack
dev 386207 Ratchet - Stahlwille - Tighten 1 short | ldezem
dev 340696 Laser_Machine_Diagonal_Shift_2.wav | mickyman5000
dev 375349 Snare (snare_ff2.wav) | Samulis
dev 171505 Bass Drum Sample 2.aif | YSJ_Sounds
dev 386204 Ratchet - Vlc - Tighten 1 short | ldezem
dev 375493 Cymbals (crash_hit_ff_loose.wav) | Samulis
dev 372778 Cello Section - spiccato - C2 (spic_C1_v2_RR1.wav) | Samulis
dev 372782 Cello Section - spiccato - E2 (spic_E1_v2_RR1.wav) | Samulis
dev 372775 Cello Section - spiccato - A3 (spic_A2_v2_RR1.wav) | Samulis
dev 372783 Cello Section - spiccato - E4 (spic_E3_v2_RR1.wav) | Samulis
dev 160869 typewriter / keyboard tapping | PacmanGamer
dev 396240 Welding_Electric Sparks.wav | weaveofkev
dev 244926 fire-whoosh.wav | hnhnh
dev 74892 lightning strike.wav | parnellij
dev 336314 06/10/2014 huge thunder from lightning strike | supercell10
dev 164581 Pan impact 9.wav | Adam_N
dev 209772 Metal Boom | Johnnyfarmer
dev 164578 Pan impact 7.wav | Adam_N
dev 316642 gong.aiff | benjaminharveydesign
dev 326782 Sword_Clash (12).wav | JohnBuhr
dev 326848 Sword_Clash (40).wav | JohnBuhr
dev 326841 Sword_Clash (2).wav | JohnBuhr
dev 375532 Gong (gong_hit_fff.wav) | Samulis
dev 340697 Laser_Machine_Diagonal_Shift.wav | mickyman5000
dev 340645 Laser_Machine_Lateral_Shift.wav | mickyman5000
dev 386248 Pneumatic drill - Desoutter - Trough | ldezem
dev 340577 Ratchet_Triple_Click_Slow.wav | mickyman5000
L
