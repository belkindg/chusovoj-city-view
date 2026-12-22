import { newSchools, newGrades } from './education_new.js';
import { oldSchools, oldGrades } from './education_old.js';
import { planet } from './education_planet.js';
import { stars, starsGrades } from './education_stars.js';
import { science, scienceGrades } from './education_science.js';
import { kaleido, kaleidoGrades } from './education_kaleido.js';

export const educationSites = new Map([
  ...['school1','school13','school5','gymnasium','school7','boarding-new'].map(id=>[id,newSchools]),
  ...['school9','school11','school75','school14','boarding-old','school-lyamino'].map(id=>[id,oldSchools]),
  ...['planet-78','planet-8','planet-12','planet-10'].map(id=>[id,planet]),
  ...['constellation-29','constellation-23','constellation-4','constellation-79','constellation-81'].map(id=>[id,stars]),
  ...['science-4','science-5','science-10','science-14'].map(id=>[id,science]),
  ...['kaleidoscope-1','kaleidoscope-2','kaleidoscope-3','kolobok','lyamino-kindergarten','nezabudka-lesnaya'].map(id=>[id,kaleido]),
]);

export const schoolTerraces=ground=>[...newGrades(ground), ...oldGrades(ground), ...starsGrades(ground), ...scienceGrades(ground), ...kaleidoGrades(ground)];
