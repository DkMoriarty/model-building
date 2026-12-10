import {makeProject} from '@motion-canvas/core';

import audio from '../audio/first_turn/master.wav';
import firstTurn from './first_turn/scenes/first_turn?scene';

export default makeProject({
  name: 'first_turn',
  scenes: [firstTurn],
  audio,
});
