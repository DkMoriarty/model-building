import {makeProject} from '@motion-canvas/core';

import audio from '../audio/live_fight/master.wav';
import liveFight from './live_fight/scenes/live_fight?scene';

export default makeProject({
  name: 'live_fight',
  scenes: [liveFight],
  audio,
});
