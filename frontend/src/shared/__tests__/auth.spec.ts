import { beforeEach, describe, expect, test, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';

import type { User } from '../interfaces';
import { useUser } from '../stores';
import { isAuthenticatedGuard } from '../guards';

// Pas de backend : tous les services sont remplacés par des faux
vi.mock('@/shared/services', () => ({
  createUser: vi.fn(),
  fetchCurrentUser: vi.fn(),
  updateCurrentUser: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  deleteUser: vi.fn(),
  fetchAllTodo: vi.fn(),
  createTodo: vi.fn(),
  updateTodo: vi.fn(),
  deleteTodo: vi.fn()
}));

// Le store appelle router.push : on le remplace pour ne pas naviguer
const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('@/router', () => ({ default: { push }, router: { push } }));

const STORAGE_KEY = 'user'; // id du store Pinia = clé du sessionStorage

const USER: User = {
  name: 'Alice',
  email: 'alice@example.com',
  password: 'Password123',
  address: 'Rue du Test 1',
  zip: '1000',
  location: 'Lausanne'
};

describe('Plan 2 – Authentification (garde et store utilisateur)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();

    // Le plugin de persistance n'est actif qu'une fois Pinia installé dans une app
    const pinia = createPinia();
    pinia.use(piniaPluginPersistedstate);
    createApp({}).use(pinia);
    setActivePinia(pinia);
  });

  test('AUTH-U04 : accès à / ou /profile sans utilisateur → redirection vers /login', async () => {
    const { router } = await vi.importActual<typeof import('@/router')>('@/router');

    for (const path of ['/', '/profile']) {
      const route = router.getRoutes().find((r) => r.path === path);
      const guards = ([] as unknown[]).concat(route?.beforeEnter ?? []);

      // La route est bien protégée par la garde…
      expect(guards).toContain(isAuthenticatedGuard);
    }

    // …et la garde redirige quand le store n'a pas d'utilisateur
    expect(useUser().currentUser).toBeNull();
    expect(isAuthenticatedGuard()).toBe('/login');
  });

  test("AUTH-U05 : après logout(), currentUser vaut null et sessionStorage ne contient plus l'utilisateur", async () => {
    const store = useUser();
    store.currentUser = USER;
    await nextTick();

    // Point de départ : l'utilisateur est bien enregistré dans le sessionStorage
    expect(sessionStorage.getItem(STORAGE_KEY)).toContain(USER.email);

    await store.logout();
    await nextTick();

    expect(store.currentUser).toBeNull();
    const stored = sessionStorage.getItem(STORAGE_KEY) ?? '';
    expect(stored).not.toContain(USER.email);
    expect(JSON.parse(stored || '{}').currentUser ?? null).toBeNull();
  });
});
