import { Actor } from '../../../types';
import { neon } from '../../neon';

export async function fetchActors() {
  return neon.from('actors').select('id, name').overrideTypes<Actor[], { merge: false }>();
}
