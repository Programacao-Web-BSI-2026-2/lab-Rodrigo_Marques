export class ItemCompra {
 
  constructor(dados = {}) {
    const { nome, preco, quantidade, categoria } = dados;

    this.nome = dados?.nome ?? 'Item sem nome';
    this.preco = Number(dados?.preco ?? 0);
    this.quantidade = Number(dados?.quantidade ?? 1);
    this.categoria = dados?.categoria ?? 'Geral';
  }

  calcularSubtotal() {
    return this.preco * this.quantidade;
  }

  formatarTexto() {
    const subtotalFormatado = this.calcularSubtotal().toFixed(2).replace('.', ',');
    const precoFormatado = this.preco.toFixed(2).replace('.', ',');
    
    return `${this.nome} [${this.categoria}] - ${this.quantidade}x R$ ${precoFormatado} = R$ ${subtotalFormatado}`;
  }
}

export class ControleOrcamento {
  #limite;
  #itens;

  constructor(limite = 100.00) {
    this.#limite = limite;
    this.#itens = [];
  }

  adicionarItem(item) {
    if (item instanceof ItemCompra) {
      this.#itens.push(item);
    }
  }

  removerItem(index) {
    this.#itens.splice(index, 1);
  }

  get itens() {
    return [...this.#itens];
  }

  get limite() {
    return this.#limite;
  }

  calcularTotalBruto() {
    return this.#itens.reduce((acumulador, item) => acumulador + item.calcularSubtotal(), 0);
  }

  calcularDesconto() {
    const totalBruto = this.calcularTotalBruto();
    return totalBruto > 150.00 ? totalBruto * 0.10 : 0;
  }

  calcularTotalFinal() {
    return this.calcularTotalBruto() - this.calcularDesconto();
  }

  calcularSaldo() {
    return this.#limite - this.calcularTotalFinal();
  }

  get alerta() {
    return this.calcularTotalFinal() > this.#limite;
  }
}
