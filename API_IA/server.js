import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import perguntaRefletion from './controllers/motivation.controller.js';

dotenv.config();

const app = express();

// Configura o CORS para aceitar as origens permitidas
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_URL
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Não permitido pelo CORS'));
    }
  },
  methods: ['GET', 'POST'],
};

app.use(cors(corsOptions));

// Limita o tamanho do JSON recebido
app.use(express.json({ limit: '15kb' }));

// Protege a rota da IA contra abuso
const iaLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Muitas perguntas seguidas. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cria o servidor HTTP
const server = http.createServer(app);

// Configura o Socket.IO com timeouts padrão estáveis
const io = new Server(server, {
  cors: corsOptions,
  transports: ['websocket', 'polling'],
});

// Define a rota responsável pelas perguntas da IA
app.post('/pergunta', iaLimiter, perguntaRefletion);

// Rota proxy para busca de animes via API GraphQL do AniList
app.get('/jikan/anime', async (req, res) => {


  try {
    const termo = (req.query.q || '').trim();
    if (!termo) {
      return res.json({ data: [] });
    }

    const resposta = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        query: `
          query ($search: String) {
            Page(perPage: 10) {
              media(search: $search, type: ANIME) {
                idMal
                title { romaji english }
                episodes
                averageScore
                description(asHtml: false)
                coverImage { large medium }
                trailer { id site }
              }
            }
          }
        `,
        variables: { search: termo },
      }),
    });

    if (!resposta.ok) {
      throw new Error(`AniList respondeu com status ${resposta.status}`);
    }

    const json = await resposta.json();
    const lista = (json.data?.Page?.media || []).map((m) => ({
      mal_id: m.idMal,
      title: m.title.english || m.title.romaji,
      episodes: m.episodes,
      score: m.averageScore ? (m.averageScore / 10).toFixed(1) : null,
      synopsis: m.description,
      images: {
        jpg: {
          large_image_url: m.coverImage.large,
          image_url: m.coverImage.medium,
        },
      },
      trailer: {
        embed_url:
          m.trailer?.site === 'youtube' && m.trailer?.id
            ? `https://www.youtube-nocookie.com/embed/${m.trailer.id}`
            : '',
      },
    }));

    res.json({ data: lista });
  } catch (err) {
    console.error('Erro no proxy AniList:', err);
    res.status(502).json({ erro: 'Falha ao consultar catálogo externo' });
  }
});


// Cache simples em memória 
const cacheFilmes = new Map();
const TEMPO_CACHE = 10 * 60 * 1000; // 10 minutos

