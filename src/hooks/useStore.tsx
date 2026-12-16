import { create } from "zustand";

type OperationType = "spent" | "transfert" | "income";
type FilterOperationType = OperationType | "all";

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

  operationType: FilterOperationType;
  setOperationType: (type: FilterOperationType) => void;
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

  operationType: "all",
  setOperationType: (type) => set({ operationType: type }),
}));
