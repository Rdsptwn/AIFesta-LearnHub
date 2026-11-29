// Festi si Kancil, maskot AIFesta LearnHub. Suasana: hai, senang, mikir, coba.
const dark = '#2b1a12';
const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
const arm = (d, x, y) => `${line(d, '#c9742f', 14)}<circle cx="${x}" cy="${y}" r="8" fill="#5a3421"/>`;
const spark = (x, y, s) => `<path class="spark" transform="translate(${x} ${y}) scale(${s})" d="M0-12Q2-2 12 0Q2 2 0 12Q-2 2-12 0Q-2-2 0-12Z" fill="#ffc233"/>`;
const openEye = x => `<ellipse cx="${x}" cy="82" rx="9" ry="12" fill="${dark}"/><circle cx="${x + 3}" cy="77" r="3.6" fill="#fff"/><circle cx="${x - 3}" cy="87" r="1.6" fill="#fff"/>`;
const upEye = x => `<ellipse cx="${x}" cy="82" rx="10" ry="12" fill="#fff"/><circle cx="${x + 3}" cy="76" r="6" fill="${dark}"/><circle cx="${x + 5}" cy="74" r="2" fill="#fff"/>`;
const happyEye = x => line(`M${x - 10} 85Q${x} 70 ${x + 10} 85`, dark, 5);
const smile = line('M89 112Q100 123 111 112', dark, 3.5);

const MOODS = {
  hai: { eyes: openEye, mouth: smile, arms: arm('M69 142Q52 150 52 168', 52, 169) + `<g class="wave">${arm('M131 140Q158 132 164 104', 165, 101)}</g>`, extra: '' },
  senang: {
    eyes: happyEye, mouth: `<path d="M87 111Q100 136 113 111Z" fill="#7a2e2e"/><ellipse cx="100" cy="120" rx="6" ry="3.5" fill="#ff8f8f"/>`,
    arms: arm('M69 140Q42 132 36 104', 35, 101) + arm('M131 140Q158 132 164 104', 165, 101), extra: spark(24, 60, 1.1) + spark(180, 66, .8) + spark(168, 164, 1)
  },
  mikir: {
    eyes: upEye, mouth: line('M92 116Q100 112 109 114', dark, 3.5),
    arms: arm('M69 142Q52 150 52 168', 52, 169) + arm('M131 148Q150 132 119 127', 117, 127), extra: '<text x="164" y="52" font-size="46" font-weight="800" fill="#4f86ff" font-family="sans-serif">?</text>'
  },
  coba: { eyes: openEye, mouth: smile, arms: arm('M69 142Q52 150 52 168', 52, 169) + arm('M131 142Q150 146 154 124', 155, 121), extra: '' }
};

export function mascot(mood = 'hai', cls = '') {
  const m = MOODS[mood] || MOODS.hai;
  return `<svg class="mascot ${cls}" viewBox="0 0 200 220" role="img" aria-label="Festi si Kancil">
    <ellipse cx="100" cy="209" rx="54" ry="7" fill="#000" opacity=".14"/>
    <g fill="#b8672f"><rect x="76" y="174" width="15" height="32" rx="7"/><rect x="109" y="174" width="15" height="32" rx="7"/></g>
    <g fill="#5a3421"><rect x="75" y="196" width="17" height="12" rx="5"/><rect x="108" y="196" width="17" height="12" rx="5"/></g>
    <path d="M63 152Q63 118 100 118Q137 118 137 152L133 175Q127 193 100 193Q73 193 67 175Z" fill="#d9853f"/>
    <ellipse cx="100" cy="165" rx="22" ry="24" fill="#ffe6c7"/>
    <path d="M58 64C28 54 15 24 24 13C44 10 68 29 77 49Z" fill="#d9853f"/><path d="M56 56C39 48 28 30 31 22C45 22 60 34 68 48Z" fill="#f7a8a0"/>
    <path d="M142 64C172 54 185 24 176 13C156 10 132 29 123 49Z" fill="#d9853f"/><path d="M144 56C161 48 172 30 169 22C155 22 140 34 132 48Z" fill="#f7a8a0"/>
    <ellipse cx="100" cy="84" rx="52" ry="48" fill="#e89a4f"/>
    <path d="M91 38Q100 34 109 38L103 63Q100 68 97 63Z" fill="#b8672f"/>
    <ellipse cx="100" cy="107" rx="31" ry="23" fill="#ffe6c7"/>
    <path d="M69 128Q100 148 131 128L134 140Q100 163 66 140Z" fill="#2f55d4"/><path d="M114 148L130 170L117 175L103 153Z" fill="#2f55d4"/>
    <path d="M100 141l3 6 6.5 .8-4.8 4.5 1.3 6.5-6-3.3-6 3.3 1.3-6.5-4.8-4.5 6.5-.8z" fill="#ffc233"/>
    ${m.eyes(77)}${m.eyes(123)}
    <path d="M91 98Q100 92 109 98Q105 107 100 107Q95 107 91 98Z" fill="#3a2216"/>
    ${m.mouth}
    <g fill="#ff7f7f" opacity=".5"><circle cx="63" cy="103" r="7.5"/><circle cx="137" cy="103" r="7.5"/></g>
    <path d="M104 40L130 5L141 44Q122 37 104 40Z" fill="#ffc233"/>
    <g fill="#ff6b57"><circle cx="122" cy="32" r="3.5"/><circle cx="133" cy="35" r="3"/><circle cx="128" cy="19" r="3"/><circle cx="130" cy="6" r="7"/></g>
    ${m.arms}${m.extra}
  </svg>`;
}
