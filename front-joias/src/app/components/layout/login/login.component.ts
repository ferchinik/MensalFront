import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Login } from '../../../models/login';
import { FormsModule } from '@angular/forms';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { AuthService } from '../../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    MdbFormsModule,
    CommonModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginData: Login = new Login();
  roteador = inject(Router);
  authService = inject(AuthService);
  loading = false;
  errorMessage: string | null = null;
  currentYear: number = new Date().getFullYear();

  constructor() {
    // Se o usuário já estiver logado ao tentar acessar /login, redirecione para o admin
    if (this.authService.isLoggedIn()) {
      this.roteador.navigate(['/admin']);
    }
  }

  logar() {
    if (!this.loginData.username || !this.loginData.password) {
      Swal.fire('Erro', 'Usuário e senha são obrigatórios!', 'error');
      return;
    }
    this.loading = true;
    this.errorMessage = null;

    this.authService.login(this.loginData).subscribe({
      next: (usuarioLogado) => {
        this.loading = false;
        this.gerarToast().fire({ icon: 'success', title: `Bem-vindo, ${usuarioLogado.nomeCompleto}!` });
        this.roteador.navigate(['/admin/dashboard']); // Ou rota inicial do admin, ex: 'admin/dashboard'
      },
      error: (err) => {
        this.loading = false;
        // A mensagem de erro já é tratada e retornada pelo handleError do AuthService
        this.errorMessage = err.message || 'Usuário ou senha inválidos!'; // Garante que errorMessage seja string ou null

        // Correção para a chamada Swal.fire:
        // Garante que a propriedade 'text' receba 'string | undefined'
        Swal.fire({
          icon: 'error',
          title: 'Erro no Login',
          text: this.errorMessage ? this.errorMessage : undefined,
        });
      }
    });
  }

  gerarToast() {
    return Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      }
    });
  }
}