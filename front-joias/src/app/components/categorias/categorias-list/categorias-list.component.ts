import { Component, EventEmitter, inject, Input, Output, TemplateRef, ViewChild, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { MdbModalModule, MdbModalRef, MdbModalService } from 'mdb-angular-ui-kit/modal';
import { Categoria } from '../../../models/categoria';
import { CategoriaService } from '../../../services/categoria.service';
import { CategoriasFormComponent } from '../categorias-form/categorias-form.component';
import { KeycloakService } from 'keycloak-angular'; // Importação do Keycloak
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-categorias-list',
    standalone: true,
    imports: [FormsModule, MdbModalModule, CategoriasFormComponent, CommonModule],
    templateUrl: './categorias-list.component.html',
    styleUrls: ['./categorias-list.component.scss']
})
export class CategoriasListComponent implements OnInit {
    lista: Categoria[] = [];
    categoriaEdit: Categoria = new Categoria();
    termoPesquisa: string = "";

    @Input() modoModal: boolean = false;
    @Output() meuEvento = new EventEmitter<Categoria>();

    // Injeção dos serviços
    categoriaService = inject(CategoriaService);
    keycloakService = inject(KeycloakService);
    modalService = inject(MdbModalService);

    @ViewChild("modalCategoriaForm") modalCategoriaForm!: TemplateRef<any>;
    modalRef!: MdbModalRef<any>;

    constructor() {}

    ngOnInit(): void {
        this.findAll();
    }

    // Verifica se o usuário tem a função necessária
    hasRole(role: string): boolean {
      const userRoles = this.keycloakService.getUserRoles();
      // Permite tanto ADMIN quanto VENDEDOR para gerenciar categorias
      if (role === 'ADMIN' || role === 'VENDEDOR') {
        return userRoles.includes('ADMIN') || userRoles.includes('VENDEDOR');
      }
      return userRoles.includes(role);
    }

    findAll(showConfirmation: boolean = false) {
        this.categoriaService.findAll().subscribe({
            next: (listaRetornada) => {
                this.lista = listaRetornada;
                if (showConfirmation) {
                    Swal.fire({ toast: true, position: 'top-end', icon: 'info', title: 'Filtros limpos. Lista completa carregada.', showConfirmButton: false, timer: 2000 });
                }
            },
            error: (erro) => {
                Swal.fire({
                    icon: 'error',
                    title: 'Erro ao buscar categorias',
                    text: erro.error?.message || erro.error || 'Ocorreu um erro inesperado.'
                });
            }
        });
    }

    pesquisar() {
        if (this.termoPesquisa && this.termoPesquisa.trim().length > 0) {
            this.categoriaService.findByNomeContaining(this.termoPesquisa.trim()).subscribe({
                next: (listaFiltrada) => { this.lista = listaFiltrada; },
                error: (erro) => {
                    Swal.fire({ icon: 'error', title: 'Erro ao pesquisar', text: erro.error?.message });
                }
            });
        } else {
            this.findAll();
        }
    }

    limparPesquisa() {
        this.termoPesquisa = "";
        this.findAll(true);
    }

    ordenarAZ() {
        this.categoriaService.findAllByOrderByNomeAsc().subscribe({
            next: (listaOrdenada) => { this.lista = listaOrdenada; },
            error: (erro) => {
                Swal.fire({ icon: 'error', title: 'Erro ao ordenar', text: erro.error?.message });
            }
        });
    }

    new() {
        this.categoriaEdit = new Categoria();
        this.modalRef = this.modalService.open(this.modalCategoriaForm, { 
            modalClass: 'modal-dialog-centered',
            ignoreBackdropClick: true,
            keyboard: false
        });
    }

    edit(categoria: Categoria) {
        this.categoriaEdit = Object.assign({}, categoria);
        this.modalRef = this.modalService.open(this.modalCategoriaForm, { 
            modalClass: 'modal-dialog-centered',
            ignoreBackdropClick: true,
            keyboard: false
        });
    }

    delete(categoria: Categoria) {
        Swal.fire({
            title: `Confirmar exclusão de "${categoria.nome}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonText: 'Cancelar',
            confirmButtonText: 'Sim, excluir!'
        }).then((result) => {
            if (result.isConfirmed) {
                this.categoriaService.delete(categoria.id).subscribe({
                    next: (mensagem) => {
                        this.onFormSubmit(mensagem);
                    },
                    error: (erro) => {
                        Swal.fire({ icon: 'error', title: 'Erro ao excluir', text: erro.error?.message });
                    }
                });
            }
        });
    }

    onFormSubmit(mensagem: string) {
        this.modalRef?.close();
        this.findAll();
        Swal.fire({ 
            toast: true, 
            position: 'top-end', 
            icon: 'success', 
            title: mensagem, 
            showConfirmButton: false, 
            timer: 2000 
        });
    }

    retornoForm(mensagem: string) {
        this.onFormSubmit(mensagem);
    }

    selecionar(categoria: Categoria) {
        if (this.modoModal) {
            this.meuEvento.emit(categoria);
        }
    }
}