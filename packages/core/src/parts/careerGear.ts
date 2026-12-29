import type { Profession } from '../packs/professions.js';

const ink = '#302744';
const gold = '#ffcc36';
const navy = '#202655';
const white = '#fffefa';
const red = '#ef334f';
const blue = '#326de4';
const mint = '#50e5c4';

function path(d: string, fill: string, stroke = 'none', width = 2) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}
function line(d: string, color = ink, width = 2) {
  return path(d, 'none', color, width);
}
function dot(x: number, y: number, r: number, fill: string) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
}
function box(x: number, y: number, w: number, h: number, r: number, fill: string) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
}
function tilt(degrees: number, x: number, y: number, art: string) {
  return `<g transform="rotate(${degrees} ${x} ${y})">${art}</g>`;
}

const collar = path('M21 69Q50 81 79 69Q70 87 50 87Q30 87 21 69', white);
const robe = path('M18 67L30 71Q50 78 70 71L82 67Q75 87 50 87Q25 87 18 67', ink)
  + line('M20 69L30 71Q50 79 70 71L80 69', white, 1.6)
  + path('M46 74L49 75L48 83L42 82ZM51 75L54 74L58 82L52 83Z', white);
const wings = path('M36 19H64L61 22H56L54 24H46L44 22H39Z', gold)
  + dot(50, 21, 4, navy) + dot(50, 21, 3, gold);
const badge = path('M45 15L50 13L55 15Q55 23 50 25Q45 23 45 15', gold);
const visor = path('M23 31Q50 25 77 31Q73 41 50 39Q27 41 23 31', navy);
const lapels = path('M20 66L36 70L50 86Q28 84 20 66M80 66L64 70L50 86Q72 84 80 66', white);
const openBook = path('M22 69Q35 65 50 73Q65 65 78 69L74 89Q61 86 50 92Q39 86 26 89Z', white, ink);
const suit = path('M20 67L35 72L50 86L65 72L80 67Q70 87 50 87Q30 87 20 67', navy);
const caps = path('M22 33Q50 25 78 33', 'none', gold, 2.4);

const mortarboard = path('M29 19H71V35Q50 28 29 35Z', navy, ink)
  + path('M14 17L50 6L86 17L50 29Z', '#454b98', ink)
  + line('M50 17L77 24V37', gold, 2.5) + dot(50, 17, 3, gold)
  + path('M77 34Q80 34 81 44H73Q74 34 77 34', gold) + dot(77, 35, 2.5, '#ff9826');
const straps = 'M19 60Q29 61 32 81M81 60Q71 61 68 81';
const notebook = tilt(11, 68, 82,
  box(54, 68, 28, 29, 4, ink) + box(56, 70, 24, 25, 2, mint)
  + box(63, 74, 13, 7, 1, white) + line('M66 77.5H73', blue)
  + line('M53 74H58M53 81H58M53 88H58', ink, 2.5));

