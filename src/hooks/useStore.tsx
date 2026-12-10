import { create } from "zustand";

interface ModalState {
  isModalNewOperationOpen: boolean;

  isModalCategorieIconOpen: boolean;

  isModalOperationCategorieOpen: boolean;

  isModalOperationCompteOpen: boolean;
  openNewOperationModal: () => void;
  closeNewOperationModal: () => void;

  openCategorieIconModal: () => void;
  closeCategorieIconModal: () => void;

  openOperationCategorieModal: () => void;
  closeOperationSourceModal: () => void;

  refreshVersion: number;
  refreshOperations: () => void;
}

export const useStore = create<ModalState>((set) => ({
  isModalNewOperationOpen: false,

  isModalCategorieIconOpen: false,

  isModalOperationCategorieOpen: false,

  isModalOperationCompteOpen: false,

  openNewOperationModal: () => set({ isModalNewOperationOpen: true }),
  closeNewOperationModal: () => set({ isModalNewOperationOpen: false }),

  openCategorieIconModal: () => set({ isModalCategorieIconOpen: true }),
  closeCategorieIconModal: () => set({ isModalCategorieIconOpen: false }),

  openOperationCategorieModal: () =>
    set({ isModalOperationCategorieOpen: true }),
  closeOperationSourceModal: () => set({ isModalOperationCompteOpen: true }),

  refreshVersion: 0,
  refreshOperations: () =>
    set((state) => ({ refreshVersion: state.refreshVersion + 1 })),
}));
