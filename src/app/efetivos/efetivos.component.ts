import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';

// --- INTERFACES ---

interface DadosEfetivos {
  credito: string;
  manutencao: string;
  calculo: string;
}

interface DadosAuxilioAlimentacao {
  creditoAlimentacao: string;
  creditoConsignatarias: string;
  
}

interface DadosExcel {
  dataExcel: string;
  origem: string; 
}

interface DadosRelatorio {
  efetivos: DadosEfetivos;
  auxilioAlimentacao: DadosAuxilioAlimentacao;
  dadosExcel: DadosExcel[];
  statusTxt: 'Pronto' | 'Processando' | 'Aguardando' | 'Erro';
  statusExcel: 'Pronto' | 'Processando' | 'Aguardando' | 'Erro';
  comparacao: {
    resultado: 'Aguardando' | 'Conforme' | 'Divergente';
    divergencias: string[];
  };
}

// --- COMPONENTE ---
@Component({
  selector: 'app-efetivos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './efetivos.component.html',
  styleUrls: ['./efetivos.component.css']
})
export class EfetivosComponent {

  // Armazena os índices de coluna do Excel mapeados dinamicamente
  private excelIndexMap: { [txtKey: string]: number } = {};

  // Mapa de tradução: Nome do Excel (Chave, SEM ACENTO) -> Nome da Etapa TXT (Valor, COM ACENTO)
  private readonly COMPARISON_MAP: { [excelName: string]: string } = {
    'DATA ACREDITACAO'                      : 'CRÉDITO', // CHAVE SEM ACENTO
    'DATA FINAL MANUTENCAO'                 : 'MANUTENÇÃO',
    'DATA EXECUCAO CALCULO'                 : 'CÁLCULO',
    'DATA CREDITO AUX ALIMENTACAO'          : 'CRÉDITO AUXÍLIO ALIMENTAÇÃO', // Corrigido: Removido ponto extra
    'DATA DE CREDITO CONSIG'                : 'CRÉDITO CONSIGNATÁRIAS', // Corrigido: Removido ponto final
  };

  // --- O RESTANTE DOS DADOS E MÉTODOS ---

  dadosParaExibir: DadosRelatorio = {
    efetivos: { credito: 'N/A', manutencao: 'N/A', calculo: 'N/A' },
    auxilioAlimentacao: { creditoAlimentacao: 'N/A', creditoConsignatarias: 'N/A' },
    dadosExcel: [],
    statusTxt: 'Aguardando',
    statusExcel: 'Aguardando',
    
    comparacao: {
        resultado: 'Aguardando',
        divergencias: []
    }
  };

  // --- MÉTODOS DE UPLOAD ---

