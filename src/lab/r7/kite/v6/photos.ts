export const views = {
  opera: {
    wide:'opera-wide', phone:'opera-phone', name:'Lake Zürich',author:'-wuppertaler',
    link:'https://commons.wikimedia.org/wiki/File:CH_Z%C3%BCrich,_Z%C3%BCrichsee_010.jpg',
  },
  spires:{
    wide:'spires-wide',phone:'spires-phone',name:'View from Quaibrücke',author:'Karlheinz Klingbeil',
    link:'https://commons.wikimedia.org/wiki/File:Z%C3%BCrich,_Switzerland_-_June_2023_(54273753342).jpg',
  },
  stack:{wide:'stack-1920',phone:'stack-phone',name:'My lake video',author:'Dawood Kamar',link:'/bgvd-compressed.mp4'},
};
export const initialView: keyof typeof views = 'opera';
export const photoBase='/lab/r7/kite/v6/photos/';
