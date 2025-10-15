import { Routes } from '@angular/router';
import { PrincipalComponent } from './components/layout/principal/principal.component';
import { AdminDashboardComponent } from './components/dashboard/admin-dashboard.component';
import { CategoriasListComponent } from './components/categorias/categorias-list/categorias-list.component';
import { ClientesListComponent } from './components/clientes/clientes-list/clientes-list.component';
import { FornecedoresListComponent } from './components/fornecedores/fornecedores-list/fornecedores-list.component';
import { JoiasListComponent } from './components/joias/joias-list/joias-list.component';
import { PedidosListComponent } from './components/pedidos/pedidos-list/pedidos-list.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: "", redirectTo: "admin", pathMatch: 'full' },
  {
    path: "admin",
    component: PrincipalComponent,
    canActivate: [AuthGuard],
    children: [
      { path: "", redirectTo: "dashboard", pathMatch: 'full' },
      {
        path: "dashboard",
        component: AdminDashboardComponent,
        canActivate: [AuthGuard],
        data: { expectedRoles: ['ADMIN', 'USER'] } // Corrigido
      },
      {
        path: "categorias",
        component: CategoriasListComponent,
        canActivate: [AuthGuard],
        data: { expectedRoles: ['ADMIN', 'USER'] } // Corrigido
      },
      {
        path: "clientes",
        component: ClientesListComponent,
        canActivate: [AuthGuard],
        data: { expectedRoles: ['ADMIN', 'USER'] } // Corrigido
      },
      {
        path: "fornecedores",
        component: FornecedoresListComponent,
        canActivate: [AuthGuard],
        data: { expectedRoles: ['ADMIN'] } // Corrigido
      },
      {
        path: "joias",
        component: JoiasListComponent,
        canActivate: [AuthGuard],
        data: { expectedRoles: ['ADMIN', 'USER'] } // Corrigido
      },
      {
        path: "pedidos",
        component: PedidosListComponent,
        canActivate: [AuthGuard],
        data: { expectedRoles: ['ADMIN', 'USER'] } // Corrigido
      },
    ]
  },
  { path: '**', redirectTo: 'admin' }
];