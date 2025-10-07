# Validador de Datas Cliente-Meta4 (HTML/CSS)

Este projeto consiste em uma interface HTML estática desenvolvida para auxiliar no processo de **conferência e validação de datas** de folhas de pagamento enviadas pelo cliente em comparação com as datas inseridas no sistema de gestão de recursos humanos **Meta4**.

A ferramenta organiza as regras de validação por tipo de folha (card), facilitando a visualização e a auditoria manual das informações de data.

## 🎯 Objetivo

Garantir que as datas de referência, competência e pagamento informadas pelo cliente estejam em conformidade com as datas cadastradas no Meta4, conforme as regras específicas de cada tipo de folha de pagamento.

## ⚙️ Funcionalidades

O sistema é estruturado em cards, onde cada card representa um tipo de folha (ex: Mensal, 13º Salário, Férias, Complementar) e exibe as regras de comparação associadas.

* **Cards Modulares:** Cada tipo de folha de pagamento possui um card dedicado.
* **Regras Claras:** Dentro de cada card, são detalhadas as regras que devem ser seguidas para a validação das datas (ex: "Data de Pagamento do Cliente deve ser igual à Data de Pagamento do Meta4").
* **Facilidade de Auditoria:** O layout é projetado para permitir que o auditor ou usuário insira (ou visualize) as datas e as compare visualmente com as regras expostas.

## 📂 Estrutura do Projeto

O projeto é baseado principalmente em HTML e CSS, sendo a parte de CSS responsável pelo estilo e layout da aplicação.

| Arquivo/Componente | Função |
| :--- | :--- |
| `index.html` | Contém a estrutura da página, os títulos, e os cards de cada folha. |
| `style.css` | Contém o estilo (CSS) que define o visual, incluindo o `card-lateral` (para instruções/navegação) e o `main-card-display` (para o conteúdo principal). |
| **`.card-lateral`** | Contém as instruções ou informações fixas, usando o estilo que garante o scroll interno (se maior que a tela). |
| **`.main-content-wrapper`** | Contém os cards de cada folha para comparação de datas. |

## 🛠️ Como Utilizar

1.  Baixe ou clone este repositório.
2.  Abra o arquivo `index.html` em qualquer navegador web.
3.  Utilize a área de cards (`main-card-display`) para inserir ou visualizar as datas do cliente e do Meta4 lado a lado, conforme as regras exibidas em cada card.

---