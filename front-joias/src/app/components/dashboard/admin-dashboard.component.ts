import { Component, OnInit, inject } from '@angular/core';
import { NgxEchartsModule } from 'ngx-echarts';
import { CommonModule } from '@angular/common';
import { KeycloakService } from 'keycloak-angular';

import { PedidoService } from '../../services/pedido.service';
import { JoiaService } from '../../services/joia.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, NgxEchartsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  private pedidoService = inject(PedidoService);
  private joiaService = inject(JoiaService);
  keycloakService = inject(KeycloakService);

  faturamentoTotal: number | null = null;
  pedidosChartOptions: any;
  joiasPorCategoriaChartOptions: any;
  faturamentoChartOptions: any;

  ngOnInit(): void {
    this.carregarDadosPedidos();
    this.carregarDadosJoiasPorCategoria();
    if (this.hasRole('ADMIN')) {
      this.carregarDadosFaturamento();
    }
  }

  hasRole(role: string): boolean {
    return this.keycloakService.getUserRoles().includes(role);
  }

  carregarDadosPedidos() {
    this.pedidoService.findAll().subscribe({
      next: pedidos => {
        const contagemClientes: { [nome: string]: number } = {};
        pedidos.forEach(pedido => {
          const nomeCliente = pedido.cliente?.nome || 'Cliente Desconhecido';
          contagemClientes[nomeCliente] = (contagemClientes[nomeCliente] || 0) + 1;
        });

        if (Object.keys(contagemClientes).length === 0) {
          this.pedidosChartOptions = {
            title: { text: 'Nenhum pedido encontrado para exibir.' },
            xAxis: { type: 'category', data: [] },
            yAxis: { type: 'value' },
            series: [{ type: 'bar', data: [] }]
          };
        } else {
          this.pedidosChartOptions = {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { data: ['Qtd. Pedidos'] },
            xAxis: { type: 'category', data: Object.keys(contagemClientes) },
            yAxis: { type: 'value', minInterval: 1 },
            series: [{
              name: 'Qtd. Pedidos',
              type: 'bar',
              data: Object.values(contagemClientes),
              itemStyle: { color: '#ff69b4' }
            }]
          };
        }
      },
      error: err => {
        console.error('Erro ao carregar dados dos pedidos:', err);
        this.pedidosChartOptions = {
          title: { text: 'Erro ao carregar dados dos pedidos' },
        };
      }
    });
  }

  carregarDadosJoiasPorCategoria() {
    this.joiaService.findAll().subscribe(joias => {
      const contagemCategorias: { [nome: string]: number } = {};
      joias.forEach(joia => {
        const nomeCategoria = joia.categoria?.nome || 'Sem Categoria';
        contagemCategorias[nomeCategoria] = (contagemCategorias[nomeCategoria] || 0) + 1;
      });

      this.joiasPorCategoriaChartOptions = {
        tooltip: { trigger: 'item' },
        legend: { top: '5%', left: 'center' },
        series: [{
          name: 'Joias por Categoria',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
          label: { show: false, position: 'center' },
          emphasis: { label: { show: true, fontSize: '20', fontWeight: 'bold' } },
          labelLine: { show: false },
          data: Object.entries(contagemCategorias).map(([key, value]) => ({ value: value, name: key }))
        }]
      };
    });
  }

  carregarDadosFaturamento() {
    this.pedidoService.getFaturamentoTotal().subscribe({
      next: (data) => {
        this.faturamentoTotal = data.valorTotal;
        this.faturamentoChartOptions = {
          series: [
            {
              type: 'gauge',
              detail: { formatter: '{value} BRL' },
              data: [{ value: this.faturamentoTotal ? this.faturamentoTotal : 0, name: 'Faturamento Total' }]
            }
          ]
        };
      },
      error: (err) => {
        console.error('Erro ao carregar dados de faturamento:', err);
      }
    });
  }
}