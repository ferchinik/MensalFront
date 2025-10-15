import { Component, EventEmitter, inject, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MdbModalModule, MdbModalRef, MdbModalService } from 'mdb-angular-ui-kit/modal';
import { KeycloakService } from 'keycloak-angular';
import { Pedido } from '../../../models/pedido';
import { PedidoService } from '../../../services/pedido.service';
import { PedidosFormComponent } from '../pedidos-form/pedidos-form.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-pedidos-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MdbModalModule, PedidosFormComponent],
  templateUrl: './pedidos-list.component.html',
  styleUrls: ['./pedidos-list.component.scss']
})
export class PedidosListComponent implements OnInit {
  lista: Pedido[] = [];
  pedidoEdit: Pedido = new Pedido();

  filtroClienteNome: string = "";
  filtroDataInicio: string = "";
  filtroDataFim: string = "";

  @Input() modoModal: boolean = false;
  @Output() meuEvento = new EventEmitter<Pedido>();

  pedidoService = inject(PedidoService);
  keycloakService = inject(KeycloakService);
  modalService = inject(MdbModalService);

  @ViewChild("modalPedidoForm") modalPedidoForm!: TemplateRef<any>;
  modalRef!: MdbModalRef<any>;

  constructor() { }

  ngOnInit(): void {
    this.findAll();
  }

  hasRole(role: string): boolean {
    return this.keycloakService.getUserRoles().includes(role);
  }

  findAll(showConfirmation: boolean = false) {
    this.pedidoService.findAll().subscribe({
      next: (listaRetornada) => {
        this.lista = listaRetornada;
        if (showConfirmation) {
          Swal.fire({ toast: true, position: 'top-end', icon: 'info', title: 'Filtros limpos. Lista completa carregada.', showConfirmButton: false, timer: 2000 });
        }
      },
      error: (erro) => {
        console.error(erro);
        Swal.fire({
          icon: 'error',
          title: 'Erro ao buscar pedidos',
          text: erro.error?.message || erro.error || 'Ocorreu um erro inesperado.'
        });
      }
    });
  }

  aplicarFiltros() {
    if (this.filtroDataInicio && this.filtroDataFim) {
      this.pedidoService.findByDataPedidoBetween(this.filtroDataInicio, this.filtroDataFim).subscribe({
        next: (listaFiltrada) => { this.lista = listaFiltrada; },
        error: (erro) => { Swal.fire({ icon: 'error', title: 'Erro ao filtrar por data', text: erro.error || 'Erro desconhecido' }); }
      });
    } else if (this.filtroDataInicio) {
      this.pedidoService.findByDataPedido(this.filtroDataInicio).subscribe({
        next: (listaFiltrada) => { this.lista = listaFiltrada; },
        error: (erro) => { Swal.fire({ icon: 'error', title: 'Erro ao filtrar por data', text: erro.error || 'Erro desconhecido' }); }
      });
    } else if (this.filtroClienteNome.trim()) {
      this.pedidoService.findByClienteNomeContaining(this.filtroClienteNome.trim()).subscribe({
        next: (listaFiltrada) => { this.lista = listaFiltrada; },
        error: (erro) => { Swal.fire({ icon: 'error', title: 'Erro ao filtrar por nome do cliente', text: erro.error || 'Erro desconhecido' }); }
      });
    }
    else {
      this.findAll();
    }
  }

  limparFiltros() {
    this.filtroClienteNome = "";
    this.filtroDataInicio = "";
    this.filtroDataFim = "";
    this.findAll(true);
  }

  new() {
    this.pedidoEdit = new Pedido();
    this.modalRef = this.modalService.open(this.modalPedidoForm, { modalClass: 'modal-xl' });
  }

  edit(pedido: Pedido) {
    this.pedidoEdit = JSON.parse(JSON.stringify(pedido));
    if (!this.pedidoEdit.joias) {
      this.pedidoEdit.joias = [];
    }
    this.modalRef = this.modalService.open(this.modalPedidoForm, { modalClass: 'modal-xl' });
  }

  delete(pedido: Pedido) {
    Swal.fire({
      title: `Confirmar exclusão do Pedido #${pedido.id}?`,
      text: `Cliente: ${pedido.cliente?.nome}`,
      icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6', confirmButtonText: 'Sim, excluir!', cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.pedidoService.delete(pedido.id).subscribe({
          next: (mensagem) => {
            Swal.fire('Excluído!', mensagem, 'success');
            this.findAll();
          },
          error: (erro) => {
            console.error(erro);
            Swal.fire({
              icon: 'error',
              title: 'Erro ao excluir pedido',
              text: erro.error?.message || erro.error || 'Ocorreu um erro inesperado.'
            });
          }
        });
      }
    });
  }

  retornoForm(mensagem: string) {
    Swal.fire({
      icon: 'success',
      title: mensagem,
      showConfirmButton: false,
      timer: 1500
    });
    this.findAll();
    this.modalRef.close();
  }

  selecionar(pedido: Pedido) {
    if (this.modoModal) {
      this.meuEvento.emit(pedido);
    }
  }
}