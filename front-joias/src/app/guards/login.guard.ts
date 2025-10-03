import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const loginGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Verifica se o usuário já está logado
  if (authService.isLoggedIn()) {
    // Se estiver logado, redireciona para a página principal do admin
    router.navigate(['/admin']);
    // Retorna 'false' para cancelar a navegação para a página de login
    return false;
  }

  // Se não estiver logado, permite o acesso à página de login
  return true;
};