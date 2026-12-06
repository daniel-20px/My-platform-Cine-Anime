import { animesIniciais } from './catalog';


const API_URL = import.meta.env.VITE_API_URL || window.location.origin;
const JIKAN_URL = `${API_URL}/jikan`;
const IMAGEM_PADRAO = "https://placeholder.com";

  //  Busca filmes de cinema 
export const buscarFilmesCinema = async (termo = '') => {
  const query = termo ? `?q=${encodeURIComponent(termo)}` : '';
  const response = await fetch(`${API_URL}/tmdb/filmes${query}`);
  if (!response.ok) throw new Error(`Erro ao buscar filmes: ${response.status}`);
  const json = await response.json();
  return json.data || [];
};

// Busca o trailer no backend (AniList) ou resgata do catálogo local
export const buscarTrailerJikan = async (mal_id) => {
  try {
    const response = await fetch(`${JIKAN_URL}/anime/${mal_id}`);
    if (!response.ok) throw new Error(`Erro API: ${response.status}`);
    const json = await response.json();
    return json.data?.trailer?.youtube_id || null;
  } catch (error) {
    const animeLocal = animesIniciais.find((a) => a.mal_id === Number(mal_id));
    if (animeLocal?.embed_url) {
      const partes = animeLocal.embed_url.split('/embed/');
      return partes[1]?.split('?')[0] || null;
    }
    return null;
  }
};

// Envia a pergunta para a IA e monta a lista de recomendações com dados seguros
export const buscarRecomendacoesIA = async (perguntaIA) => {
  const response = await fetch(`${API_URL}/pergunta`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pergunta: perguntaIA }),
  });

  if (!response.ok) {
    throw new Error(`Erro na IA: ${response.status}`);
  }

  const dados = await response.json();
  const recomendacoesDaIA = dados.recomendacoes || [];
  const listaComImagensSeguras = [];

  for (const anime of recomendacoesDaIA) {
    const animeLocal = animesIniciais.find((a) => a.mal_id === Number(anime.mal_id));

    try {
      if (!anime.mal_id) {
        listaComImagensSeguras.push({
          ...anime,
          capa: anime.capa || IMAGEM_PADRAO,
          embed_url: anime.embed_url || "",
        });
        continue;
      }

      await new Promise((resolve) => setTimeout(resolve, 250));
      const resJikan = await fetch(`${JIKAN_URL}/anime/${anime.mal_id}`);
      if (!resJikan.ok) throw new Error();
      const jsonJikan = await resJikan.json();

      listaComImagensSeguras.push({
        ...anime,
        nome_do_titulo: anime.nome_do_titulo || jsonJikan.data?.title,
        capa:
          jsonJikan.data?.images?.jpg?.large_image_url ||
          jsonJikan.data?.images?.jpg?.image_url ||
          animeLocal?.capa ||
          IMAGEM_PADRAO,
        embed_url: jsonJikan.data?.trailer?.embed_url || animeLocal?.embed_url || "",
      });
    } catch (errAnimes) {
      listaComImagensSeguras.push({
        ...anime,
        capa: animeLocal?.capa || IMAGEM_PADRAO,
        embed_url: animeLocal?.embed_url || "",
      });
    }
  }
  return listaComImagensSeguras;
};

// Pesquisa animes pelo nome no backend e padroniza para o CardAnime
export const buscarAnimesJikan = async (termo) => {
  const response = await fetch(
    `${JIKAN_URL}/anime?q=${encodeURIComponent(termo)}&limit=10`
  );
  if (!response.ok) throw new Error(`Erro API: ${response.status}`);
  const json = await response.json();

  return (json.data || []).map((item) => ({
    mal_id: item.mal_id,
    nome_do_titulo: item.title,
    capa:
      item.images?.jpg?.large_image_url ||
      item.images?.jpg?.image_url ||
      IMAGEM_PADRAO,
    embed_url: item.trailer?.embed_url || "",
    sinopse: item.synopsis || "",
    nota: item.score || "N/A",
    episodios: item.episodes || "?",
  }));

};
