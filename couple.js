// Ana w nti, b nfs style dyal tswira anime: nti katsennay, ana kanji b warda, katt3an9o, w katmchiw yeddna f yedd.
// Kol personnage mrssem f 120 x 210 (nti) / 120 x 222 (ana), rjlin lta7t.

const legs = (y, h, a = "#55709a", b = "#4b6590", shoe = "#3a2a2a") => `
  <g class="lg l"><rect x="46" y="${y}" width="12.5" height="${h}" rx="6.2" fill="${a}"/><ellipse cx="51" cy="${y + h + 2}" rx="10.5" ry="5.2" fill="${shoe}"/></g>
  <g class="lg r"><rect x="61.5" y="${y}" width="12.5" height="${h}" rx="6.2" fill="${b}"/><ellipse cx="69" cy="${y + h + 2}" rx="10.5" ry="5.2" fill="${shoe}"/></g>`;

const herBody = ({ back = false, armL = true, armR = true, roseL = false } = {}) => `
  ${legs(140, 56)}
  ${armL ? `<g class="ar l"><rect x="22.5" y="96" width="13" height="46" rx="6.5" fill="#efe6da"/><circle cx="29" cy="144" r="6.5" fill="#f8d6c2"/>${roseL ? `<g class="rose-b"><path d="M29 144 L24 112" stroke="#4f7a46" stroke-width="2.4" stroke-linecap="round"/><path d="M26 128 q-9 -4 -10 3 q8 2 10 -3Z" fill="#6a9a5c"/><circle cx="23.5" cy="107" r="7.5" fill="#c8102e"/><path d="M18.5 105 q5 -6 10 0 q-5 5 -10 0Z" fill="#8f0f27"/></g>` : ""}</g>` : ""}
  ${armR ? `<g class="ar r"><rect x="84.5" y="96" width="13" height="46" rx="6.5" fill="#efe6da"/><circle cx="91" cy="144" r="6.5" fill="#f8d6c2"/>${back ? "" : `<g class="her-rose"><path d="M91 144 L96 112" stroke="#4f7a46" stroke-width="2.4" stroke-linecap="round"/><path d="M94 128 q9 -4 10 3 q-8 2 -10 -3Z" fill="#6a9a5c"/><circle cx="96.5" cy="107" r="7.5" fill="#c8102e"/><path d="M91.5 105 q5 -6 10 0 q-5 5 -10 0Z" fill="#8f0f27"/></g>`}</g>` : ""}
  <path d="M33 96 Q60 86 87 96 L91 150 Q60 156 29 150Z" fill="#f8f3ec"/>
  <path d="M38 124 Q60 128 82 124" stroke="#e8dfd2" stroke-width="2" fill="none"/>
  ${back ? `
  <path d="M24 58 Q22 12 60 12 Q98 12 96 58 Q100 112 86 126 Q60 136 34 126 Q20 112 24 58Z" fill="#9cc0cf"/>
  <path d="M44 66 Q47 98 40 122 M76 66 Q73 98 80 122 M60 70 Q61 104 60 130" stroke="#86adc0" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : `
  <path d="M26 60 Q24 16 60 14 Q96 16 94 60 Q97 94 84 106 Q60 116 36 106 Q23 94 26 60Z" fill="#9cc0cf"/>
  <path d="M37 90 Q60 112 83 90 Q88 104 80 113 Q60 123 40 113 Q32 104 37 90Z" fill="#88b0c3"/>
  <ellipse cx="60" cy="62" rx="22.5" ry="25" fill="#fde3d2"/>
  <path d="M35 54 Q38 29 60 27 Q82 29 85 54 Q76 39 60 39 Q44 39 35 54Z" fill="#b6d4e0"/>
  <ellipse cx="47" cy="71" rx="5.5" ry="3.2" fill="#ff8fa8" opacity=".55"/><ellipse cx="73" cy="71" rx="5.5" ry="3.2" fill="#ff8fa8" opacity=".55"/>
  <g class="eo"><ellipse cx="51" cy="61" rx="3.1" ry="4.1" fill="#3a1a1c"/><ellipse cx="69" cy="61" rx="3.1" ry="4.1" fill="#3a1a1c"/><circle cx="52" cy="59.4" r="1.1" fill="#fff"/><circle cx="70" cy="59.4" r="1.1" fill="#fff"/>
    <path d="M47 56 l-2.5 -2 M73 56 l2.5 -2" stroke="#3a1a1c" stroke-width="1.6" stroke-linecap="round"/></g>
  <g class="ec" fill="none" stroke="#3a1a1c" stroke-width="2.5" stroke-linecap="round"><path d="M46 62 q5 -5.5 10 0"/><path d="M64 62 q5 -5.5 10 0"/></g>
  <path class="mo" d="M55 74 q5 4.5 10 0" fill="none" stroke="#8c1a2c" stroke-width="2.2" stroke-linecap="round"/>
  <path class="mh" d="M54 73 h12 q-1 7.5 -6 7.5 q-5 0 -6 -7.5Z" fill="#8c1a2c"/>
  <circle cx="82" cy="92" r="3" fill="#e3b866"/>`}`;

const himBody = ({ back = false, armL = true, armR = true, rose = true } = {}) => `
  ${legs(148, 58, "#55709a", "#4b6590", "#2e2222")}
  ${armL ? `<g class="ar l"><rect x="20" y="100" width="14" height="48" rx="7" fill="#efe9df"/><circle cx="27" cy="150" r="7" fill="#efc29e"/>${rose ? `<g class="rose"><path d="M27 150 L23 116" stroke="#4f7a46" stroke-width="2.4" stroke-linecap="round"/><path d="M25 133 q-9 -4 -10 3 q8 2 10 -3Z" fill="#6a9a5c"/><circle cx="23" cy="111" r="7.5" fill="#c8102e"/><path d="M18 109 q5 -6 10 0 q-5 5 -10 0Z" fill="#8f0f27"/></g>` : ""}</g>` : ""}
  ${armR ? `<g class="ar r"><rect x="86" y="100" width="14" height="48" rx="7" fill="#efe9df"/><circle cx="93" cy="150" r="7" fill="#efc29e"/></g>` : ""}
  <path d="M31 100 Q60 90 89 100 L92 156 Q60 162 28 156Z" fill="#f8f4ee"/>
  ${back ? `
  <rect x="45" y="84" width="30" height="18" rx="8" fill="#fffdf8" stroke="#e2d8cb" stroke-width="2"/>
  <ellipse cx="34" cy="60" rx="5" ry="7" fill="#e6b38e"/><ellipse cx="86" cy="60" rx="5" ry="7" fill="#e6b38e"/>
  <g fill="#2a1712"><circle cx="60" cy="54" r="27"/><circle cx="40" cy="42" r="13"/><circle cx="52" cy="31" r="14"/><circle cx="68" cy="29" r="14"/><circle cx="81" cy="39" r="13"/><circle cx="86" cy="54" r="9"/><circle cx="34" cy="54" r="9"/><circle cx="60" cy="76" r="12"/></g>
  <g fill="#5a3a2c" opacity=".5"><circle cx="50" cy="40" r="3"/><circle cx="66" cy="48" r="3.5"/><circle cx="74" cy="34" r="2.5"/></g>` : `
  <g stroke="#e2d8cb" stroke-width="2" fill="none"><path d="M44 110 l7 9 l-7 9 l7 9"/><path d="M60 110 l7 9 l-7 9 l7 9"/><path d="M76 110 l-7 9 l7 9 l-7 9"/></g>
  <rect x="45" y="84" width="30" height="18" rx="8" fill="#fffdf8" stroke="#e2d8cb" stroke-width="2"/>
  <ellipse cx="35" cy="60" rx="5" ry="7" fill="#e6b38e"/><ellipse cx="85" cy="60" rx="5" ry="7" fill="#e6b38e"/>
  <ellipse cx="60" cy="60" rx="25" ry="27" fill="#f0c4a2"/>
  <g fill="#2a1712"><circle cx="40" cy="44" r="12"/><circle cx="50" cy="33" r="14"/><circle cx="65" cy="30" r="15"/><circle cx="79" cy="38" r="13"/><circle cx="86" cy="50" r="9"/><circle cx="35" cy="54" r="8"/><path d="M38 50 Q50 58 60 46 Q70 58 84 48 L80 36 L42 36Z"/></g>
  <g fill="#5a3a2c" opacity=".55"><circle cx="52" cy="28" r="3"/><circle cx="68" cy="25" r="3.5"/><circle cx="80" cy="34" r="2.5"/></g>
  <ellipse cx="46" cy="72" rx="5.5" ry="3" fill="#ff8fa8" opacity=".45"/><ellipse cx="74" cy="72" rx="5.5" ry="3" fill="#ff8fa8" opacity=".45"/>
  <g class="eo"><ellipse cx="50" cy="62" rx="3.1" ry="4" fill="#2a1712"/><ellipse cx="70" cy="62" rx="3.1" ry="4" fill="#2a1712"/><circle cx="51" cy="60.4" r="1.1" fill="#fff"/><circle cx="71" cy="60.4" r="1.1" fill="#fff"/></g>
  <g class="ec" fill="none" stroke="#2a1712" stroke-width="2.5" stroke-linecap="round"><path d="M45 63 q5 -5.5 10 0"/><path d="M65 63 q5 -5.5 10 0"/></g>
  <g fill="none" stroke="#2a1712" stroke-width="2.2" stroke-linecap="round"><path d="M44 53 q6 -3 12 -1"/><path d="M64 52 q6 -2 12 1"/></g>
  <path class="mo" d="M54 75 q6 5 12 0" fill="none" stroke="#7a1626" stroke-width="2.2" stroke-linecap="round"/>
  <path class="mh" d="M53 74 h14 q-1 8 -7 8 q-6 0 -7 -8Z" fill="#7a1626"/>`}`;

export const SVG = {
  her: () => `<svg class="ch" viewBox="0 0 120 210" aria-hidden="true"><g class="bb">${herBody()}</g></svg>`,
  him: () => `<svg class="ch" viewBox="0 0 120 222" aria-hidden="true"><g class="bb">${himBody()}</g></svg>`,
  // t3ni9a: rasna mmayl l ba3d, yeddi 3la ktafha, w yeddha 3la sadri (w katrfe3 rjelha b far7a)
  hug: () => `<svg class="ch happy hug-pose" viewBox="0 0 210 232" aria-hidden="true"><g class="bb">
    <g class="hg-her"><g transform="translate(14 26) rotate(4 60 205)">${herBody({ armR: false })}</g></g>
    <g transform="translate(86 10) rotate(-5 60 215)">${himBody({ armL: false, rose: false })}</g>
    <path d="M116 116 Q84 98 50 124" stroke="#efe9df" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="48" cy="126" r="7" fill="#efc29e"/>
    <path d="M100 128 Q112 136 124 142" stroke="#efe6da" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="126" cy="143" r="6.5" fill="#f8d6c2"/>
  </g></svg>`,
  // bousa 3la jbha: rasi mmayl 3liha, 9leb sghir kaytl3
  kiss: () => `<svg class="ch happy kiss-pose" viewBox="0 0 210 232" aria-hidden="true"><g class="bb">
    <g transform="translate(16 26) rotate(8 60 205)">${herBody({ armR: false, armL: false })}</g>
    <g transform="translate(88 8) rotate(-8 60 215)">${himBody({ armL: false, rose: false })}</g>
    <path d="M114 116 Q82 96 50 124" stroke="#efe9df" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="48" cy="126" r="7" fill="#efc29e"/>
    <g class="her-rose-k"><path d="M58 152 L63 118" stroke="#4f7a46" stroke-width="2.4" stroke-linecap="round"/><circle cx="63.5" cy="113" r="7.5" fill="#c8102e"/><path d="M58.5 111 q5 -6 10 0 q-5 5 -10 0Z" fill="#8f0f27"/></g>
    <path d="M96 132 Q84 146 62 152" stroke="#efe6da" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="60" cy="152" r="6.5" fill="#f8d6c2"/>
    
    <path class="kh" d="M106 44 c-4 -6 -12 -2 -8 4 l8 7 l8 -7 c4 -6 -4 -10 -8 -4Z" fill="#ff4f73"/>
  </g></svg>`,
  // tomobila dyali (men janb), katwsel men limen
  car: () => `<svg class="ch car" viewBox="0 0 190 78" aria-hidden="true">
    <path d="M12 52 Q10 38 30 34 L58 30 Q74 12 104 11 Q132 11 150 28 L170 32 Q184 36 182 52 Q182 58 176 58 L18 58 Q12 58 12 52Z" fill="#c8102e"/>
    <path d="M70 30 Q82 17 104 16 Q126 16 140 30Z" fill="#3a2a44"/><path d="M104 16 L104 30" stroke="#c8102e" stroke-width="3"/>
    <path d="M16 44 L44 42" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/><ellipse class="hl" cx="12" cy="44" rx="16" ry="6" fill="#fff3c4" opacity=".35"/>
    <rect x="172" y="40" width="9" height="5" rx="2" fill="#ff7a7a"/><path d="M30 40 Q100 36 168 40" stroke="#ff5a6e" stroke-width="1.5" fill="none" opacity=".7"/>
    <g class="wh" style="transform-origin:46px 58px"><circle cx="46" cy="58" r="13" fill="#221a1f"/><circle cx="46" cy="58" r="6" fill="#cfc6cc"/><path d="M46 52 V64 M40 58 H52" stroke="#8a8088" stroke-width="2"/></g>
    <g class="wh" style="transform-origin:146px 58px"><circle cx="146" cy="58" r="13" fill="#221a1f"/><circle cx="146" cy="58" r="6" fill="#cfc6cc"/><path d="M146 52 V64 M140 58 H152" stroke="#8a8088" stroke-width="2"/></g>
  </svg>`,
  // mn lor: katmchiw bjoj, yeddna f yedd, w lwarda f yeddha
  back: () => `<svg class="ch" viewBox="0 0 210 222" aria-hidden="true"><g class="bb">
    <g transform="translate(10 12)">${herBody({ back: true, armR: false, roseL: true })}</g>
    <g transform="translate(84 0)">${himBody({ back: true, armL: false, rose: false })}</g>
    <path d="M97 110 L106 146" stroke="#efe6da" stroke-width="12.5" stroke-linecap="round"/>
    <path d="M115 102 L108 146" stroke="#efe9df" stroke-width="13.5" stroke-linecap="round"/>
    <circle cx="107" cy="148" r="7.5" fill="#f2cfb2"/>
  </g></svg>`,
};
