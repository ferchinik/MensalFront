import { Component, OnInit, inject } from '@angular/core';
import { NgxEchartsModule } from 'ngx-echarts';
import { CommonModule } from '@angular/common';

import { PedidoService } from '../../services/pedido.service';
import { AuthService } from '../../services/auth.service'
import { JoiaService } from '../../services/joia.service';
import { ClienteService } from '../../services/cliente.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, NgxEchartsModule], // NgxEchartsModule importado aqui para standalone
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  private pedidoService = inject(PedidoService); //
  private joiaService = inject(JoiaService); //
  private clienteService = inject(ClienteService); //

  authService = inject(AuthService)

  faturamentoTotal: number | null = null;
  faturamentoChartOptions: any;

  // Opções para os gráficos
  pedidosChartOptions: any;
  joiasPorCategoriaChartOptions: any;
  // Adicione mais conforme necessário

  constructor() { }

  ngOnInit(): void {
    this.carregarDadosPedidos();
    this.carregarDadosJoiasPorCategoria();
    // Chame outros métodos para carregar dados de outros gráficos

    if (this.authService.hasRole('ROLE_ADMIN')) {
      this.carregarDadosFaturamento();
    }
  }

  carregarDadosPedidos() {
    this.pedidoService.findAll().subscribe({
      next: pedidos => {
        console.log('Pedidos recebidos:', pedidos);
        const contagemClientes: { [nome: string]: number } = {};
        pedidos.forEach(pedido => {
          const nomeCliente = pedido.cliente?.nome || 'Cliente Desconhecido';
          contagemClientes[nomeCliente] = (contagemClientes[nomeCliente] || 0) + 1;
        });
        console.log('Dados para gráfico de pedidos:', Object.keys(contagemClientes), Object.values(contagemClientes));

        if (Object.keys(contagemClientes).length === 0) {
          this.pedidosChartOptions = {
            title: { text: 'Nenhum pedido encontrado para exibir.' },
            xAxis: { type: 'category', data: [] },
            yAxis: { type: 'value' },
            series: [{ type: 'bar', data: [] }]
          };
        } else {
          this.pedidosChartOptions = {
            tooltip: {
              trigger: 'axis',
              axisPointer: {
                type: 'shadow'
              }
            },
            legend: {
              data: ['Qtd. Pedidos']
            },
            xAxis: {
              type: 'category',
              data: Object.keys(contagemClientes)
            },
            yAxis: {
              type: 'value',
              minInterval: 1, // Garante que o intervalo mínimo seja 
              // Opcional: Se quiser forçar o número de divisões para tentar obter inteiros
              // splitNumber: Math.max(...Object.values(contagemClientes)) < 5 ? Math.max(...Object.values(contagemClientes)) : 5, // Ajuste conforme necessário
              // Opcional: Para garantir que comece em 0, se necessário, embora seja o padrão para 'value'
              // min: 0,
              // Opcional: Controlar explicitamente os ticks se 'minInterval' não for suficiente
              // interval: 1 // Força que cada tick seja um incremento de 1
            },
            series: [{
              name: 'Qtd. Pedidos',
              type: 'bar',
              data: Object.values(contagemClientes),
              itemStyle: { // Adicionando cor às barras para combinar com o tema
                color: '#ff69b4' // Cor rosa principal
              }
            }]
          };
        }
        console.log('Opções do gráfico de pedidos:', this.pedidosChartOptions);
      },
      error: err => {
        console.error('Erro ao carregar dados dos pedidos:', err);
        this.pedidosChartOptions = {
          title: { text: 'Erro ao carregar dados dos pedidos' },
          xAxis: { type: 'category', data: [] },
          yAxis: { type: 'value' },
          series: [{ type: 'bar', data: [] }]
        };
      }
    });
  }

  carregarDadosJoiasPorCategoria() {
    this.joiaService.findAll().subscribe(joias => { //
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
    // Chamar o serviço para buscar /api/dashboard/faturamento
    // Exemplo, supondo que o método está no pedidoService
    this.pedidoService.getFaturamentoTotal().subscribe({ // Você precisará criar este método no PedidoService do frontend
      next: (data) => { // Supondo que o DTO retorne { valorTotal: number }
        this.faturamentoTotal = data.valorTotal;

        // Opcional: Configurar gráfico para faturamento, se desejar
        this.faturamentoChartOptions = {
          tooltip: { trigger: 'item' },
          legend: { top: '5%', left: 'center', data: ['Faturamento Total'] },
          series: [
            {
              name: 'Faturamento',
              type: 'gauge', // Exemplo de gráfico de medidor
              progress: { show: true, width: 18 },
              axisLine: {
                lineStyle: { width: 18 }
              },
              axisTick: { show: false },
              splitLine: { length: 15, lineStyle: { width: 2, color: '#999' } },
              axisLabel: { distance: 25, color: '#999', fontSize: 10 }, // Reduzido para caber
              anchor: {
                show: true,
                showAbove: true,
                size: 25,
                itemStyle: { borderWidth: 10 }
              },
              title: { show: false },
              detail: {
                valueAnimation: true,
                fontSize: 20, // Reduzido
                offsetCenter: [0, '70%'],
                formatter: '{value} BRL' // Formata para Reais
              },
              data: [{ value: this.faturamentoTotal ? this.faturamentoTotal.toFixed(2) : 0, name: 'Faturamento Total' }]
            }
          ]
        };

      },
      error: (err) => {
        console.error('Erro ao carregar dados de faturamento:', err);
        // Tratar erro, talvez com um Swal
      }
    });
  }
}