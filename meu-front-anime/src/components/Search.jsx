import React, { useState, useEffect, useCallback } from "react";
import { animesIniciais } from "../services/catalog";
import {
  buscarAnimesJikan,
  buscarRecomendacoesIA,
  buscarFilmesCinema,
} from "../services/animeApi";

function Search({ onSelecionarAnime, aba = "animes" }) {
  const [busca, setBusca] = useState("");
  const [animes, setAnimes] = useState([]);
  const [carregando, setCarregando] = useState(false);

  // Normaliza os dados para o padrão único usado no CardAnime e PlayerTrailer
  const normalizarAnime = (item) => ({
    mal_id: item.mal_id || Math.random().toString(36).slice(2),
    nome_do_titulo: item.nome_do_titulo || item.title || "Título desconhecido",
    capa:
      item.capa ||
      item.images?.jpg?.large_image_url ||
      item.images?.jpg?.image_url ||
      "",
    episodios: item.episodios ?? item.episodes ?? null,
    nota: item.nota ?? item.score ?? "N/A",
    sinopse: item.sinopse || item.synopsis || "",
    embed_url: item.embed_url || item.trailer?.embed_url || item.trailer || "",
  });

  const buscarAnimes = useCallback(
    async (termo, usarIA = false) => {
      const texto = termo.trim();
      if (texto.length < 3) {
        setAnimes([]);
        return;
      }

      setCarregando(true);
      try {
        // Se estiver na aba de Filmes, pesquisa direto na rota do TMDB
        if (aba === "filmes") {
          const filmes = await buscarFilmesCinema(texto);
          setAnimes(Array.isArray(filmes) ? filmes.map(normalizarAnime) : []);
          return;
        }

        // (Animes): API Jikan/AniList no backend
        const resultados = await buscarAnimesJikan(texto);
        if (Array.isArray(resultados) && resultados.length > 0) {
          setAnimes(resultados.map(normalizarAnime));
          return;
        }
        throw new Error("Sem resultados na API");
      } catch (error) {
        if (aba === "filmes") {
          setAnimes([]);
          return;
        }

        // Catálogo local (animesIniciais)
        const filtrados = animesIniciais.filter((anime) =>
          anime.nome_do_titulo.toLowerCase().includes(texto.toLowerCase())
        );

        if (filtrados.length > 0) {
          setAnimes(filtrados.map(normalizarAnime));
        } else if (usarIA) {
          //  IA (acionada apenas ao clicar no botão Enter para poupar o rate limit)
          try {
            const resultadosIA = await buscarRecomendacoesIA(
              `Busque informações exatas sobre o anime: ${texto}`
            );
            setAnimes(
              Array.isArray(resultadosIA) ? resultadosIA.map(normalizarAnime) : []
            );
          } catch (errIA) {
            setAnimes([]);
          }
        } else {
          setAnimes([]);
        }
      } finally {
        setCarregando(false);
      }
    },
    [aba]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      buscarAnimes(busca, false);
    }, 400);
    return () => clearTimeout(timer);
  }, [busca, buscarAnimes]);

  // Limpa a busca automaticamente ao alternar entre Animes e Filmes
  useEffect(() => {
    setAnimes([]);
    setBusca("");
  }, [aba]);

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
          placeholder={
            aba === "filmes"
              ? "Digite o nome do filme (ex: Deadpool, Star Wars...)"
              : "Digite o nome do anime (ex: Frieren...)"
          }
          id="Search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && buscarAnimes(busca, true)}
        />
        <button className="btn_Search" onClick={() => buscarAnimes(busca, true)}>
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
                  {aba === "filmes"
                    ? `Nota: ${anime.nota} • Clique para assistir trailer`
                    : anime.episodios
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
