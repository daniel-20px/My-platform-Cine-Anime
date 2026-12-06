import fs from "fs";
import path from "path";

const caminhoCatalogo = path.resolve("./src/services/catalog.jsx");

// Lê o conteúdo atual do catalog.jsx e extrai o array 
function lerCatalogoAtual() {
  const conteudo = fs.readFileSync(caminhoCatalogo, "utf-8");
  const inicio = conteudo.indexOf("[");
  const fim = conteudo.lastIndexOf("]");
  if (inicio === -1 || fim === -1) return [];

  const trechoArray = conteudo.slice(inicio, fim + 1);
  return new Function(`return ${trechoArray}`)();
}

async function atualizarCatalogo() {
  const animesIniciais = lerCatalogoAtual();
  const idsJaExistentes = new Set(animesIniciais.map((a) => a.mal_id));

  const hostAniList = ["https://", "graphql", ".", "anilist", ".", "co"].join("");
  const hostYoutube = ["https://", "www", ".", "youtube-nocookie", ".", "com"].join("");

  const novosAnimes = [];
  let pagina = 1;

  while (novosAnimes.length < 20 && pagina <= 8) {
    const res = await fetch(hostAniList, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        query: `
          query ($page: Int) {
            Page(page: $page, perPage: 30) {
              media(type: ANIME, sort: POPULARITY_DESC) {
                idMal
                title { romaji english }
                coverImage { large }
                trailer { id site }
              }
            }
          }
        `,
        variables: { page: pagina },
      }),
    });

    const json = await res.json();
    const lista = json.data?.Page?.media || [];

    for (const anime of lista) {
      if (
        anime.idMal &&
        !idsJaExistentes.has(anime.idMal) &&
        anime.coverImage?.large &&
        anime.trailer?.site === "youtube" &&
        anime.trailer?.id
      ) {
        idsJaExistentes.add(anime.idMal);
        novosAnimes.push({
          mal_id: anime.idMal,
          nome_do_titulo: anime.title.english || anime.title.romaji,
          capa: anime.coverImage.large,
          embed_url: `${hostYoutube}/embed/${anime.trailer.id}`,
        });
      }
      if (novosAnimes.length === 20) break;
    }

    pagina++;
  }

  const catalogoAtualizado = [...animesIniciais, ...novosAnimes];
  const conteudoFinal = `export const animesIniciais = ${JSON.stringify(catalogoAtualizado, null, 2)};\n`;

  fs.writeFileSync(caminhoCatalogo, conteudoFinal, "utf-8");

  console.log(`✅ Sucesso! ${novosAnimes.length} novos animes adicionados.`);
  console.log(`📚 Total agora em src/services/catalog.jsx: ${catalogoAtualizado.length} animes.`);
}

atualizarCatalogo();
