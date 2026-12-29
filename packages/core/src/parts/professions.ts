import { careerGear } from './careerGear.js';
import type { BodyShapeId } from '../types.js';
import { ANCHORS } from './anchor.js';
import type { Profession } from '../packs/professions.js';

// Fit gear around the eye line. Keep the original orb markup byte-identical.
// Narrow shoulders need less width and low faces need room below the chin.
const gearScale: Partial<Record<BodyShapeId, [number, number]>> = {
  tall: [0.76, 0.96], squat: [1.06, 0.88], pear: [0.72, 0.97],
  pebble: [1, 0.95], dumpling: [0.73, 0.85], taro: [0.64, 0.98], wisp: [0.58, 0.9],
};

export function renderProfession(job: Profession, body: BodyShapeId): string {
  if (!Object.hasOwn(professionArt, job)) return '';
  const scale = gearScale[body];
  const transform = scale
    ? ` transform="translate(50 ${ANCHORS[body].eyeY}) scale(${scale.join(' ')}) translate(-50 -52)"`
    : '';
  return `<g data-profession="${job}" stroke-linejoin="round" stroke-linecap="round"${transform}>${professionArt[job]}</g>`;
}

const hybridLaptop = `<rect x="13" y="71" width="49" height="22" rx="4" fill="#30254f"/>
  <path d="M31 77l-5 4 5 4m14-8 5 4-5 4m-5-9-4 10" fill="none" stroke="#9ef9dc" stroke-width="3"/>
  <path d="M9 90H66Q66 95 60 95H15Q9 95 9 90" fill="#766598"/>`;