  handleFileInput(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    this.dadosParaExibir.statusTxt = 'Processando'; 

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const textoDoArquivo = reader.result as string;
        this.processarTodoOArquivo(textoDoArquivo);
      } catch (e) {
        this.dadosParaExibir.statusTxt = 'Erro';
        console.error('Erro ao processar o arquivo TXT:', e);
      }
    };

    reader.readAsText(file, 'UTF-8');
  }
  
  handleExcelInput(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    this.dadosParaExibir.statusExcel = 'Processando'; 

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Usamos raw: true para obter o valor literal (string ou número)
        const excelJson: any[] = XLSX.utils.sheet_to_json(worksheet, { 
            header: 1, 
            raw: true
        }); 
        
        // Passa o array completo de dados brutos
        this.extrairDadosExcel(excelJson); 
        this.compararDados();
        
      } catch (e) {
        this.dadosParaExibir.statusExcel = 'Erro';
        console.error('Erro ao processar o arquivo Excel:', e);
      }
    };

    reader.readAsArrayBuffer(file);
  }

  // --- MÉTODOS DE PROCESSAMENTO DE DADOS ---

  private processarTodoOArquivo(texto: string) {
    const textoLimpo = texto.replace(/\u00A0/g, ' '); 
    
    const efetivos = this.extrairDadosEfetivos(textoLimpo);
    const auxilio = this.extrairDadosAuxilioAlimentacao(textoLimpo);
    
    let status: 'Pronto' | 'Erro' = 'Pronto';
    
    if (
        efetivos.credito === 'Não encontrado' || 
        efetivos.manutencao === 'Não encontrado' ||
        efetivos.calculo === 'Não encontrado'
    ) {
        status = 'Erro';
    }

    this.dadosParaExibir.efetivos = efetivos;
    this.dadosParaExibir.auxilioAlimentacao = auxilio;
    this.dadosParaExibir.statusTxt = status;
    
    this.compararDados();
  }
  
  /**
   * Função auxiliar para normalizar nomes de colunas (remove acentos, pontuação, espaços)
   */
  private normalizeExcelHeader(text: string): string {
    return String(text)
      .normalize('NFD') // Decomposição
      .replace(/[\u0300-\u036f]/g, "") // Remove acentos
      .replace(/[^A-Z0-9\s]/gi, '') // Remove pontuação/símbolos (exceto espaços e letras/números)
      .replace(/\s+/g, ' ') // Colapsa múltiplos espaços
      .toUpperCase()
      .trim();
  }

  /**
   * 7. Extrai dados do formato JSON do Excel (Abordagem Dinâmica e Horizontal).
   */
  private extrairDadosExcel(excelData: any[]) {
      
    // 1. ENCONTRA O CABEÇALHO E MATA OS INDICES
    let headerRow: string[] | undefined;
    let dataRowIndex = -1;
    
    // Procura o cabeçalho correto nas primeiras 10 linhas
    for (let i = 0; i < Math.min(excelData.length, 10); i++) {
        const currentRow = excelData[i];
        if (currentRow && currentRow.length > 0) {
            
            // Tenta mapear os cabeçalhos desta linha
            const tempMap: { [key: string]: number } = {};
            let matchCount = 0;
            
            // CORREÇÃO: Adicionando tipagem explícita (string, number)
            currentRow.forEach((colName: string, index: number) => {
                if (colName) {
                    const normalizedName = this.normalizeExcelHeader(colName);
                    
                    // DEBUG: Log para inspecionar a normalização
                    if (this.COMPARISON_MAP[normalizedName] === 'CRÉDITO AUXÍLIO ALIMENTAÇÃO') {
                        console.log(`DEBUG NOME LIDO: "${colName}" -> NORMALIZADO: "${normalizedName}"`);
                    }

                    if (this.COMPARISON_MAP[normalizedName]) {
                        tempMap[normalizedName] = index;
                        matchCount++;
                    }
                }
            });
            
            // Se encontrar pelo menos 3 colunas de interesse, consideramos esta a linha de cabeçalho
            if (matchCount >= 3) {
                headerRow = currentRow;
                this.excelIndexMap = tempMap;
                dataRowIndex = i + 1; // A linha de dados é a próxima
                break;
            }
        }
    }

    // Se não encontrou o cabeçalho ou a linha de dados é inválida
    if (!headerRow || dataRowIndex >= excelData.length || !excelData[dataRowIndex]) {
        console.error("ERRO CRÍTICO: Não foi possível identificar o cabeçalho ou a linha de dados no Excel.");
        this.dadosParaExibir.statusExcel = 'Erro';
        this.dadosParaExibir.dadosExcel = [];
        return;
    }
    
    const dadosRow = excelData[dataRowIndex];

    console.log('--- EXCEL MAPPING DEBUG ---');
    console.log('Índices de Coluna encontrados (Nome Normalizado => Índice):', this.excelIndexMap); 
    console.log('Primeira Linha de Dados Lida:', dadosRow);

    const dadosTemporarios: DadosExcel[] = [];
    let encontrouTodasAsColunas = true;

    // 3. Extrai as datas usando o mapa de índices (Baseado no COMPARISON_MAP)
    for (const excelKey in this.COMPARISON_MAP) {
        const columnIndex = this.excelIndexMap[excelKey];
        
        if (columnIndex === undefined) {
            console.warn(`[ERRO MAPA] Coluna obrigatória "${excelKey}" NÃO foi encontrada no Excel.`); 
            encontrouTodasAsColunas = false;
            continue;
        }

        const valor = dadosRow[columnIndex]; 
        
        if (valor) {
            dadosTemporarios.push({
                origem: excelKey,
                dataExcel: this.formatarDataExcel(valor)
            });
        } else {
             dadosTemporarios.push({
                origem: excelKey,
                dataExcel: 'N/A' // Se a célula estiver vazia
            });
        }
    }
    
    this.dadosParaExibir.dadosExcel = dadosTemporarios;

    console.log(`Colunas obrigatórias encontradas: ${dadosTemporarios.length} de ${Object.keys(this.COMPARISON_MAP).length}`);

    // Se encontramos todos os dados, o status é Pronto
    this.dadosParaExibir.statusExcel = (dadosTemporarios.length === 5) && encontrouTodasAsColunas ? 'Pronto' : 'Erro'; 
  }


  // --- MÉTODOS AUXILIARES TXT ---

  private extrairDadosEfetivos(texto: string): DadosEfetivos {
    const dados: DadosEfetivos = { credito: 'Não encontrado', manutencao: 'Não encontrado', calculo: 'Não encontrado' };
    const regexBlocoEfetivos = /(FOLHAS: EFETIVOS\/CARGOS EM COMISSÃO[\s\S]*?)(?=FOLHA CRES|$)/i;
    const matchBloco = texto.match(regexBlocoEfetivos);
    const blocoDeBusca = matchBloco && matchBloco[0] ? matchBloco[0] : texto;
    const regexCredito = /\s*CRÉDITO\s*(\d{2}\/\d{2}\/\d{4})/i;
    const regexManutencao = /\s*MANUTENÇÃO\s*(\d{2}\/\d{2}\/\d{4})/i;
    const regexCalculo = /\s*CÁLCULO\s*(\d{2}\/\d{2}\/\d{4})/i;
    dados.credito = this.extrairValorDaEtapa(blocoDeBusca, regexCredito);
    dados.manutencao = this.extrairValorDaEtapa(blocoDeBusca, regexManutencao);
    dados.calculo = this.extrairValorDaEtapa(blocoDeBusca, regexCalculo);
    return dados;
  }
  
  private extrairDadosAuxilioAlimentacao(texto: string): DadosAuxilioAlimentacao {
    const dados: DadosAuxilioAlimentacao = { creditoAlimentacao: 'Não encontrado', creditoConsignatarias: 'Não encontrado' };
    const regexBlocoAuxilio = /(FOLHA AUXÍLIO ALIMENTAÇÃO[\s\S]*?)(?=\n\s*O prazo para digitação|$)/i;
    const matchBloco = texto.match(regexBlocoAuxilio);
    const blocoDeBusca = matchBloco && matchBloco[0] ? matchBloco[0] : texto;
    const regexCreditoAlimentacao = /\s*CRÉDITO AUXÍLIO ALIMENTAÇÃO\s*(\d{2}\/\d{2}\/\d{4})/i;
    const regexCreditoConsignatarias = /\s*CRÉDITO CONSIGNATÁRIAS\s*(\d{2}\/\d{2}\/\d{4})/i;
    dados.creditoAlimentacao = this.extrairValorDaEtapa(blocoDeBusca, regexCreditoAlimentacao);
    dados.creditoConsignatarias = this.extrairValorDaEtapa(blocoDeBusca, regexCreditoConsignatarias);
    return dados;
  }

  private extrairValorDaEtapa(bloco: string, regex: RegExp): string {
    const match = bloco.match(regex);
    return match && match[1] ? match[1].trim() : 'Não encontrado';
  }
  
  /**
   * 8. Função auxiliar para formatar datas lidas do Excel.
   * CORRIGIDA: Mais tolerante a diferentes formatos de data string.
   */
  private formatarDataExcel(valor: any): string {
    if (valor === undefined || valor === null || valor === '') {
        return 'N/A';
    }
    
    if (typeof valor === 'number') {
        try {
            // Tenta usar a função de utilidade da biblioteca XLSX para converter números de série
            const dataObj = XLSX.SSF.parse_date_code(valor, { date1904: false });
            
            if (!dataObj || dataObj.y < 1900) {
                return 'N/A (Num Inválido)';
            }
            
            const data = new Date(dataObj.y, dataObj.m - 1, dataObj.d);
            
            return `${data.getDate().toString().padStart(2, '0')}/${(data.getMonth() + 1).toString().padStart(2, '0')}/${data.getFullYear()}`;
            
        } catch (e) {
            return 'N/A (Erro Num)';
        }
    }
    
    if (typeof valor === 'string') {
        let dataLimpa = valor.trim();
        
        // Padroniza separadores de data (ponto e hífen para barra)
        dataLimpa = dataLimpa.replace(/[-\.]/g, '/');

        // 1. Tenta buscar o formato DD/MM/AAAA
        if (dataLimpa.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
            return dataLimpa;
        }
        
        // 2. Tenta buscar o formato YYYY/MM/DD e reverter (comum em exportações)
        if (dataLimpa.match(/^\d{4}\/\d{2}\/\d{2}$/)) {
            const parts = dataLimpa.split('/');
            if (parts.length === 3) {
                return `${parts[2]}/${parts[1]}/${parts[0]}`;
            }
        }
    }
    
    return 'N/A (Outro)';
  }


  private compararDados() {
    if (this.dadosParaExibir.statusTxt !== 'Pronto' || this.dadosParaExibir.statusExcel !== 'Pronto') {
        this.dadosParaExibir.comparacao.resultado = 'Aguardando';
        this.dadosParaExibir.comparacao.divergencias = [];
        return;
    }
    
    const divergencias: string[] = [];
    const { efetivos: txtEfetivos, auxilioAlimentacao: txtAuxilio, dadosExcel: excel } = this.dadosParaExibir;
    
    const datasTxt: { [key: string]: string } = {
        'CRÉDITO': txtEfetivos.credito,
        'MANUTENÇÃO': txtEfetivos.manutencao,
        'CÁLCULO': txtEfetivos.calculo,
        'CRÉDITO AUXÍLIO ALIMENTAÇÃO': txtAuxilio.creditoAlimentacao,
        'CRÉDITO CONSIGNATÁRIAS': txtAuxilio.creditoConsignatarias
    };
    
    let encontrouDivergencia = false;
    
    for (const itemExcel of excel) {
        const excelEtapaNome = itemExcel.origem; 
        const dataExcel = itemExcel.dataExcel;   
        
        const txtKey = this.COMPARISON_MAP[excelEtapaNome];
        
        if (!txtKey) {
            continue; 
        }
        
        const dataTxt = datasTxt[txtKey]; 
        
        if (dataTxt === 'Não encontrado') {
             divergencias.push(`Etapa TXT "${txtKey}" falhou na extração. Excel: ${dataExcel}`);
             encontrouDivergencia = true;
             continue;
        }
        
        // Se a data do Excel não foi formatada (N/A ou Erro), registra divergência
        if (dataExcel.startsWith('N/A')) {
             divergencias.push(`DIVERGÊNCIA na etapa "${txtKey}": TXT (${dataTxt}) ≠ Excel (Formato Inválido)`);
             encontrouDivergencia = true;
             continue;
        }

        if (dataTxt !== dataExcel) {
             divergencias.push(`DIVERGÊNCIA na etapa "${txtKey}": TXT (${dataTxt}) ≠ Excel (${dataExcel})`);
             encontrouDivergencia = true;
        }
    }
    
    this.dadosParaExibir.comparacao.divergencias = divergencias;
    this.dadosParaExibir.comparacao.resultado = encontrouDivergencia ? 'Divergente' : 'Conforme';
  }

  public buscarDataExcel(txtKey: string): string {
    const excelKey = Object.keys(this.COMPARISON_MAP).find(key => this.COMPARISON_MAP[key] === txtKey);

    if (!excelKey) {
        return 'N/A (Mapa)';
    }
    
    const itemExcel = this.dadosParaExibir.dadosExcel.find(item => item.origem === excelKey);
    
    return itemExcel ? itemExcel.dataExcel : 'N/A (Excel)';
  }
}
