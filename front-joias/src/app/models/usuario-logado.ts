export interface UsuarioLogado {
    id: number;
    username: string;
    nomeCompleto: string;
    token: string;
    roles: string[];
  }