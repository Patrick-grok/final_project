import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TaskFilter = 'all' | 'active' | 'done' | 'favorites';

interface FavoritesStore {
  favoriteIds: number[];
  filter: TaskFilter;
  toggleFavorite: (id: number) => void;
  removeFavorite: (id: number) => void;
  clearFavorites: () => void;
  setFilter: (filter: TaskFilter) => void;
}

// хранилище не связанных с авторизацией сохраняется в localStorage
export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set) => ({
      favoriteIds: [],
      filter: 'all',
      toggleFavorite: (id) =>
        set((s) => ({
          favoriteIds: s.favoriteIds.includes(id)
            ? s.favoriteIds.filter((f) => f !== id)
            : [...s.favoriteIds, id],
        })),
      removeFavorite: (id) => set((s) => ({ favoriteIds: s.favoriteIds.filter((f) => f !== id) })),
      clearFavorites: () => set({ favoriteIds: [] }),
      setFilter: (filter) => set({ filter }),
    }),
    { name: 'favorites-storage' },
  ),
);
