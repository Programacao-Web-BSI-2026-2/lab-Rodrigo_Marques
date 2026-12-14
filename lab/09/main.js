import { ItemCompra, ControleOrcamento } from './models.js';
import { ComprasApi } from './api.js';

// 1. Instância da API
const api = new ComprasApi('http://localhost:3000');

// 2. Estado imutável da aplicação
let estadoItens = [];

// 3. Seleção exata dos elementos do seu HTML
const btnAdicionar = document.querySelector('#btn-adicionar');
const btnDesfazer = document.querySelector('#btn-desfazer');
const btnLimpar = document.querySelector('#btn-limpar');
const listaEl = document.querySelector('#lista');
const qtdItensEl = document.querySelector('#qtd-itens');
const totalEl = document.querySelector('#total');
const saldoEl = document.querySelector('#saldo');
const descontoEl = document.querySelector('#desconto');
const statusEl = document.querySelector('#status-orcamento');
const mensagemEl = document.querySelector('#mensagem');

// 4. Gerenciamento explícito dos estados da UI em #mensagem (mantendo a classe .mensagem)
function atualizarStatusUI(tipo, texto) {
  mensagemEl.textContent = texto;
  mensagemEl.className = 'mensagem'; // Mantém o estilo base do seu CSS

  if (tipo) {
    mensagemEl.classList.add(`status-${tipo}`);
  }
}

// 5. Renderização segura (somente createElement + textContent, sem innerHTML)
function renderizar() {
  // Limpa a lista de forma segura
  while (listaEl.firstChild) {
    listaEl.removeChild(listaEl.firstChild);
  }

  // Sincroniza o estado imutável com a camada de domínio
  const controleAtual = new ControleOrcamento(100.00);
  estadoItens.forEach((dados) => {
    controleAtual.adicionarItem(new ItemCompra(dados));
  });

  // Renderiza cada item na <ul>
  controleAtual.itens.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item.formatarTexto();
    listaEl.appendChild(li);
  });

  // Atualiza os indicadores do resumo (#qtd-itens, #total, #saldo)
  const totalBruto = controleAtual.calcularTotalBruto();
  const totalFinal = controleAtual.calcularTotalFinal();
  const saldo = controleAtual.calcularSaldo();
  const desconto = controleAtual.calcularDesconto();

  qtdItensEl.textContent = controleAtual.itens.length;
  totalEl.textContent = `R$ ${totalBruto.toFixed(2)}`;
  saldoEl.textContent = `R$ ${saldo.toFixed(2)}`;

  // Regra de desconto de 10% acima de R$ 150,00
  if (desconto > 0) {
    descontoEl.textContent = `Desconto de 10% aplicado! Total com desconto: R$ ${totalFinal.toFixed(2)}`;
  } else {
    descontoEl.textContent = '';
  }

  // Regra de alerta (.alerta) no #status-orcamento e #saldo
  if (controleAtual.alerta) {
    statusEl.textContent = 'Orçamento estourado!';
    statusEl.classList.add('alerta');
    saldoEl.classList.add('alerta');
  } else {
    statusEl.textContent = 'Dentro do orçamento';
    statusEl.classList.remove('alerta');
    saldoEl.classList.remove('alerta');
  }
}

// 6. Carregamento inicial (GET)
async function carregarCompras() {
  atualizarStatusUI('carregando', 'Carregando lista de compras...');

  try {
    const dadosApi = await api.listar();

    // Atualização imutável com Spread (...)
    estadoItens = [...dadosApi];
    renderizar();

    if (estadoItens.length === 0) {
      atualizarStatusUI('vazio', 'Nenhum item cadastrado na lista.');
    } else {
      atualizarStatusUI('sucesso', 'Lista carregada com sucesso!');
    }
  } catch (erro) {
    atualizarStatusUI('erro', 'Erro ao carregar os dados do servidor.');
  }
}

// 7. Adicionar novo item (POST) ao clicar em #btn-adicionar
btnAdicionar?.addEventListener('click', async () => {
  const inputNome = document.querySelector('#nome');
  const inputPreco = document.querySelector('#preco');
  const inputQuantidade = document.querySelector('#quantidade');
  const inputCategoria = document.querySelector('#categoria'); // Opcional, caso exista no HTML

  const nome = inputNome.value.trim();
  const preco = parseFloat(inputPreco.value);
  const quantidade = parseInt(inputQuantidade.value, 10);
  const categoria = inputCategoria ? inputCategoria.value : 'Geral';

  if (nome === '' || preco <= 0 || Number.isNaN(preco) || quantidade <= 0 || Number.isNaN(quantidade)) {
    atualizarStatusUI('erro', 'Preencha todos os campos corretamente!');
    return;
  }

  const jaExiste = estadoItens.some(
    (item) => item.nome.toLowerCase() === nome.toLowerCase()
  );

  if (jaExiste) {
    atualizarStatusUI('erro', 'Este item já foi adicionado à lista!');
    return;
  }

  const payload = { nome, preco, quantidade, categoria };
  atualizarStatusUI('carregando', 'Salvando item...');

  try {
    const itemCriado = await api.criar(payload);

    // Atualização imutável adicionando via Spread (...)
    estadoItens = [...estadoItens, itemCriado];
    renderizar();

    inputNome.value = '';
    inputPreco.value = '';
    inputQuantidade.value = '1';
    inputNome.focus();

    atualizarStatusUI('sucesso', 'Item adicionado com sucesso!');
  } catch (erro) {
    atualizarStatusUI('erro', 'Falha ao salvar o item na API.');
  }
});

// 8. Desfazer último item de forma imutável com .slice(0, -1)
btnDesfazer?.addEventListener('click', () => {
  if (estadoItens.length === 0) return;

  estadoItens = estadoItens.slice(0, -1);
  renderizar();

  if (estadoItens.length === 0) {
    atualizarStatusUI('vazio', 'A lista agora está vazia.');
  } else {
    atualizarStatusUI('sucesso', 'Último item removido da visualização.');
  }
});

// 9. Limpar tudo de forma imutável
btnLimpar?.addEventListener('click', () => {
  estadoItens = [];
  renderizar();
  atualizarStatusUI('vazio', 'Lista limpa!');
});

// Inicializa a aplicação
carregarCompras();
