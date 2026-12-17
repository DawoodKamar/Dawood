const here='/lab/r7/kite/v7/photos/';
const preserved='/lab/r7/kite/v6/photos/';
export const views = {
  opera: {
    wide:here+'opera-wide.webp', phone:here+'opera-phone.webp', name:'Lake Zürich', author:'-wuppertaler',
    link:'https://commons.wikimedia.org/wiki/File:CH_Z%C3%BCrich,_Z%C3%BCrichsee_010.jpg',
  },
  oldtown:{
    wide:preserved+'spires-wide.webp',phone:preserved+'spires-phone.webp',name:'View from Quaibrücke',author:'Karlheinz Klingbeil',
    link:'https://commons.wikimedia.org/wiki/File:Z%C3%BCrich,_Switzerland_-_June_2023_(54273753342).jpg',
  },
  stack:{wide:preserved+'stack-1920.webp',phone:preserved+'stack-phone.webp',name:'My lake video',author:'Dawood Kamar',link:'/bgvd-compressed.mp4'},
};
export const initialView: keyof typeof views = 'opera';
