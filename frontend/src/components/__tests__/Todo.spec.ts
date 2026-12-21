import { beforeEach, describe, expect, test, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';

import TodoAdd from '../TodoAdd.vue';
import TodoList from '../TodoList.vue';
import { useTodo } from '@/shared/stores';

// Pas de backend : le store des todos est remplacé par un faux.
// TodoList utilise storeToRefs, il faut donc un vrai store Pinia, mais ses actions sont des vi.fn()
const { createTodo, fetchAllTodo, updateTodo, deleteTodo } = vi.hoisted(() => ({
  createTodo: vi.fn(),
  fetchAllTodo: vi.fn(),
  updateTodo: vi.fn(),
  deleteTodo: vi.fn()
}));
vi.mock('@/shared/stores', async () => {
  const { defineStore } = await import('pinia');
  return {
    useTodo: defineStore('todo', {
      state: () => ({ allTodo: null as unknown[] | null, loaded: false }),
      actions: { createTodo, fetchAllTodo, updateTodo, deleteTodo }
    })
  };
});

const REQUIRED = 'Vous devez renseigner ce champ';

describe('Plans 4 et 5 – Ajout et gestion des todos (composants TodoAdd et TodoList)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
  });

  describe('TodoAdd', () => {
    let wrapper: VueWrapper;

    const input = () => wrapper.get('input[name="text"]');

    // Message d'erreur affiché sous le champ ('' s'il n'y en a pas)
    const errorOf = () => input().element.parentElement?.querySelector('p')?.textContent?.trim() ?? '';

    // vee-validate attend quelques ms avant de valider : flushPromises seul ne suffit pas,
    // on attend donc avec vi.waitFor
    const submit = async () => {
      await wrapper.get('form').trigger('submit');
      await flushPromises();
    };

    beforeEach(() => {
      createTodo.mockResolvedValue(undefined);
      wrapper = mount(TodoAdd);
    });

    test('AJ-U05 : formulaire vide → message "Vous devez renseigner ce champ"', async () => {
      await submit();

      await vi.waitFor(() => expect(errorOf()).toBe(REQUIRED));
      expect(createTodo).not.toHaveBeenCalled();
    });

    test('AJ-U06 : après un ajout réussi → le champ est vidé', async () => {
      await input().setValue('Acheter du pain');
      await flushPromises();
      await submit();

      // Point de départ : la tâche a bien été envoyée au store
      await vi.waitFor(() => expect(createTodo).toHaveBeenCalledWith({ text: 'Acheter du pain' }));
      await flushPromises();
      expect((input().element as HTMLInputElement).value).toBe('');
    });
  });

  describe('TodoList', () => {
    test('GT-U08 : liste vide → le texte "Aucune tâche" s\'affiche', async () => {
      // Le faux fetchAllTodo simule une réponse vide du serveur
      fetchAllTodo.mockImplementation(function (this: ReturnType<typeof useTodo>) {
        this.allTodo = [];
        this.loaded = true;
      });

      const wrapper = mount(TodoList);
      await flushPromises();

      expect(fetchAllTodo).toHaveBeenCalled();
      expect(wrapper.text()).toContain('Aucune tâche');
    });
  });
});