app.get('/tmdb/filmes', async (req, res) => {
  try {
    const termo = (req.query.q || '').trim();
    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ erro: 'TMDB_API_KEY não configurada' });
    }

    const chaveCache = termo.toLowerCase() || '__iniciais_40__';
    const itemCache = cacheFilmes.get(chaveCache);
    if (itemCache && Date.now() - itemCache.timestamp < TEMPO_CACHE) {
      return res.json({ data: itemCache.dados });
    }


    const hostTmdb = 'https://api.themoviedb.org';
    const hostImg = 'https://image.tmdb.org';
    const hostYoutube = 'https://www.youtube-nocookie.com';

    let filmesBrutos = [];

    if (termo) {
      const endpoint = `${hostTmdb}/3/search/movie?api_key=${apiKey}&language=pt-BR&query=${encodeURIComponent(termo)}`;
      const resposta = await fetch(endpoint);
      if (!resposta.ok) throw new Error(`TMDB HTTP ${resposta.status}`);
      const json = await resposta.json();
      filmesBrutos = (json.results || []).slice(0, 20);
    } else {
      const [resPag1, resPag2] = await Promise.all([
        fetch(`${hostTmdb}/3/discover/movie?api_key=${apiKey}&language=pt-BR&sort_by=popularity.desc&with_genres=28,878,12&page=1`),
        fetch(`${hostTmdb}/3/discover/movie?api_key=${apiKey}&language=pt-BR&sort_by=popularity.desc&with_genres=28,878,12&page=2`),
      ]);
      if (!resPag1.ok || !resPag2.ok) throw new Error('Falha ao buscar páginas no TMDB');
      const [json1, json2] = await Promise.all([resPag1.json(), resPag2.json()]);
      filmesBrutos = [...(json1.results || []), ...(json2.results || [])].slice(0, 40);
    }

    // Busca pt-BR e en-US em uma única chamada por filme
    const listaComTrailers = await Promise.all(
      filmesBrutos.map(async (filme) => {
        let embedUrl = '';
        try {
          const resVideos = await fetch(
            `${hostTmdb}/3/movie/${filme.id}/videos?api_key=${apiKey}&language=pt-BR&include_video_language=pt,en`
          );
          if (resVideos.ok) {
            const jsonVideos = await resVideos.json();
            const videos = jsonVideos.results || [];
            // Prioriza Trailer em português, depois Trailer em inglês, depois Teaser
            const trailer =
              videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.iso_639_1 === 'pt') ||
              videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
              videos.find((v) => v.site === 'YouTube');

            if (trailer?.key) {
              embedUrl = `${hostYoutube}/embed/${trailer.key}`;
            }
          }
        } catch {
          embedUrl = '';
        }

        return {
          mal_id: filme.id,
          nome_do_titulo: filme.title,
          capa: filme.poster_path ? `${hostImg}/t/p/w500${filme.poster_path}` : '',
          embed_url: embedUrl,
          sinopse: filme.overview || 'Sinopse indisponível.',
          nota: filme.vote_average ? filme.vote_average.toFixed(1) : 'N/A',
          episodios: 'Filme',
        };
      })
    );

    // Só salva no cache se realmente vieram filmes
    if (listaComTrailers.length > 0) {
      cacheFilmes.set(chaveCache, { timestamp: Date.now(), dados: listaComTrailers });
    }

    res.json({ data: listaComTrailers });
  } catch (err) {
    console.error('Erro na rota TMDB:', err);
    res.status(502).json({ erro: 'Falha ao consultar catálogo de filmes' });
  }
});



// Guarda temporariamente os usuários
let users = [];

io.on('connection', (socket) => {
  users.push(socket.id);
  console.log(`Usuários conectados: ${users.length}`);

  socket.on('welcome', (msg) => {
    if (!msg || typeof msg.name !== 'string') return;
    const safeName = msg.name.trim().slice(0, 30) || 'Anônimo';

    io.emit('chat:sendmessage', {
      name: 'Sistema 🤖',
      message: `${safeName} entrou no chat!`,
      senderId: 'sistema',
      animeSharing: null,
    });
  });

  // Envia as mensagens para todos os usuários
  socket.on('chat:message', (msg) => {
    if (!msg || typeof msg.message !== 'string') return;

    const safeMessage = msg.message.trim().slice(0, 500);
    if (!safeMessage && !msg.animeSharing) return;

    const safeName =
      typeof msg.name === 'string'
        ? msg.name.trim().slice(0, 30) || 'Anônimo'
        : 'Anônimo';

    io.emit('chat:sendmessage', {
      name: safeName,
      message: safeMessage,
      senderId: socket.id,
      animeSharing: msg.animeSharing || null,
    });
  });

  // Remove o usuário ao desconectar
  socket.on('disconnect', () => {
    users = users.filter((userID) => userID !== socket.id);
    console.log(`Usuário desconectado. Restam: ${users.length}`);
  });
});

// Disponibiliza os arquivos compilados do frontend
app.use(express.static(path.resolve(__dirname, 'dist')));

// Redireciona qualquer outra rota GET para o index.html (SPA)
app.get(/.*/, (req, res) => {
  res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
});


const PORT = process.env.PORT || 3000;


server.listen(PORT, () => {
  console.log(`🚀 Servidor unificado ativo na porta ${PORT}`);
});
