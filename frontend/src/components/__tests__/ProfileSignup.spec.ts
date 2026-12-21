import { beforeEach, describe, expect, test, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';

import ProfileSignup from '../ProfileSignup.vue';

// Pas de backend : le store et le router sont remplacés par des faux
const { createUser, push } = vi.hoisted(() => ({ createUser: vi.fn(), push: vi.fn() }));
vi.mock('@/shared/stores', () => ({ useUser: () => ({ createUser }) }));
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }));

const REQUIRED = 'Vous devez renseigner ce champ';

describe('Plan 1 – Création du profil (composant ProfileSignup)', () => {
  let wrapper: VueWrapper;

  const input = (name: string) => wrapper.get(`input[name="${name}"]`);

  // Message d'erreur affiché sous un champ ('' s'il n'y en a pas)
  const errorOf = (name: string) =>
    input(name).element.parentElement?.querySelector('p')?.textContent ?? '';

  // vee-validate attend quelques ms avant de valider : flushPromises seul ne suffit pas
  const waitForError = (name: string) => vi.waitFor(() => expect(errorOf(name)).not.toBe(''));

  beforeEach(() => {
    vi.clearAllMocks();
    wrapper = mount(ProfileSignup);
  });

  test('SU-U04 : mot de passe de 7 caractères → message "au moins 8 caractères"', async () => {
    await input('password').setValue('Passwo1');
    await waitForError('password');

    expect(errorOf('password')).toContain('au moins 8 caractères');
  });

  test("SU-U05 : mot de passe de 8 caractères → pas de message d'erreur", async () => {
    // On part d'un champ en erreur, pour prouver que la validation a bien eu lieu
    await input('password').setValue('Passwo1');
    await waitForError('password');

    await input('password').setValue('Passwor1');

    await vi.waitFor(() => expect(errorOf('password')).toBe(''));
  });

  test("SU-U06 : confirmation différente → message d'erreur", async () => {
    await input('password').setValue('Password123');
    await input('confirmation').setValue('Password456');
    await waitForError('confirmation');

    expect(errorOf('confirmation')).toBe('Les mots de passe ne correspondent pas');
  });

  test('SU-U07 : email au mauvais format → "Format email incorrect"', async () => {
    await input('email').setValue('pas-un-email');
    await waitForError('email');

    expect(errorOf('email')).toBe('Format email incorrect');
  });

  test('SU-U07 : champs vides → "Vous devez renseigner ce champ"', async () => {
    await wrapper.get('form').trigger('submit');
    await waitForError('email');
    await flushPromises();

    expect(errorOf('email')).toBe(REQUIRED);
    expect(errorOf('password')).toBe(REQUIRED);
    expect(errorOf('confirmation')).toBe(REQUIRED);
    expect(createUser).not.toHaveBeenCalled();
  });
});
