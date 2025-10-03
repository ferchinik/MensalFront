import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';

export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    // Se não estiver logado, redireciona para a página de login
    Swal.fire({
      icon: 'warning',
      title: 'Acesso Necessário',
      text: 'Você precisa estar logado para acessar esta página.',
      timer: 3000,
      showConfirmButton: false
    });
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }

  // Se estiver logado, verifica as roles necessárias
  const expectedRoles = route.data['expectedRoles'] as Array<string>;
  if (expectedRoles && expectedRoles.length > 0) {
    const userRoles = authService.getRoles();
    const hasRequiredRole = expectedRoles.some(role => userRoles.includes(role));
    if (hasRequiredRole) {
      return true; // Usuário tem a role necessária
    } else {
      // Usuário não tem a role necessária
      Swal.fire({
        icon: 'error',
        title: 'Acesso Negado',
        text: 'Você não tem permissão para acessar esta página.',
        timer: 3000,
        showConfirmButton: false
      });
      router.navigate(['/admin']); // Redireciona para a página inicial do admin
      return false;
    }
  }
  
  return true; // Usuário está logado e a rota não exige roles específicas
};