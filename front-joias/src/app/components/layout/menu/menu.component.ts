import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MdbCollapseModule } from 'mdb-angular-ui-kit/collapse';
import { CommonModule } from '@angular/common';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [MdbCollapseModule, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss']
})
export class MenuComponent implements OnInit {
  keycloakService = inject(KeycloakService);

  public isLoggedIn = false;
  private userRoles: string[] = [];

  async ngOnInit() {
    this.isLoggedIn = await this.keycloakService.isLoggedIn();
    if (this.isLoggedIn) {
      this.userRoles = this.keycloakService.getUserRoles();
    }
  }

  hasRole(role: string): boolean {
    return this.userRoles.includes(role);
  }

  logout(): void {
    this.keycloakService.logout(window.location.origin);
  }

  login(): void {
    this.keycloakService.login();
  }
}