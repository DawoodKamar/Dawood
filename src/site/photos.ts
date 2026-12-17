const here='/assets/lake/';
export const views = {
  opera: {
    wide:here+'opera-wide.webp', phone:here+'opera-phone.webp', name:'Lake Zürich', author:'-wuppertaler',
    link:'https://commons.wikimedia.org/wiki/File:CH_Z%C3%BCrich,_Z%C3%BCrichsee_010.jpg',
  },
};
export const initialView: keyof typeof views = 'opera';
