import {makeProject} from '@motion-canvas/core';

import audio from '../audio/first_angle/master.wav';
import firstAngle from './first_angle/scenes/first_angle?scene';

export default makeProject({
  name: 'first_angle',
  scenes: [firstAngle],
  audio,
});
