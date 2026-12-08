import {makeProject} from '@motion-canvas/core';

import audio from '../audio/first_star/master.wav';
import firstStar from './first_star/scenes/first_star?scene';

export default makeProject({
  name: 'first_star',
  scenes: [firstStar],
  audio,
});
