import { BaseComponent } from "./component";

export interface CPU extends BaseComponent {
  cores?: number;
  threads?: number;
  socket?: string;
}
