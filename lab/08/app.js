// 1. Chave de Armazenamento e Organização
const CHAVE_STORAGE = "lista_compras_itens";
const LIMITE = 100;

console.log("JavaScript conectado com sucesso!");

// 2. Função de Leitura e Desserialização (carregarItens)
function carregarItens() {
  try {
    const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);

    if (!dadosSalvos || dadosSalvos.trim() === "") {
      return [];
    }

    const itensConvertidos = JSON.parse(dadosSalvos);

    if (!Array.isArray(itensConvertidos)) {
      return [];
    }

    return itensConvertidos;
  } catch (error) {
    console.error("Erro ao carregar itens do localStorage:", error);
    return [];
  }
}

// 3. Função de Serialização e Escrita (salvarItens)
function salvarItens() {
  try {
    const dadosJSON = JSON.stringify(itens);
    localStorage.setItem(CHAVE_STORAGE, dadosJSON);
  } catch (error) {
    console.error("Erro ao salvar itens no localStorage:", error);
  }
}

// 4. Sincronização do Ciclo de Vida do Estado (Inicialização)
let itens = carregarItens();

// Seleção dos elementos do DOM
const clickButton = document.querySelector("#btn-adicionar");
const btnDesfazer = document.querySelector("#btn-desfazer");
const btnLimpar = document.querySelector("#btn-limpar");
const listaEl = document.querySelector("#lista");
const qtdItensEl = document.querySelector("#qtd-itens");
const totalEl = document.querySelector("#total");
const saldoEl = document.querySelector("#saldo");
const descontoEl = document.querySelector("#desconto");
const statusEl = document.querySelector("#status-orcamento");
const mensagemEl = document.querySelector("#mensagem");

// Adicionar item
clickButton.addEventListener("click", function () {
  const inputNome = document.querySelector("#nome");
  const inputPreco = document.querySelector("#preco");
  const inputQuantidade = document.querySelector("#quantidade");

  const nome = inputNome.value.trim();
  const preco = parseFloat(inputPreco.value);
  const quantidade = parseInt(inputQuantidade.value);

  if (nome === "" || preco <= 0 || Number.isNaN(preco) || quantidade <= 0 || Number.isNaN(quantidade)) {
    mensagemEl.textContent = "Preencha todos os campos corretamente!";
    return;
  }

  const jaExiste = itens.some(item => item.nome.toLowerCase() === nome.toLowerCase());

  if (jaExiste) {
    mensagemEl.textContent = "Este item já foi adicionado à lista!";
    return;
  }

  mensagemEl.textContent = "";

  itens.push({ nome, preco, quantidade });
  salvarItens(); // Persistência após adicionar
  atualizarTela();

  inputNome.value = "";
  inputPreco.value = "";
  inputQuantidade.value = "1";
  inputNome.focus();
});

// Desfazer último item
btnDesfazer.addEventListener("click", function () {
  if (itens.length > 0) {
    itens.pop();
    salvarItens(); // Persistência após desfazer
    mensagemEl.textContent = "";
    atualizarTela();
  }
});

// Limpar tudo
btnLimpar.addEventListener("click", function () {
  itens = [];
  salvarItens(); // Persistência após limpar
  mensagemEl.textContent = "";
  atualizarTela();
});

// Atualizar interface completa
function atualizarTela() {
  listaEl.innerHTML = "";
  let total = 0;

  for (const item of itens) {
    const subtotal = item.preco * item.quantidade;
    const itemEl = document.createElement("li");
    itemEl.textContent = `${item.nome} - R$ ${item.preco.toFixed(2)} x ${item.quantidade} = R$ ${subtotal.toFixed(2)}`;
    listaEl.appendChild(itemEl);
    total += subtotal;
  }

  const saldo = LIMITE - total;

  qtdItensEl.textContent = itens.length;
  totalEl.textContent = "R$ " + total.toFixed(2);
  saldoEl.textContent = "R$ " + saldo.toFixed(2);

  // Regra de desconto progressivo (10% acima de R$ 150.00)
  if (total > 150) {
    const totalComDesconto = total * 0.9;
    descontoEl.textContent = `Desconto de 10% aplicado! Total com desconto: R$ ${totalComDesconto.toFixed(2)}`;
  } else {
    descontoEl.textContent = "";
  }

  // Regra de estouro de orçamento
  if (total > LIMITE) {
    statusEl.textContent = "Orçamento estourado!";
    statusEl.classList.add("alerta");
    saldoEl.classList.add("alerta");
  } else {
    statusEl.textContent = "Dentro do orçamento";
    statusEl.classList.remove("alerta");
    saldoEl.classList.remove("alerta");
  }
}

// Estado inicial
atualizarTela();
