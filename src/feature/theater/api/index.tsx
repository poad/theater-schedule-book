import { Theater } from '../../../types';
import { neon } from '../../neon';

export async function fetchTheaters() {
  return neon.from('theaters').select().overrideTypes<Theater[], { merge: false }>();
}
