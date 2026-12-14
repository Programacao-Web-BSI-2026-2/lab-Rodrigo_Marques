export class ComprasApi {
  #baseUrl;

  constructor(baseUrl) {
    this.#baseUrl = baseUrl;
  }

  async listar() {
    try {
      const response = await fetch(`${this.#baseUrl}/compras`);
      
      if (!response.ok) {
        throw new Error(`Erro ao listar compras: ${response.status} - ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao listar compras:', error);
      throw error;
    }
  }

  async criar(payload) {
    try {
      const response = await fetch(`${this.#baseUrl}/compras`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Erro HTTP ao criar item: ${response.status} - ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Falha na requisição POST (criar):', error);
      throw error;
    }
  }
}

