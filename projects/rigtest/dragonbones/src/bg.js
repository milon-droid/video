// Интерьер (за персонажем): белая стена, пол, стул, стол, диван. Числа — из timeline.js.
import { FL, TY, SEAT, SOFA, ARM } from './timeline.js';
const OL = 'stroke="#1c1a24" stroke-width="3" stroke-linejoin="round"';
export const bgSvg = () => `
  <rect x="-400" y="${FL}" width="1880" height="${1920 - FL}" fill="#F1EEEA"/><line x1="-400" y1="${FL}" x2="1480" y2="${FL}" stroke="#d9d4cc" stroke-width="3"/>
  <rect x="-400" y="${FL - 18}" width="1880" height="18" fill="#F6F4F1"/>
  <!-- диван -->
  <ellipse cx="325" cy="${FL + 6}" rx="300" ry="12" fill="#000" opacity=".08"/>
  <rect x="78" y="${FL - 330}" width="494" height="140" rx="26" fill="#8C6E5A" ${OL}/>
  <rect x="96" y="${FL - 318}" width="225" height="120" rx="20" fill="#9B7C67" ${OL}/><rect x="329" y="${FL - 318}" width="225" height="120" rx="20" fill="#9B7C67" ${OL}/>
  <rect x="70" y="${SOFA}" width="510" height="64" rx="12" fill="#7C604E" ${OL}/>
  <rect x="96" y="${SOFA - 22}" width="458" height="32" rx="12" fill="#A58670" ${OL}/>
  <rect x="44" y="${ARM}" width="72" height="${FL - 20 - ARM}" rx="24" fill="#8C6E5A" ${OL}/><rect x="534" y="${ARM}" width="72" height="${FL - 20 - ARM}" rx="24" fill="#8C6E5A" ${OL}/>
  <rect x="64" y="${FL - 22}" width="14" height="22" fill="#3a2c24"/><rect x="572" y="${FL - 22}" width="14" height="22" fill="#3a2c24"/>
  <!-- стул -->
  <ellipse cx="720" cy="${FL + 5}" rx="80" ry="8" fill="#000" opacity=".08"/>
  <rect x="660" y="${SEAT - 160}" width="16" height="${FL - SEAT + 160}" rx="5" fill="#B7834F" ${OL}/>
  <rect x="660" y="${SEAT - 160}" width="22" height="60" rx="6" fill="#C9955E" ${OL}/>
  <rect x="764" y="${SEAT}" width="14" height="${FL - SEAT}" rx="4" fill="#A9773F" ${OL}/>
  <rect x="656" y="${SEAT}" width="126" height="18" rx="5" fill="#C9955E" ${OL}/>
  <!-- стол -->
  <ellipse cx="958" cy="${FL + 5}" rx="120" ry="8" fill="#000" opacity=".08"/>
  <rect x="862" y="${TY}" width="16" height="${FL - TY}" fill="#9FA5AE" ${OL}/><rect x="1036" y="${TY}" width="16" height="${FL - TY}" fill="#9FA5AE" ${OL}/>
  <rect x="850" y="${TY + 18}" width="214" height="22" fill="#C8CDD4" ${OL}/>
  <rect x="842" y="${TY}" width="230" height="20" rx="4" fill="#E2E6EB" ${OL}/>
  <!-- кружка на столе -->
  <rect x="1010" y="${TY - 34}" width="26" height="34" rx="4" fill="#E86A4A" ${OL}/><path d="M1036,${TY - 26} q12,2 10,12 q-2,8 -10,6" fill="none" stroke="#1c1a24" stroke-width="3"/>
`;
