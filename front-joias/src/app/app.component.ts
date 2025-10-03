import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router'; // RouterOutlet para componentes standalone

@Component({
  selector: 'app-root',
  standalone: true, // Adicionar esta linha
  imports: [RouterOutlet], // Agora 'imports' é válido
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'] // Corrigido de 'styleUrl' para 'styleUrls' (array)
})
export class AppComponent {
  title = 'front-joias';
}