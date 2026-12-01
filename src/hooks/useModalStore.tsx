import { create } from "zustand";

interface ModalState {
  isModalNewOperationOpen: boolean;
  isModalCategorieIconOpen: boolean;
  openNewOperationModal: () => void;
  closeNewOperationModal: () => void;

  openCategorieIconModal: () => void;
  closeCategorieIconModal: () => void;
}

export const useModalStore = create<ModalState>((set) => ({
  isModalNewOperationOpen: false,
  isModalCategorieIconOpen: false,
  openNewOperationModal: () => set({ isModalNewOperationOpen: true }),
  closeNewOperationModal: () => set({ isModalNewOperationOpen: false }),

  openCategorieIconModal: () => set({ isModalCategorieIconOpen: true }),
  closeCategorieIconModal: () => set({ isModalCategorieIconOpen: false }),
}));
