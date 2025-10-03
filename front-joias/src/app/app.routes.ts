import { Routes } from '@angular/router';
import { LoginComponent } from './components/layout/login/login.component';
import { PrincipalComponent } from './components/layout/principal/principal.component';
import { AdminDashboardComponent } from './components/dashboard/admin-dashboard.component';
import { CategoriasListComponent } from './components/categorias/categorias-list/categorias-list.component';
import { ClientesListComponent } from './components/clientes/clientes-list/clientes-list.component';
import { FornecedoresListComponent } from './components/fornecedores/fornecedores-list/fornecedores-list.component';
import { JoiasListComponent } from './components/joias/joias-list/joias-list.component';
import { PedidosListComponent } from './components/pedidos/pedidos-list/pedidos-list.component';
import { authGuard } from './guards/auth.guard'; // Guard para proteger rotas autenticadas
import { loginGuard } from './guards/login.guard'; // Importar o novo guard

export const routes: Routes = [
  { path: "", redirectTo: "login", pathMatch: 'full' },
  // Aplicar o novo guard à rota de login
  { path: "login", component: LoginComponent, canActivate: [loginGuard] },
  {
    path: "admin",
    component: PrincipalComponent,
    canActivate: [authGuard], // Aplicar o guard à rota principal do admin
    children: [
      { path: "", redirectTo: "pedidos", pathMatch: 'full' },
      {
        path: "dashboard",
        component: AdminDashboardComponent,
        canActivate: [authGuard],
        data: { expectedRoles: ['ROLE_ADMIN'] }
      },
      {
        path: "categorias",
        component: CategoriasListComponent,
        canActivate: [authGuard],
        data: { expectedRoles: ['ROLE_ADMIN', 'ROLE_USER'] }
      },
      {
        path: "clientes",
        component: ClientesListComponent,
        canActivate: [authGuard],
        data: { expectedRoles: ['ROLE_ADMIN', 'ROLE_USER'] }
      },
      {
        path: "fornecedores",
        component: FornecedoresListComponent,
        canActivate: [authGuard],
        data: { expectedRoles: ['ROLE_ADMIN'] }
      },
      {
        path: "joias",
        component: JoiasListComponent,
        canActivate: [authGuard],
        data: { expectedRoles: ['ROLE_ADMIN', 'ROLE_USER'] }
      },
      {
        path: "pedidos",
        component: PedidosListComponent,
        canActivate: [authGuard],
        data: { expectedRoles: ['ROLE_ADMIN', 'ROLE_USER'] }
      },
    ]
  },
  { path: '**', redirectTo: 'login' }
];