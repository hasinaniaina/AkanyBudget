export interface DropdownMenu {
  menu: string;
  id?: string;
  submenu?: {
    menu: string;
    id: string;
  }[];
}
