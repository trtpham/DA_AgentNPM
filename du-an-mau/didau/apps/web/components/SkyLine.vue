<script setup lang="ts">
/** Đường chân trời đêm từ Bắc vào Nam: cột cờ Lũng Cú, Hạ Long, Khuê Văn Các, Ngọ Môn, Hội An, tháp Chăm, nhà rông, Sài Gòn, Đất Mũi. */
const LAMPS = ['#ff9a4d', '#ffd36e', '#ff7f7f', '#8fe0c8', '#ffb14a'];
</script>

<template>
  <svg class="chan-troi" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="1130" cy="42" r="20" fill="#fff6d5" /><circle cx="1130" cy="42" r="44" fill="#fff6d5" opacity=".1" />
    <path d="M0 200V128L70 96L130 126L200 66L270 124L350 92L420 132L520 82L600 124L690 98L790 136L880 100L980 130L1080 106L1190 138L1290 112L1390 134L1500 116L1600 134V200Z" fill="#232c4e" />
    <g fill="#0f1530">
      <path d="M0 200Q88 70 176 200Z" /><rect x="80" y="84" width="16" height="42" /><path d="M76 84H100V80H76Z" /><path d="M88 80V46" stroke="#0f1530" stroke-width="3" />
      <path d="M170 200H352Q346 186 334 186H322Q318 174 304 174H288Q284 162 268 162H252Q240 162 236 174H222Q208 174 204 186H190Q176 186 170 200Z" /><path d="M240 162L262 140L284 162Z" /><rect x="246" y="156" width="32" height="14" />
      <path d="M364 200V136Q368 96 388 96Q410 98 412 140V200ZM424 200V120Q430 78 454 78Q478 80 480 126V200ZM492 200V150Q496 126 510 126Q526 128 528 154V200Z" />
      <path d="M546 176H632L618 194H560Z" /><path d="M586 176V108Q622 122 616 166H586ZM582 176V122Q556 134 558 168H582ZM620 174V134Q640 144 634 172Z" />
      <path d="M668 200V152H674V200ZM716 200V152H722V200Z" /><rect x="662" y="146" width="66" height="8" /><rect x="674" y="118" width="42" height="28" /><path d="M660 120Q680 116 695 96Q710 116 730 120ZM670 102Q684 98 695 82Q706 98 720 102Z" />
      <path d="M770 200V148H930V200H902V178Q896 168 888 178V200H862V174Q850 158 838 174V200H812V178Q804 168 798 178V200Z" /><rect x="800" y="124" width="100" height="24" /><path d="M786 128Q810 122 822 108H878Q890 122 914 128ZM812 106Q830 102 838 88H862Q870 102 888 106Z" />
      <path d="M960 200V172Q1010 128 1060 172V200H1040Q1010 158 980 200Z" /><rect x="978" y="136" width="64" height="22" /><path d="M966 140Q990 134 1000 122H1020Q1030 134 1054 140Z" />
      <path d="M1088 200V154H1138V200ZM1094 154V130H1132V154ZM1100 130V110H1126V130ZM1106 110L1113 88L1120 110ZM1084 154H1142V150H1084ZM1090 130H1136V126H1090Z" />
      <path d="M1170 176L1206 84L1242 176ZM1178 176H1234V188H1178ZM1184 188H1190V200H1184ZM1222 188H1228V200H1222Z" /><path d="M1150 200L1160 164L1170 200ZM1246 200L1257 156L1268 200Z" />
      <path d="M1290 200V146H1312V200ZM1316 200V124H1336V200ZM1342 200V112H1348V84H1354V58H1360V34H1364V58H1370V84H1376V112H1382V200ZM1388 200V130H1410V200ZM1414 200V152H1442V200Z" />
      <path d="M1478 200Q1484 158 1474 128L1479 126Q1492 160 1487 200Z" /><path d="M1476 128Q1456 114 1444 130Q1462 126 1476 130Q1458 134 1454 150Q1466 138 1478 130Q1484 142 1498 150Q1494 134 1478 128Q1496 120 1508 130Q1496 112 1476 128Q1476 112 1462 106Q1466 118 1476 128Z" />
      <path d="M1524 194H1592L1578 200H1536ZM1556 192V112Q1590 140 1582 188ZM1552 192V130Q1528 146 1530 188Z" />
      <rect y="194" width="1600" height="8" />
    </g>
    <path d="M89 47H116L109 55L116 64H89Z" fill="#d9352b" />
    <g fill="#ffd978"><rect x="252" y="159" width="7" height="7" /><rect x="265" y="159" width="7" height="7" /><rect x="572" y="179" width="7" height="5" /><rect x="588" y="179" width="7" height="5" /><rect x="604" y="179" width="7" height="5" /><circle cx="695" cy="132" r="9" /><rect x="812" y="130" width="10" height="13" /><rect x="832" y="130" width="10" height="13" /><rect x="858" y="130" width="10" height="13" /><rect x="878" y="130" width="10" height="13" /><rect x="986" y="141" width="8" height="12" /><rect x="1002" y="141" width="16" height="12" /><rect x="1026" y="141" width="8" height="12" /><rect x="1108" y="170" width="10" height="20" /><rect x="1200" y="156" width="12" height="20" /><rect x="1535" y="180" width="5" height="4" /></g>
    <g fill="#ffd978"><template v-for="[x, top, rows] in [[1294, 152, 5], [1320, 130, 7], [1346, 118, 8], [1392, 136, 6], [1418, 158, 4], [1428, 158, 4]]" :key="x"><template v-for="row in rows" :key="row"><rect v-if="(row * 7 + x!) % 3" :x="x" :y="top! + (row - 1) * 8.500" width="5" height="4.500" /><rect v-if="(row * 5 + x!) % 4" :x="x! + 9" :y="top! + (row - 1) * 8.500" width="5" height="4.500" /></template></template></g>
    <path d="M934 128Q1010 152 1092 122" fill="none" stroke="#3a4470" stroke-width="1.500" />
    <g v-for="(color, index) in LAMPS" :key="color + index"><circle :cx="956 + index * 27" :cy="[135, 139, 140, 138, 133][index]! + 5" r="9" :fill="color" opacity=".25" /><ellipse :cx="956 + index * 27" :cy="[135, 139, 140, 138, 133][index]! + 5" rx="4.500" ry="5.500" :fill="color" /></g>
  </svg>
</template>

<style scoped>
.chan-troi { display: block; width: 100%; height: clamp(120px, 12.5vw, 200px); }
</style>
