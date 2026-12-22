import { beforeEach, describe, expect, test, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';

import ProfileEdit from '../ProfileEdit.vue';
import AppHeader from '../AppHeader.vue';

// Pas de backend : le store utilisateur et le router sont remplacés par des faux
const { updateCurrentUser, deleteUser, push, currentUser } = vi.hoisted(() => ({
  updateCurrentUser: vi.fn(),
  deleteUser: vi.fn(),
  push: vi.fn(),
  currentUser: {
    name: 'Alice',
    email: 'alice@example.com',
    password: 'Password123',
    address: 'Rue du Test 1',
    zip: '1028',
    location: 'Saint-Prex'
  }
}));
vi.mock('@/shared/stores', () => ({
  useUser: () => ({ currentUser, updateCurrentUser, deleteUser })
}));
vi.mock('@/router', () => ({ default: { push }, router: { push } }));

// Le message de succès passe par le plugin flash message (<FlashMessage> global dans App.vue),
// absent ici : sans ce faux, flashMessage.show plante dans jsdom
const { show } = vi.hoisted(() => ({ show: vi.fn() }));
vi.mock('@smartweb/vue-flash-message', () => ({ flashMessage: { show } }));

const EXPECTED_TITLE = 'Mon profil';

describe('Plan 3 – Gestion du profil (composants ProfileEdit et AppHeader)', () => {
  describe('ProfileEdit', () => {
    let wrapper: VueWrapper;

    const input = (name: string) => wrapper.get(`input[name="${name}"]`);

    // Message d'erreur affiché sous un champ ('' s'il n'y en a pas)
    const errorOf = (name: string) =>
      input(name).element.parentElement?.querySelector('p')?.textContent?.trim() ?? '';

    // vee-validate est asynchrone : on attend la fin de la validation et de l'envoi
    const submit = async () => {
      await wrapper.get('form').trigger('submit');
      await flushPromises();
    };

    beforeEach(() => {
      vi.clearAllMocks();
      updateCurrentUser.mockResolvedValue(currentUser);
      wrapper = mount(ProfileEdit);
    });

    test('PR-U07 (NPA) : NPA "10a0" → message d\'erreur sous le champ, formulaire non envoyé', async () => {
      await input('zip').setValue('10a0');
      await flushPromises();
      await submit();

      await vi.waitFor(() => expect(errorOf('zip')).not.toBe(''));
      expect(updateCurrentUser).not.toHaveBeenCalled();
    });

    test('PR-U07 (lieu) : lieu "Préverenges2" → message d\'erreur sous le champ, formulaire non envoyé', async () => {
      await input('location').setValue('Préverenges2');
      await flushPromises();
      await submit();

      await vi.waitFor(() => expect(errorOf('location')).not.toBe(''));
      expect(updateCurrentUser).not.toHaveBeenCalled();
    });

    test('PR-U08 : clic sur "Modifier" avec des données valides → message de succès affiché', async () => {
      // Un envoi en retard d'un test précédent peut arriver ici : seul celui de ce test aboutit
      updateCurrentUser.mockImplementation((form: { name: string }) =>
        form.name === 'Alice Martin' ? Promise.resolve(currentUser) : new Promise(() => {})
      );

      await input('name').setValue('Alice Martin');
      await flushPromises();
      await submit();

      // Point de départ : le formulaire a bien été envoyé au store
      // (vee-validate attend quelques ms avant l'envoi : flushPromises seul ne suffit pas)
      await vi.waitFor(() =>
        expect(updateCurrentUser).toHaveBeenCalledWith(
          expect.objectContaining({ name: 'Alice Martin' })
        )
      );

      await vi.waitFor(() =>
        expect(show).toHaveBeenCalledWith(expect.objectContaining({ type: 'success' }))
      );
    });

    test('PR-U09 (titre) : le titre de la page profil affiche "Mon profil"', () => {
      expect(wrapper.get('h1').text()).toBe(EXPECTED_TITLE);
    });
  });

  describe('AppHeader', () => {
    test('PR-U09 (menu) : l\'entrée du menu vers /profile affiche "Mon profil"', async () => {
      const wrapper = mount(AppHeader, {
        props: { isAuthenticated: true, menu: [] },
        global: {
          mocks: { $route: { path: '/' } },
          stubs: { RouterLink: true, ThemeSwitcher: true }
        },
        attachTo: document.body
      });

      // Le menu du profil ne s'affiche qu'une fois ouvert
      await wrapper.get('.profile-menu button').trigger('click');
      await flushPromises();

      expect(wrapper.get('a[href="/profile"]').text()).toBe(EXPECTED_TITLE);
      wrapper.unmount();
    });
  });
});
