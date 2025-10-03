import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MdbCollapseModule } from 'mdb-angular-ui-kit/collapse';
import { AuthService } from '../../../services/auth.service'; // Importar AuthService
import { CommonModule } from '@angular/common'; // Importar CommonModule para *ngIf

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [MdbCollapseModule, RouterLink, RouterLinkActive, CommonModule], // Adicionar CommonModule
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss']
})
export class MenuComponent {
  authService = inject(AuthService); // Injetar AuthService
  router = inject(Router);

  constructor() {}

  // Método para verificar se o usuário tem uma role específica
  hasRole(role: string): boolean {
    return this.authService.hasRole(role);
  }

  // Método para verificar se o usuário está logado
  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  logout(): void {
    this.authService.logout();
  }
}