// Approved overlays in the orb's 100 × 100 coordinate space.
export const professionArt: Record<Profession, string> = {
  ...careerGear,
  'developer-data': hybridLaptop + `<rect x="62" y="63" width="34" height="32" rx="5" fill="#fffefa" stroke="#30254f" stroke-width="2.5"/>
    <rect x="66" y="81" width="7" height="10" rx="1" fill="#326de4"/>
    <rect x="75.5" y="75" width="7" height="16" rx="1" fill="#00ae94"/>
    <rect x="85" y="67" width="7" height="24" rx="1" fill="#ff576a"/>`,
  'developer-designer': hybridLaptop + `<g transform="translate(3 2) rotate(12 73 82)">
    <rect x="56" y="70" width="34" height="23" rx="4" fill="#fffefa" stroke="#30254f" stroke-width="2.5"/>
    <path d="M60 74h9v13h-9z" fill="#ff447c"/><path d="M69 74h8v13h-8z" fill="#ffcc36"/>
    <path d="M77 74h9v13h-9z" fill="#00ceba"/></g>
    <path d="M68 82L72 70L86 46Q91 40 96 48L81 76Z" fill="#fffefa" stroke="#30254f" stroke-width="2.5"/>
    <path d="M69 81L72 70L81 76Z" fill="#30254f"/><path d="M84 51L91 56" stroke="#834aff" stroke-width="4"/>`,
  'developer': `<path d="M19 48C16 5 84 5 81 48" fill="none" stroke="#332359" stroke-width="5"/>
    <rect x="12" y="42" width="10" height="21" rx="5" fill="#332359"/>
    <rect x="78" y="42" width="10" height="21" rx="5" fill="#332359"/>
    <rect x="25" y="69" width="50" height="22" rx="4" fill="#30254f"/>
    <rect x="21" y="88" width="58" height="4" rx="2" fill="#766598"/>
    <path d="M45 76l-4 3 4 3m10-6 4 3-4 3m-3-7-4 8" stroke="#9ef9dc" stroke-width="2" fill="none"/>`,
  'chef': `<path d="M27 37L25 28C7 22 21 2 36 12C41 0 59 0 64 12C82 2 91 24 75 28L73 37Z" fill="white" stroke="#9b5433" stroke-width="1.4"/>
    <path d="M26 31H74M37 22L39 30M63 22L61 30M50 21V30" fill="none" stroke="#ded6cc" stroke-width="2"/>
    <path d="M24 72Q50 82 76 72Q50 91 24 72M50 79Q44 92 36 88L46 78L64 88Q54 91 50 79" fill="#c83432"/>
    <circle cx="50" cy="79" r="4" fill="#f4493b"/>`,
  'construction-worker': `<path d="M20 36C21 0 79 0 80 36Z" fill="#ffc32a" stroke="#b96908" stroke-width="1.3"/>
    <path d="M35 17L38 29M65 17L62 29" stroke="#ffec94" stroke-width="3"/>
    <rect x="44" y="7" width="12" height="26" rx="4" fill="#ffda4b"/>
    <rect x="14" y="32" width="72" height="8" rx="4" fill="#ffcb27" stroke="#bf740b" stroke-width="1.2"/>
    <path d="M20 69L29 66L44 86Q28 84 20 69M80 69L71 66L56 86Q72 84 80 69" fill="#ff7920"/>
    <path d="M26 69L36 82M74 69L64 82" stroke="#fff598" stroke-width="3"/>`,
  'doctor': `<path d="M20 37Q50 24 80 37L82 44Q50 33 18 44Z" fill="white"/>
    <circle cx="50" cy="30" r="12" fill="#14635c"/>
    <circle cx="50" cy="30" r="9.5" fill="#dcf7ff"/>
    <path d="M45 26L49 23" stroke="white" stroke-width="3"/>
    <circle cx="50" cy="30" r="3" fill="#14635c"/>
    <path d="M23 65Q29 79 48 86L36 69ZM77 65Q71 79 52 86L64 69Z" fill="white"/>
    <path d="M25 59V69C25 82 42 82 42 69M34 79C34 94 64 94 67 76" fill="none" stroke="#16475b" stroke-width="2.7"/>
    <circle cx="67" cy="75" r="5.5" fill="#daf6ff" stroke="#16475b" stroke-width="2.5"/>`,
  'customer-support': `<path d="M16 54C10 1 90 1 84 54" fill="none" stroke="#392442" stroke-width="5"/>
    <rect x="8" y="42" width="15" height="23" rx="7" fill="#392442"/>
    <rect x="77" y="42" width="15" height="23" rx="7" fill="#392442"/>
    <path d="M85 59Q86 73 61 71" fill="none" stroke="#392442" stroke-width="3"/>
    <rect x="54" y="67" width="13" height="7" rx="3.5" fill="#392442"/>
    <path d="M13 49V56M87 49V56" stroke="#ffbace" stroke-width="3"/>`,
  'photographer': `<path d="M21 64L41 81M79 64L59 81" stroke="#45252d" stroke-width="3"/>
    <rect x="42" y="67" width="16" height="8" rx="3" fill="#302437"/>
    <rect x="29" y="71" width="42" height="22" rx="4" fill="#302437"/>
    <rect x="32" y="74" width="6" height="3" rx="1" fill="#fff2c4"/>
    <circle cx="51" cy="82" r="9" fill="#433663" stroke="#eee3ff" stroke-width="2"/>
    <circle cx="51" cy="82" r="5" fill="#181833"/>
    <circle cx="48" cy="79" r="2.4" fill="#8eeaff"/>`,
  'data-analyst': `<rect x="26" y="69" width="48" height="24" rx="4" fill="#302744"/>
    <rect x="32" y="81" width="7" height="8" rx="1" fill="#60e7cd"/>
    <rect x="44" y="77" width="7" height="12" rx="1" fill="#ffcd42"/>
    <rect x="56" y="73" width="7" height="16" rx="1" fill="#fa8ba1"/>
    <path d="M33 76L44 73L49 74L57 69" fill="none" stroke="#fffefa" stroke-width="1.8"/>`,
  'it-technician': `<path d="M21 35C24 4 74 2 79 35Z" fill="#302744" stroke="none" stroke-width="1.5"/>
    <rect x="17" y="31" width="66" height="8" rx="4" fill="#3555af"/>
    <path d="M34 24Q37 19 45 18" fill="none" stroke="#fffefa" stroke-width="2"/>
    <rect x="41" y="19" width="18" height="9" rx="2" fill="#fffefa"/>
    <path d="M45 23H55" fill="none" stroke="#3555af" stroke-width="2"/>
    <g transform="rotate(31 76 66)">
    <rect x="71" y="48" width="10" height="32" rx="3" fill="#302744"/>
    <rect x="66" y="69" width="20" height="18" rx="4" fill="#302744"/>
    <rect x="69" y="73" width="14" height="10" rx="2" fill="#60e7cd"/>
    <rect x="72" y="84" width="8" height="8" rx="1" fill="#c3d4e7"/>
    <path d="M69 49V37H83V49Z" fill="#fffefa" stroke="#302744" stroke-width="2"/>
    <rect x="72" y="33" width="8" height="6" rx="1" fill="#302744"/>
    <path d="M73 40v4m3-4v4m3-4v4" fill="none" stroke="#d49921" stroke-width="1.6"/>
    </g>`,
  'product-manager': `<g transform="translate(3 4)">
    <g transform="rotate(-10 66 75)">
    <rect x="46" y="62" width="43" height="30" rx="4" fill="#302744"/>
    <rect x="49" y="65" width="37" height="24" rx="2" fill="#fffefa"/>
    <rect x="52" y="68" width="9" height="8" rx="1" fill="#ffcd42"/>
    <rect x="52" y="78" width="9" height="7" rx="1" fill="#fa95b0"/>
    <rect x="64" y="68" width="9" height="13" rx="1" fill="#9ab3ff"/>
    <rect x="76" y="68" width="7" height="8" rx="1" fill="#60e7cd"/>
    <path d="M77 82l2 2 4-5" fill="none" stroke="#088b6b" stroke-width="2"/>
    </g>
    </g>
    <g transform="rotate(-30 22 69)">
    <rect x="19" y="51" width="7" height="32" rx="1" fill="#ffcd42"/>
    <rect x="19" y="50" width="7" height="6" rx="1" fill="#f04952"/>
    <path d="M19 83H26L22.5 90Z" fill="#e9ad73" stroke="none" stroke-width="1.5"/>
    </g>`,
  'cybersecurity-analyst': `<g transform="translate(3 3)">
    <path d="M74 58Q82 63 94 64Q95 85 74 94Q53 85 54 64Q66 63 74 58" fill="#302744" stroke="#fffefa" stroke-width="1.8"/>
    <path d="M68 74V70A6 6 0 0 1 80 70V74" fill="none" stroke="#60e7cd" stroke-width="3"/>
    <rect x="65" y="72" width="18" height="12" rx="3" fill="#60e7cd"/>
    <circle cx="74" cy="77" r="2" fill="#302744"/>
    <path d="M74 78V80" fill="none" stroke="#302744" stroke-width="2"/>
    </g>`,
  'nurse': `<path d="M29 38L21 15Q50 2 79 15L71 38Q50 32 29 38" fill="#fffefa" stroke="#bc6684" stroke-width="1.5"/>
    <rect x="46" y="14" width="8" height="18" rx="1" fill="#009b91"/>
    <rect x="41" y="19" width="18" height="8" rx="1" fill="#009b91"/>
    <path d="M33 70L50 83L67 70" fill="none" stroke="#fffefa" stroke-width="4"/>
    <rect x="66" y="66" width="12" height="13" rx="2" fill="#fffefa"/>
    <rect x="69" y="64" width="6" height="5" rx="1" fill="#302744"/>
    <circle cx="72" cy="73" r="2.6" fill="#009b91"/>`,
  'dentist': `<path d="M20 69L33 67L50 86Q29 85 20 69M80 69L67 67L50 86Q71 85 80 69" fill="#fffefa" stroke="none" stroke-width="1.5"/>
    <g transform="rotate(22 76 57)">
    <rect x="74" y="28" width="4" height="54" rx="2" fill="#302744"/>
    <rect x="72" y="58" width="8" height="25" rx="3" fill="#c3d4e7"/>
    <circle cx="76" cy="26" r="11" fill="#302744"/>
    <circle cx="76" cy="26" r="8" fill="#bdedff"/>
    <path d="M72 27l5-5" fill="none" stroke="#fffefa" stroke-width="2.5"/>
    </g>
    <path d="M21 65C10 59 4 70 10 78C12 91 18 94 19 82Q21 76 23 82C25 94 31 90 32 78C40 64 28 61 21 65" fill="#fffefa" stroke="#386993" stroke-width="1.7"/>`,
  'pharmacist': `<path d="M20 69L33 67L50 86Q29 85 20 69M80 69L67 67L50 86Q71 85 80 69" fill="#fffefa" stroke="none" stroke-width="1.5"/>
    <g transform="rotate(23 76 71)">
    <rect x="64" y="56" width="24" height="33" rx="5" fill="#a44a21"/>
    <rect x="62" y="51" width="28" height="9" rx="2" fill="#fffefa"/>
    <rect x="64" y="65" width="24" height="17" rx="1" fill="#ffefd1"/>
    <path d="M71 79V68H76Q83 72 76 74H71M75 74L81 81M81 75L76 81" fill="none" stroke="#302744" stroke-width="1.8"/>
    </g>
    <g transform="rotate(-39 22 74)">
    <rect x="15" y="60" width="14" height="29" rx="7" fill="#fffefa"/>
    <path d="M15 74V67A7 7 0 0 1 29 67V74Z" fill="#f04952" stroke="none" stroke-width="1.5"/>
    </g>`,
  'surgeon': `<path d="M16 39Q10 12 34 12Q47 5 65 12Q88 12 84 39Z" fill="#136b85" stroke="none" stroke-width="1.5"/>
    <rect x="15" y="33" width="70" height="7" rx="3" fill="#084d67"/>
    <path d="M30 23L38 20M47 18H54" fill="none" stroke="#59d3cb" stroke-width="3"/>
    <path d="M17 51L29 66M83 51L71 66" fill="none" stroke="#fffefa" stroke-width="2"/>
    <path d="M26 63Q50 54 74 63L72 78Q50 94 28 78Z" fill="#ebffff" stroke="#197c92" stroke-width="1.5"/>
    <path d="M35 67Q50 71 65 67M36 73Q50 77 64 73" fill="none" stroke="#83d6da" stroke-width="2"/>`,
  'electrician': `<path d="M21 35C24 4 74 2 79 35Z" fill="#ffcd42" stroke="none" stroke-width="1.5"/>
    <rect x="17" y="31" width="66" height="8" rx="4" fill="#f39b19"/>
    <path d="M34 24Q37 19 45 18" fill="none" stroke="#fffefa" stroke-width="2"/>
    <path d="M50 13L41 25H49L46 34L59 21H51L56 13Z" fill="#302744" stroke="none" stroke-width="1.5"/>
    <path d="M31 79Q71 107 77 69" fill="none" stroke="#302744" stroke-width="4"/>
    <g transform="rotate(24 78 62)">
    <path d="M72 54V42M84 54V42" fill="none" stroke="#302744" stroke-width="4"/>
    <rect x="67" y="51" width="22" height="20" rx="7" fill="#ffcd42"/>
    <rect x="65" y="51" width="26" height="5" rx="2" fill="#f39b19"/>
    <rect x="75" y="69" width="6" height="6" rx="1" fill="#302744"/>
    </g>`,
  'mechanic': `<path d="M21 35C24 4 74 2 79 35Z" fill="#304061" stroke="none" stroke-width="1.5"/>
    <rect x="17" y="31" width="66" height="8" rx="4" fill="#192842"/>
    <path d="M34 24Q37 19 45 18" fill="none" stroke="#fffefa" stroke-width="2"/>
    <g transform="rotate(27 74 69)">
    <rect x="70" y="47" width="9" height="44" rx="4" fill="#302744"/>
    <rect x="72" y="49" width="5" height="39" rx="2" fill="#c3d4e7"/>
    <path d="M69 57Q58 46 69 37V48H80V37Q91 46 80 57Z" fill="#c3d4e7" stroke="#302744" stroke-width="2"/>
    <circle cx="74.5" cy="87" r="6" fill="#302744"/>
    <circle cx="74.5" cy="87" r="3" fill="#c3d4e7"/>
    </g>
    <path d="M24 64l7 3m-8-8 7 3" fill="none" stroke="#802b35" stroke-width="3"/>`,
  'plumber': `<path d="M21 35C24 4 74 2 79 35Z" fill="#f04952" stroke="none" stroke-width="1.5"/>
    <rect x="17" y="31" width="66" height="8" rx="4" fill="#b52b3c"/>
    <path d="M34 24Q37 19 45 18" fill="none" stroke="#fffefa" stroke-width="2"/>
    <g transform="rotate(-20 23 57)">
    <rect x="20" y="25" width="6" height="56" rx="3" fill="#84432a"/>
    <rect x="21" y="26" width="2" height="46" rx="1" fill="#ffbf7e"/>
    <path d="M7 82Q8 66 19 66V61H27V66Q38 66 39 82Z" fill="#f04952" stroke="#302744" stroke-width="1.6"/>
    <rect x="4" y="81" width="38" height="6" rx="3" fill="#902438"/>
    </g>
    <path d="M66 76Q57 83 62 89Q70 96 74 87Q75 83 66 76" fill="#3555af" stroke="none" stroke-width="1.5"/>`,
  'carpenter': `<g transform="rotate(-14 23 44)">
    <rect x="20" y="16" width="6" height="34" rx="1" fill="#ffcd42"/>
    <rect x="20" y="14" width="6" height="6" rx="1" fill="#f04952"/>
    <path d="M20 50H26L23 57Z" fill="#302744" stroke="none" stroke-width="1.5"/>
    </g>
    <g transform="rotate(17 72 60)">
    <rect x="71" y="35" width="8" height="56" rx="3" fill="#803e28"/>
    <rect x="73" y="37" width="2" height="51" rx="1" fill="#e19757"/>
    <path d="M55 26H64V29H70V25H83Q87 26 89 37L82 33V40H69V36H64V39H55Z" fill="#302744" stroke="none" stroke-width="1.5"/>
    <rect x="55" y="26" width="4" height="13" rx="1" fill="#c3d4e7"/>
    </g>
    <path d="M24 74H65L61 85H39Z" fill="#914829" stroke="none" stroke-width="1.5"/>
    <path d="M37 76V82M51 76V84" fill="none" stroke="#ffba65" stroke-width="2"/>`,
  'designer': `<g transform="rotate(29 77 60)">
    <rect x="72" y="42" width="10" height="48" rx="4" fill="#302744"/>
    <path d="M72 49L67 37L77 19L87 37L82 49Z" fill="#ffcd42" stroke="#302744" stroke-width="1.8"/>
    <path d="M77 21V36" fill="none" stroke="#302744" stroke-width="2"/>
    <circle cx="77" cy="37" r="3" fill="#302744"/>
    <rect x="70" y="47" width="14" height="5" rx="1" fill="#fffefa"/>
    </g>
    <g transform="rotate(-18 25 74)">
    <rect x="12" y="62" width="15" height="27" rx="3" fill="#3555af"/>
    <rect x="19" y="62" width="15" height="27" rx="3" fill="#60e7cd"/>
    <rect x="26" y="62" width="15" height="27" rx="3" fill="#ffcd42"/>
    <circle cx="33" cy="82" r="2" fill="#302744"/>
    </g>`,
  'artist': `<g transform="rotate(-12 49 25)">
    <rect x="49" y="4" width="5" height="12" rx="2" fill="#302744"/>
    <path d="M19 30C4 14 47 4 70 13Q87 20 71 32Z" fill="#302744" stroke="none" stroke-width="1.5"/>
    <rect x="21" y="28" width="51" height="6" rx="3" fill="#523458"/>
    </g>
    <g transform="rotate(23 78 54)">
    <rect x="75" y="32" width="6" height="54" rx="3" fill="#9c4823"/>
    <rect x="74" y="36" width="8" height="12" rx="1" fill="#c3d4e7"/>
    <path d="M74 36Q64 31 80 13Q79 22 85 27Q87 35 74 36" fill="#f04952" stroke="none" stroke-width="1.5"/>
    </g>
    <path d="M23 60C-1 65 6 91 31 91Q51 90 42 81Q31 76 43 71Q50 60 23 60" fill="#ffdc99" stroke="#915832" stroke-width="1.5"/>
    <circle cx="18" cy="71" r="4" fill="#f04952"/>
    <circle cx="26" cy="66" r="3.5" fill="#3555af"/>
    <circle cx="18" cy="81" r="4" fill="#1cb5a1"/>
    <circle cx="29" cy="84" r="4" fill="#f99414"/>`,
  'filmmaker': `<g transform="translate(22 17) scale(.82)">
    <g transform="rotate(2 66 75)">
    <rect x="42" y="65" width="48" height="26" rx="3" fill="#302744"/>
    <g transform="rotate(-13 43 65)">
    <rect x="42" y="58" width="48" height="8" rx="1" fill="#302744"/>
    <path d="M47 59h7l5 6h-7ZM62 59h7l5 6h-7ZM77 59h7l5 6h-7Z" fill="#fffefa" stroke="none" stroke-width="1.5"/>
    </g>
    <path d="M47 72h7l5-6h-7ZM62 72h7l5-6h-7ZM77 72h7l5-6h-7Z" fill="#fffefa" stroke="none" stroke-width="1.5"/>
    <path d="M49 78H83M49 84H69" fill="none" stroke="#fffefa" stroke-width="2"/>
    </g>
    </g>`,
  'musician': `<path d="M16 52C15 0 85 0 84 52" fill="none" stroke="#302744" stroke-width="5"/>
    <rect x="10" y="43" width="13" height="22" rx="6" fill="#302744"/>
    <rect x="77" y="43" width="13" height="22" rx="6" fill="#302744"/>
    <g transform="rotate(31 73 76)">
    <rect x="68" y="67" width="10" height="26" rx="4" fill="#302744"/>
    <circle cx="73" cy="64" r="10" fill="#302744"/>
    <circle cx="73" cy="64" r="8" fill="#c3d4e7"/>
    <path d="M66 64H80" fill="none" stroke="#302744" stroke-width="2"/>
    </g>
    <path d="M78 14L94 10V27H90V16L82 18V31H78Z" fill="#302744" stroke="none" stroke-width="1.5"/>
    <circle cx="77" cy="31" r="4.5" fill="#302744"/>
    <circle cx="89" cy="27" r="4.5" fill="#302744"/>`,
};
