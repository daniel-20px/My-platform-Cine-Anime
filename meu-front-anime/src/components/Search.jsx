import React, { useState, useEffect } from "react";
import { animesIniciais } from "../services/catalog";
import { buscarAnimesJikan, buscarRecomendacoesIA } from "../services/animeApi";

function Search({ onSelecionarAnime }) {
  const [busca, setBusca] = useState("");
  const [animes, setAnimes] = useState([]);
  const [carregando, setCarregando] = useState(false);

  const buscarAnimes = async (termo) => {
    const texto = termo.trim();
    if (texto.length < 3) {
      setAnimes([]);
      return;
    }

    setCarregando(true);
    try {
      // 1ª tentativa: API Jikan/AniList
      const resultados = await buscarAnimesJikan(texto);
      setAnimes(resultados);
    } catch (error) {
      // 2ª tentativa: Catálogo local (animesIniciais)
      const filtrados = animesIniciais.filter((anime) =>
        anime.nome_do_titulo.toLowerCase().includes(texto.toLowerCase())
      );

      if (filtrados.length > 0) {
        setAnimes(filtrados);
      } else {
        // 3ª tentativa: Usa a própria IA do seu servidor para buscar o anime
        try {
          const resultadosIA = await buscarRecomendacoesIA(
            `Busque informações exatas sobre o anime: ${texto}`
          );
          setAnimes(resultadosIA);
        } catch (errIA) {
          setAnimes([]);
        }
      }
    } finally {
      setCarregando(false);
    }
  };


  useEffect(() => {
    const timer = setTimeout(() => {
      buscarAnimes(busca);
    }, 400);
    return () => clearTimeout(timer);
  }, [busca]);

  const handleClique = (anime) => {
    if (onSelecionarAnime) {
      onSelecionarAnime(anime);
    }
    setAnimes([]);
    setBusca("");
  };

  return (
    <div className="space_Search">
      <div className="input_Group">
        <input
          placeholder="Digite o nome do anime (ex: Frieren...)"
          id="Search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button className="btn_Search" onClick={() => buscarAnimes(busca)}>
          Enter
        </button>
      </div>

      {carregando && <p className="status_Search">Buscando no catálogo...</p>}

      {animes.length > 0 && (
        <ul className="results_Search">
          {animes.map((anime) => (
            <li
              key={anime.mal_id}
              className="item_Search"
              onClick={() => handleClique(anime)}
            >
              <img src={anime.capa} alt={anime.nome_do_titulo} />
              <div className="info_Search">
                <strong>{anime.nome_do_titulo}</strong>
                <p>
                  {anime.episodios
                    ? `Episódios: ${anime.episodios} | Nota: ${anime.nota}`
                    : "Catálogo Cine-Anime • Clique para abrir"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Search;
