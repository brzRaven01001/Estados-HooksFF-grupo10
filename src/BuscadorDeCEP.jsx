import { useState } from "react";
import "./buscador_cep.css";


export default function BuscadorDeCEP() {
  const [cep, setCep] = useState("");
  const [dados, setDados] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  function aoDigitar(e) {
    // aceita só números e até 8 dígitos
    setCep(e.target.value.replace(/\D/g, "").slice(0, 8));
    if (mensagem) setMensagem("");
  }

  async function buscar() {
    if (cep.length !== 8) {
      setDados(null);
      setMensagem("CEP precisa ter 8 números.");
      return;
    }

    setCarregando(true);
    setMensagem("");
    setDados(null);

    try {
      const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      if (!resp.ok) throw new Error("Falha na requisição.");
      const json = await resp.json();

      if (json.erro) {
        setMensagem("CEP não encontrado.");
        return;
      }

      setDados(json);
    } catch (e) {
      setMensagem("Erro ao buscar. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

   function limpar() {
    setCep("");
    setDados(null);
    setMensagem("");
    setCarregando(false);
  }

  return (
    <div>
      <h1>Buscador de CEP</h1>

      <input
        placeholder="Digite o CEP (apenas números)"
        inputMode="numeric"
        pattern="\d*"
        maxLength={8}
        value={cep}
        onChange={aoDigitar}
      />

      <div>
        <button onClick={buscar} disabled={carregando || cep.length !== 8}>
          {carregando ? "Buscando..." : "Buscar"}
        </button>
        <button onClick={limpar} disabled={carregando || (!cep && !dados && !mensagem)}>
          Limpar
        </button>
      </div>

      {mensagem && <p>{mensagem}</p>}
      {carregando && <p>Carregando...</p>}

      {dados && !carregando && (
        <ul>
          <li><strong>CEP:</strong> {dados.cep}</li>
          <li><strong>Logradouro:</strong> {dados.logradouro || "—"}</li>
          <li><strong>Bairro:</strong> {dados.bairro || "—"}</li>
          <li><strong>Cidade/UF:</strong> {dados.localidade} / {dados.uf}</li>
        </ul>
      )}
    </div>
  );
}