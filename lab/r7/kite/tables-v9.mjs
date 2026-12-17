// The two place settings use the same cup, plate and cutlery paths.
// Separate small assets let the water renderer mirror the actual arrangement.
import {writeFileSync} from 'node:fs';
for(const party of [2,4]){
  const four=party===4;
  const w=four?386:282;
  const x=(540-w)/2;
  const settings=four?[[157,62,180],[380,62,180],[157,146,0],[380,146,0]]:[[184,104,90],[356,104,-90]];
  const table=`<svg xmlns="http://www.w3.org/2000/svg" width="810" height="312" viewBox="0 0 540 208" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <radialGradient id="halo">
      <stop stop-color="#ffd47c" stop-opacity=".44"/><stop offset=".5" stop-color="#ffc561" stop-opacity=".16"/><stop offset="1" stop-color="#ffcb73" stop-opacity="0"/>
    </radialGradient>
    <g id="setting" stroke="#ffda93" stroke-width="2.6">
      <path d="M-26 37q-5 0-6 6l2 9q0 4 7 5 25 3 47 0 6-1 7-6l1-8q0-7-6-6Z" fill="#193f5a" stroke="#afd5ee"/>
      <path d="M-22 50q21 3 44 0" stroke="#9dc7e3"/>
      <path d="M4-25C-30-30-35 22-2 24 32 26 32-22 1-25Z" fill="#143554"/>
      <path d="M1-18C-19-20-23 10-7 16 15 23 28-14 1-18" stroke-width="1.7"/>
      <path d="M-11 8 4-16 9 10ZM-5 8 4-15" fill="#ffcf72" stroke-width="2"/>
      <path d="M-35 20v-38m-5 0v9q0 6 5 6 6 0 6-6v-9m63 38v-40q-8 5-6 22h6"/>
      <path d="M48-4a8 8 0 1 0-2-16 8.1 8.1 0 1 0 2 16m-3-11q1-2 4-2" stroke="#b7d8f6"/>
    </g>
  </defs>
  <g stroke="#b2ddfa" stroke-width="2.75" transform="translate(${x} 0)">
    <path d="M10 26q${w*.5} -4 ${w-21} -1 11 1 11 12l-1 132q-1 10-10 11-175 4-${w-23} 1-11 0-12-10L0 38Q0 26 10 26Z" fill="#14334f"/>
    <path d="M16 34q138-3 ${w-30} -1 6 1 6 8l-1 123q-1 8-9 8-141 3-${w-33} 0-7 0-7-7L9 42Q8 35 16 34Z" opacity=".4"/>
  </g>
  ${settings.map(([x,y,r])=>'<use href="#setting" transform="translate('+x+' '+y+') rotate('+r+')"/>').join('\n  ')}
  <g transform="translate(270 103)" stroke="#ffdb95" stroke-width="2.4">
    <ellipse rx="115" ry="93" fill="url(#halo)" stroke="none"/>
    <path d="M-19 0C-20-26 16-27 19-1 21 24-21 26-19-2Z" fill="#58462a"/>
    <ellipse rx="12" ry="12" fill="#ffcd70"/>
    <path d="M-1 4q-4-4 2-11 5 7 0 12Z" fill="#fff" stroke="#fffae3"/>
    <path d="M-25-14l-8-4m28-10-1-9m25 17 6-7m4 33 9 2M11 27l4 8m-40-18-7 6"/>
    <path d="M-9-45q-5-13-22-12 7 13 22 12l12 8m-11-9q-2-12 12-20 0 16-12 20M11 43q4 13 21 14-7-14-21-14l-13-7m12 9Q9 57-4 64q-1-11 14-19" stroke="#a6d4e8"/>
  </g>
</svg>`;
  writeFileSync(new URL('../../../public/lab/r7/kite/v9/table-'+party+'.svg',import.meta.url),table+'\n');
}

