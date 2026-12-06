import React, { useState, useEffect } from 'react';
import { buscarFilmesCinema } from '../services/animeApi';
import CardAnime from './CardAnime';
import { animesIniciais } from '../services/catalog';

const FRANQUIAS = [];

export default function SessaoFilmes({ onAssistir, onCompartilhar }) {
  const [filmes, setFilmes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarFilmes = async (termo = '') => {
    setCarregando(true);
    try {
      const lista = await buscarFilmesCinema(termo);
      setFilmes(lista);
    } catch (error) {
      console.error('Erro ao carregar filmes:', error);
      setFilmes([]);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarFilmes();
  }, []);

  return (
    <div className="sessao-filmes">
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <button className="btn_Search" onClick={() => carregarFilmes('')}>
          🔥 Populares
        </button>
        {FRANQUIAS.map((nome) => (
          <button
            key={nome}
            className="btn_Search"
            onClick={() => carregarFilmes(nome)}
          >
            {nome}
          </button>
        ))}
      </div>

      {carregando ? (
        <p className="status_Search">Carregando filmes...</p>
      ) : (
        <div className="grid-animes-catalogo">
          {filmes.map((filme) => (
            <CardAnime
              key={filme.mal_id}
              anime={filme}
              onAssistir={onAssistir}
              onCompartilhar={onCompartilhar}
            />
          ))}
        </div>
      )}
    </div>
  );
}
