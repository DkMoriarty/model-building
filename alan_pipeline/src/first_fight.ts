import {makeProject} from '@motion-canvas/core';

import audio from '../audio/first_fight/master.wav';
import firstFight from './first_fight/scenes/first_fight?scene';

export default makeProject({
  name: 'first_fight',
  scenes: [firstFight],
  audio,
});