export const careerGear = {
  'data-engineer': line('M32 79H66V66H80M66 79V89H80', navy, 8)
    + line('M32 79H66V66H80M66 79V89H80', mint, 3)
    + dot(81, 66, 8, navy) + dot(81, 66, 5, gold)
    + dot(81, 89, 8, navy) + dot(81, 89, 5, '#ff7990')
    + path('M10 65H42V88C42 97 10 97 10 88Z', blue, navy, 2.5)
    + line('M11 73C11 81 41 81 41 73M11 81C11 89 41 89 41 81', white, 2.5)
    + path('M10 65C10 56 42 56 42 65S10 74 10 65Z', mint, navy, 2.5),
  'qa-engineer': tilt(-10, 24, 77, box(9, 59, 31, 37, 4, ink) + box(12, 62, 25, 31, 2, white)
    + box(16, 56, 17, 9, 3, ink) + box(18, 58, 13, 5, 2, gold)
    + line('M16 72L19 75L24 69M16 83L19 86L24 80', '#008459', 3)
    + line('M28 73H33M28 84H33', navy, 2.5))
    + line('M79 80L90 92', ink, 10) + line('M79 80L90 92', gold, 5)
    + dot(72, 72, 16, ink) + dot(72, 72, 12, '#91e8ff')
    + line('M65 71Q66 66 72 65', white, 3),
  'cloud-devops': path('M31 35C14 35 15 14 32 15C36 0 62 0 66 17C82 12 89 35 71 35Z', white, navy, 2.5)
    + path('M25 28Q51 34 76 27Q76 33 69 33H31Q26 33 25 28', '#91e8ff')
    + box(16, 69, 68, 26, 13, navy)
    + line('M50 82C65 65 78 74 76 83Q75 91 64 89', mint, 4)
    + path('M59 88L68 83L66 94Z', mint)
    + line('M50 82C35 99 22 90 24 81Q25 73 36 75', gold, 4)
    + path('M41 76L32 81L34 70Z', gold)
    + line('M44 76L56 88', white, 4),
  student: mortarboard + line(straps, ink, 10) + line(straps, red, 6)
    + tilt(-24, 28, 76, box(24, 66, 8, 24, 2, gold)
      + path('M24 67L28 57L32 67Z', '#ffd5a2') + path('M26 62L28 57L30 62Z', ink)
      + box(24, 85, 8, 6, 1, '#ff7797') + box(24, 82, 8, 3, 0, white))
    + notebook,
  teacher: openBook
    + path('M22 72L50 78L78 72L74 89L50 94L26 89Z', red, ink)
    + line('M50 79V92', '#b51a42') + box(57, 79, 11, 4, 1, gold)
    + tilt(20, 78, 69, box(74, 48, 8, 34, 2, gold) + box(74, 48, 8, 6, 1, red)
      + box(74, 54, 8, 3, 0, white) + path('M74 82H82L78 91Z', '#ffd5a2') + path('M76 87H80L78 91Z', ink)),
  lawyer: robe + tilt(12, 74, 75,
    line('M67 63V58H81V63', ink, 4) + box(56, 62, 36, 27, 4, ink)
    + box(58, 64, 32, 23, 2, '#c88043') + path('M58 65H90V73L74 77L58 73Z', '#ffbb67')
    + path('M71 77L69 85L74 82L79 85L77 77', red) + dot(74, 76, 5, ink) + dot(74, 76, 3.5, gold)),
  accountant: tilt(-9, 24, 76, box(10, 62, 28, 29, 4, ink) + box(12, 64, 24, 25, 2, white)
    + line('M18 69H31V84H18ZM18 74H31M18 79H31M24 69V84', '#69abea', 1.5) + line('M9 69H14M9 76H14M9 83H14'))
    + tilt(12, 75, 73, box(61, 55, 29, 36, 4, ink) + box(65, 59, 21, 7, 1, mint)
      + line('M68 71H69M77 71H78M68 78H69M77 78H78M68 85H77', white, 4)
      + line('M85 71V72', gold, 4) + line('M85 79V85', red, 4)),
  judge: robe + tilt(32, 73, 71, box(70, 59, 7, 35, 3, ink) + box(72, 60, 3, 32, 1, '#ac653d')
    + box(58, 52, 30, 18, 3, ink) + box(60, 54, 26, 14, 1, '#a7592f') + box(68, 54, 10, 14, 0, gold)
    + line('M60 52V70M86 52V70', ink, 4)),
  'real-estate-agent': collar + box(13, 71, 28, 20, 2, ink) + box(15, 71, 24, 18, 1, white)
    + path('M9 73L27 58L45 73L41 77L27 66L13 77Z', red, ink)
    + box(19, 76, 6, 6, 1, '#56bdf9') + box(29, 76, 7, 13, 1, blue)
    + tilt(33, 74, 74, path('M71 68H77V80H82V85H77V90H71Z', gold, ink)
      + dot(74, 62, 11, ink) + dot(74, 62, 9, gold) + dot(74, 60, 3.5, ink)),
  banker: collar + suit + path('M44 74H56L52 78L54 87H46L48 78Z', red)
    + tilt(-28, 76, 76, box(60, 66, 32, 21, 2, ink) + box(62, 68, 28, 17, 1, '#149669')
      + box(62, 68, 28, 12, 1, '#73e3ae') + dot(76, 74, 5, '#128153') + box(73, 68, 6, 17, 0, gold)),
  pilot: collar + path('M45 74H55L52 78L54 88L50 91L46 88L48 78Z', navy)
    + path('M23 34L18 26Q18 18 50 8Q82 18 82 26L77 34Z', navy) + visor + caps + wings
    + line('M23 71L31 78M69 78L77 71', navy, 9)
    + line('M21 73L25 69M25 76L29 72M29 79L33 75M67 75L71 79M71 72L75 76M75 69L79 73', gold),
  'flight-attendant': collar + tilt(19, 64, 21, box(45, 11, 35, 20, 5, navy)
    + line('M47 14L56 21H78', white) + path('M58 23H74L70 26H62Z', gold) + dot(66, 25, 2.5, gold))
    + path('M22 71Q52 84 70 70Q64 80 55 84Q31 85 22 71M64 76Q78 60 89 69Q83 79 64 76M65 76Q83 77 84 91Q71 90 65 76', '#c91c40')
    + dot(66, 76, 5, red),
  'police-officer': path('M23 33L17 24Q17 18 31 17Q50 2 69 17Q83 18 83 24L77 33Z', blue)
    + visor + badge + dot(24, 32, 2.4, gold) + dot(76, 32, 2.4, gold) + suit
    + path('M31 73L36 71L41 73Q40 81 36 81Q32 81 31 73', gold)
    + tilt(15, 78, 68, line('M83 56V44', ink, 3) + box(69, 55, 19, 28, 3, ink) + line('M74 61H83M74 66H83M74 71H83', white)),
  firefighter: path('M20 35Q23 9 50 9Q77 9 80 35Z', '#c81f3b') + badge
    + line('M36 14L32 31M64 14L68 31', red, 3)
    + path('M13 40Q13 28 33 31Q50 34 67 31Q87 28 87 40Q50 35 13 40Z', red, '#bc1837')
    + path('M20 68Q50 81 80 68Q70 87 50 87Q30 87 20 68', navy)
    + line('M27 76Q50 85 73 76', gold, 3)
    + line('M52 81C46 101 76 94 79 70', ink, 8) + line('M52 81C46 101 76 94 79 70', '#ffe7bf', 4)
    + path('M72 72L80 55L88 59L83 76Z', gold, ink) + line('M87 51L91 47M90 55L96 54', '#5ab7fc', 3),
  soldier: path('M17 36Q19 7 50 7Q81 7 83 36Z', '#739448')
    + path('M25 18Q32 10 45 8Q43 23 25 18M59 8Q77 12 79 27Q60 26 59 8M36 31Q38 19 49 23T60 32', '#365838')
    + path('M46 8Q62 6 59 15Q47 21 46 8M23 24Q31 21 34 32H20Z', '#becc70')
    + line('M17 37Q50 27 83 37', '#304d29', 6)
    + path('M20 68Q50 81 80 68Q70 87 50 87Q30 87 20 68', '#496b3e')
    + line('M29 70L50 79L71 70', '#dde0d2', 1.6)
    + tilt(18, 48, 84, box(43, 78, 7, 12, 2, white)) + tilt(-14, 54, 84, box(51, 78, 7, 11, 2, '#c3cde1')),
  astronaut: line('M14 52C11 0 89 0 86 52Q86 86 50 87Q14 86 14 52', '#b5bde5', 10)
    + line('M14 52C11 0 89 0 86 52Q86 86 50 87Q14 86 14 52', white, 7)
    + path('M17 51C17 14 83 14 83 51C83 87 17 87 17 51Z', 'none', navy, 2.5)
    + box(7, 43, 12, 20, 6, navy) + box(81, 43, 12, 20, 6, navy)
    + box(9, 45, 8, 16, 4, white) + box(83, 45, 8, 16, 4, white)
    + box(35, 76, 30, 16, 4, '#a5b0e0') + box(37, 78, 26, 12, 3, white)
    + line('M42 82V86', blue, 4) + line('M50 82V86', gold, 4) + line('M58 82V86', red, 4),
  scientist: lapels + line('M17 50H25M75 50H83', '#daeafa', 4)
    + path('M24 43H76V55Q76 60 71 60H58L50 55L42 60H29Q24 60 24 55Z', 'none', '#edecff', 2.5)
    + path('M72 55H84L82 59V65L93 85Q95 90 89 90H65Q59 90 62 85L74 65V59Z', white, ink)
    + path('M71 74Q77 70 84 74L90 87H65Z', '#20cebf') + dot(75, 81, 2, white) + dot(80, 76, 1.5, white),
  architect: lapels + path('M11 57L43 89H11ZM18 74V82H26Z', '#4eb4ff', '#234a99')
    + path('M57 88L65 62L90 57Q96 64 87 67L81 91Q67 85 57 88', white, ink)
    + line('M67 83V71H80V78H74V83ZM68 76H74M71 71V76', blue, 1.7)
    + line('M87 59Q81 62 87 67L65 64', ink),
  'civil-engineer': path('M18 34Q22 8 50 8Q78 8 82 34Z', gold)
    + line('M45 11V24M55 11V24', '#ef9709', 4) + line('M16 35Q50 30 84 35', '#f5a413', 7)
    + path('M20 67L36 70L47 86Q25 82 20 67M80 67L64 70L53 86Q75 82 80 67', '#ff8819')
    + line('M28 71L36 80M72 71L64 80', white, 3)
    + tilt(-8, 75, 76, box(57, 62, 36, 29, 2, blue) + box(88, 60, 7, 33, 3, '#21458c')
      + line('M61 83H86M62 81Q74 60 86 81M67 76V85M74 72V83M81 76V85', white)),
  veterinarian: lapels + line('M21 60Q20 76 36 77Q49 76 49 65M36 77Q41 96 63 81', '#008e94', 3.5)
    + dot(36, 77, 6, '#007c89') + dot(36, 77, 4, white) + dot(36, 77, 2, mint)
    + dot(75, 75, 15, '#ffd28e') + tilt(28, 62, 69, box(57, 60, 10, 19, 5, '#ae6538'))
    + tilt(-28, 88, 69, box(83, 60, 10, 19, 5, '#ae6538')) + dot(75, 81, 7, white)
    + dot(70, 73, 1.7, ink) + dot(80, 73, 1.7, ink) + dot(75, 78, 2.2, ink)
    + line('M71 81Q74 84 75 80Q76 84 79 81', ink, 1.3),
  farmer: path('M23 35Q25 8 50 8Q75 8 77 35Z', gold) + line('M26 27Q50 20 74 27', '#108348', 5)
    + path('M7 41Q3 26 50 26Q97 26 93 41Q50 32 7 41', '#ffbf23', '#df8e14', 1.3)
    + path('M25 70H75Q69 87 50 87Q31 87 25 70', blue) + line('M24 65L31 76M76 65L69 76', blue, 5)
    + dot(32, 74, 2.5, gold) + dot(68, 74, 2.5, gold)
    + line('M82 65L81 55M82 65L89 55M82 65L93 62', '#098a4b', 4)
    + path('M63 92L73 67Q78 59 87 68Q92 74 85 79Z', '#ff8b18', '#d56300')
    + line('M72 73L78 76M69 81L72 82', '#e35e00'),
  footballer: path('M21 67L36 70L50 78L64 70L79 67Q68 87 50 87Q32 87 21 67', red)
    + line('M22 68L34 66L50 76L66 66L78 68', white, 3)
    + dot(75, 75, 18, ink) + dot(75, 75, 16, white)
    + path('M75 68L82 73L79 81H71L68 73ZM69 59H81L75 64ZM59 67L65 69L61 77L58 76ZM91 67L85 69L89 77L92 76ZM63 86L69 84L72 92ZM87 86L81 84L78 92Z', ink)
    + line('M75 62V69M64 68L70 74M86 68L80 74M67 86L72 80M83 86L78 80', ink, 1.4),
  actor: suit + collar + path('M43 70L51 74L59 70V80L51 76L43 80Z', gold) + dot(51, 82, 1.4, ink)
    + tilt(-18, 21, 73, path('M9 60Q21 64 33 60Q34 82 21 85Q8 82 9 60', gold, '#d58411')
      + line('M14 69Q17 66 19 69M23 69Q26 66 28 69M16 74Q21 81 26 74'))
    + tilt(17, 34, 82, path('M23 71Q34 75 45 71Q46 91 34 94Q22 91 23 71', white, '#9f93bb')
      + line('M27 78Q29 81 32 78M36 78Q39 81 41 78M30 87Q34 82 38 87'))
    + tilt(14, 79, 74, box(67, 58, 23, 34, 2, white) + box(66, 56, 26, 7, 3, '#c5b9df')
      + line('M66 60V92H90V63M71 69H84M71 74H81M71 79H84', '#78639e')),
  journalist: line('M21 67L48 79L76 67', blue, 3)
    + box(34, 75, 28, 18, 3, navy) + box(36, 77, 24, 14, 1, white)
    + dot(42, 82, 2.5, ink) + box(38, 85, 8, 4, 2, ink) + line('M50 81H57M50 85H55', blue)
    + tilt(24, 77, 70, box(74, 57, 7, 35, 3, ink) + dot(77, 56, 10, ink)
      + box(66, 61, 22, 15, 2, ink) + box(68, 63, 18, 11, 1, white) + line('M72 67H82M72 71H82', blue)),
  'content-creator': line('M79 65V84L70 93M79 84L88 93', ink, 3)
    + dot(79, 64, 17, ink) + dot(79, 64, 15, white) + dot(79, 64, 11, '#ffe5a1')
    + box(72, 54, 14, 22, 3, ink) + box(74, 56, 10, 18, 2, '#83bdfb') + dot(77, 59, 1.4, ink),
  dj: line('M17 52C11 1 89 1 83 52', ink, 5)
    + box(10, 43, 14, 23, 7, '#6726aa') + box(76, 43, 14, 23, 7, '#6726aa')
    + line('M14 49V60M86 49V60', '#ad62ef', 4)
    + box(20, 72, 60, 19, 4, ink) + path('M20 78L26 68H74L80 78Z', '#7654a6', ink)
    + '<ellipse cx="46" cy="74" rx="17" ry="5" fill="#241d35" stroke="white"/>'
    + dot(46, 74, 2.6, gold) + line('M69 72L65 71L58 78', white)
    + dot(61, 85, 2, red) + dot(67, 85, 2, gold) + dot(73, 85, 2, mint),
  writer: tilt(-9, 43, 79, openBook + line('M50 74V91M29 74L43 77M29 79L43 82M56 77L71 74M56 82L71 79', '#9d96cf'))
    + tilt(21, 82, 71, box(78, 59, 8, 35, 3, ink) + box(77, 61, 10, 4, 1, gold)
      + path('M78 59L75 52L82 41L89 52L86 59Z', gold, ink) + line('M82 43V52') + dot(82, 53, 1.7, ink)),
  barber: suit + line('M22 68Q50 80 78 68', white) + box(42, 76, 16, 7, 2, white) + box(44, 76, 12, 5, 1, navy)
    + dot(17, 50, 4, ink) + box(9, 50, 16, 39, 5, ink) + box(11, 55, 12, 28, 0, white)
    + path('M11 61L18 55H23V58L11 69ZM11 80L23 69V77L16 83H11Z', red)
    + path('M11 71L23 60V66L11 77Z', blue)
    + tilt(18, 79, 70, box(72, 55, 14, 32, 4, ink) + box(70, 51, 18, 9, 1, '#bac4d9')
      + line('M71 51V55M76 51V55M81 51V55M86 51V55M79 86V92') + box(77, 67, 4, 10, 2, gold)),
  hairdresser: collar + path('M25 70L48 79L74 70Q50 104 25 70', '#ed3376')
    + tilt(-7, 22, 69, box(18, 65, 8, 25, 3, '#df1458') + box(7, 55, 29, 17, 8, '#ff4584')
      + path('M24 55L37 57V73L24 72Z', '#ff4584') + box(34, 57, 6, 17, 3, '#a41754') + line('M12 62H19M12 66H19', white))
    + tilt(23, 78, 72, box(70, 54, 6, 36, 2, ink) + line('M74 56H86M74 62H86M74 68H86M74 74H86M74 80H86M74 87H86', ink, 3)),
  tailor: path('M18 66C29 85 57 57 79 73L77 84C54 69 28 97 18 76Z', gold, '#d08a17', 1.4)
    + line('M25 72V78M31 74V77M37 73V79M43 72V75M49 71V77M55 70V73M61 69V75M67 69V73', ink, 1.5)
    + tilt(17, 79, 75, box(69, 61, 20, 26, 1, blue) + line('M71 66H87M71 72H87M71 78H87M71 83H87', '#71cdfd', 3)
      + box(65, 56, 28, 8, 4, ink) + box(65, 84, 28, 8, 4, ink) + line('M70 60H88M70 88H88', white, 3)),
  'delivery-rider': path('M16 61Q5 12 50 12Q92 12 85 55L78 54Q75 29 50 29Q24 29 23 62Z', '#23b769', '#164644', 2.6)
    + path('M42 14H47V27H42ZM53 14H58V27H53Z', white) + dot(19, 43, 2.5, white) + dot(80, 43, 2.5, white)
    + path('M58 65L73 58L93 63V85L79 93L58 88Z', '#ffc57e', ink)
    + path('M79 71L93 63V85L79 93Z', '#d88a41') + path('M58 65L73 59L92 63L79 71Z', '#ffe0ad')
    + path('M65 67L80 60L86 62L71 69V76L65 74Z', white)
    + path('M62 78L70 80V82L75 83V87L62 84Z', ink) + dot(65, 85, 1.5, ink) + dot(73, 87, 1.5, ink),
  cashier: collar + path('M23 68L40 72L50 82L59 72L76 68Q70 86 50 86Q32 86 23 68', '#0b996a')
    + path('M17 39L19 29Q50 17 81 29L83 39Q50 30 17 39', '#146556')
    + line('M23 38Q50 29 77 38', '#5ddba3', 7) + line('M45 33H55', white, 3)
    + path('M69 71L73 54Q75 49 91 54L86 73Z', white, ink)
    + line('M76 57L85 58M75 62L83 63M74 67L83 68', '#a5a2b5')
    + path('M58 69H89L94 89H54Z', white, ink, 3)
    + line('M62 76H66', red, 4) + line('M72 76H76', gold, 4) + line('M82 76H86', mint, 4)
    + line('M61 83H66M72 83H77M83 83H88', blue, 4),
} satisfies Partial<Record<Profession, string>>;
