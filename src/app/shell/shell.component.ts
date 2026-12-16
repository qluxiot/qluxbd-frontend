import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
  IonRouterOutlet,
  IonSplitPane,
} from '@ionic/angular';

import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-shell',
  templateUrl: 'shell.component.html',
  styleUrl: 'shell.component.scss',
  imports: [
    RouterLink,
    RouterLinkActive,
    IonContent,
    IonItem,
    IonLabel,
    IonList,
    IonMenu,
    IonMenuToggle,
    IonRouterOutlet,
    IonSplitPane,
  ],
})
export class ShellComponent {
  auth = inject(AuthService);
}
