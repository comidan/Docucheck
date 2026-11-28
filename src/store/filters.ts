import { create } from 'zustand';
import type { TipoDocumento, Esito } from '@/lib/types';

interface FilterState {
  periodo: string | null;
  tipo: TipoDocumento | null;
  esito: Esito | null;
  searchQuery: string;
  setPeriodo: (periodo: string | null) => void;
  setTipo: (tipo: TipoDocumento | null) => void;
  setEsito: (esito: Esito | null) => void;
  setSearchQuery: (query: string) => void;
  reset: () => void;
}

const useFilterStore = create<FilterState>((set) => ({
  periodo: null,
  tipo: null,
  esito: null,
  searchQuery: '',
  setPeriodo: (periodo) => set({ periodo }),
  setTipo: (tipo) => set({ tipo }),
  setEsito: (esito) => set({ esito }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  reset: () =>
    set({
      periodo: null,
      tipo: null,
      esito: null,
      searchQuery: '',
    }),
}));

export default useFilterStore;

// Made with Bob
