// Cut for the 40 x 25 bed. The last six studs of the name are the
// six submissions from Q2 2024 and stay lit in every later reading.
const caps={
  D:['111110','111111','110011','110011','110011','110011','111111','111110'],
  A:['01110','11011','11011','11011','11111','11111','11011','11011'],
  W:['1100011','1100011','1100011','1101011','1111111','1111111','0110110','0110110'],
  O:['01110','11111','11011','11011','11011','11011','11111','01110'],
  K:['11011','11011','11110','11100','11100','11110','11011','11011'],
  M:['1100011','1110111','1111111','1111111','1101011','1100011','1100011','1100011'],
  R:['11110','11111','11011','11011','11110','11110','11011','11011'],
};
export function letter(i,j) {
  const lower=j<14;
  const row=(lower?13:23)-j;
  let x=i-(lower?2:1);
  for(const c of lower?'KAMAR':'DAWOOD'){
    const a=caps[c];
    if(x<0)return false;
    if(x<a[0].length)return a[row]?.[x]==='1';
    x-=a[0].length+1;
  }
  return false;
}
export function signature(i,j){
  return (i===35||i===37)&&(j===7||j===10||j===13);
}
