// Ground contact [x,y,z], compass bearing in degrees. Seed chooses clothes,
// livery and stance deterministically, so the same views match both viewers.
// resident(batch, at, bearing, kind, seed) understands man, woman, miner,
// schoolboy, schoolgirl, rail, passenger, dame, shopper, porter, postwoman,
// sit, read (both require a bench) and rider (brings a complete bicycle).
export {resident} from './peak_life_people.js';
export {bicycle} from './peak_life_cycle.js';
// transport(batch, at, bearing, 'bus' | 'car' | 'truck', seed, floor, boarding).
// A floor callback measures the slope in world coordinates. With boarding
// enabled the bus has open doors. Returns the vehicle's [x,z] footprint.
export {transport} from './peak_life_motor.js';
// An optional final argument uses the same soft contact material at every
// shoe and wheel. Attach shade.mesh() once after the figures have been drawn.
export {contacts} from './peak_life_contact.js';
