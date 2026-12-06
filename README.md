# 🎬 Cine-Filme Anime Streaming & AI Hub

Uma plataforma moderna e futurista de streaming e interação para entusiastas de animes e cinema, combinando catálogos globais (AniList/Jikan e TMDB), Inteligência Artificial (LLM), segurança de API e chat em tempo real.

---

## 🔗 Links do Projeto

- **Live Demo (Site no Ar):** [CLIQUE AQUI PARA ACESSAR](https://my-platform-cine-anime.onrender.com)
- **Repositório Oficial:** [CLIQUE AQUI PARA VER O CÓDIGO](https://github.com/daniel-20px/My-platform-Cine-Anime)

---

## 🤝 Metodologia de Desenvolvimento (Humano + IA)

Desenvolvido utilizando Inteligência Artificial como ferramenta de produtividade e *pair programming*. A arquitetura, regras de negócio e integrações foram conduzidas e implementadas de forma estratégica para acelerar entregas, depurar problemas e refinar boas práticas.

---

## 🚀 Diferenciais Técnicos, Segurança & Arquitetura

### 🎬 Catálogo Híbrido: Animes & Cinema (AniList + TMDB)
- **Sessão de Filmes Integrada (TMDB API v3):** Aba dedicada a filmes (Ação, Sci-Fi e Aventura) com 40 títulos populares, busca por franquia e reutilização de componentes.
- **Busca Bilíngue de Trailers & Cache:** Resolução de trailers no YouTube com cache em memória de **10 minutos** no backend para respostas instantâneas.

### 🔒 Segurança e Performance no Backend
- **Política de CORS Restrita & Rate Limiting:** Controle explícito de origens e limitação de requisições por IP para evitar abusos e estouro de cota.
- **Mecanismo de Resiliência (Smart Fallbacks):** Tratamento de erros (`try/catch`) com catálogo local de backup caso ocorram falhas ou limites de requisições nas APIs externas.

### 🧠 Inteligência Artificial & Real-Time
- **Google Gemini:** Integração via SDK `@google/genai` com engenharia de prompt para respostas em JSON estruturado.
- **Sala de Chat Global (WebSockets):** Comunicação instantânea via `Socket.io` com ciclo de vida do React isolado para estabilidade.

### 🎨 Interface, Mobile & Infraestrutura
- **Responsividade Mobile & Monorepo Render:** Layout adaptado para smartphones e build unificado que compila o React para o servidor Express via shell Linux.

---

## 🗺️ Roadmap (Próximas Atualizações)

- [ ] **Menu Flutuante de Configurações:** Botão em formato de bolha preparado para temas, preferências de player e acessibilidade.

---

## 📁 Estrutura de Pastas do Projeto

```text
My-platform-Cine-Anime/
├── meu-front-anime/       # Frontend em React.js (Vite)
│   └── src/               # Componentes e serviços
├── API_IA/                # Backend em Node.js (Express & Socket.io)
│   ├── controllers/
│   ├── services/
│   └── server.js
└── package.json           # Configurações globais
```

---

## 🛠️ Tecnologias Utilizadas

- **Backend:** Node.js, Express, CORS, Express Rate Limit, Socket.io, Google Gemini API, Fetch API & Cache em Memória.
- **Frontend:** React.js, Vite, Socket.io-Client, CSS3 Avançado (Cyberpunk/Sci-Fi, Glassmorphism, Neon Glow).

---

## 💻 Como Executar o Projeto Localmente

### Pré-requisitos
- Node.js (v18+)
- API Key do Google Gemini e API Key do TMDB

### Passos de Inicialização
```bash
git clone https://github.com/daniel-20px/My-platform-Cine-Anime
cd My-platform-Cine-Anime/API_IA
npm install

cat << 'EOF' > .env
GEMINI_API_KEY=sua_chave_gemini_aqui
TMDB_API_KEY=sua_chave_tmdb_aqui
FRONTEND_URL=http://localhost:3000
EOF

npm run build
npm start
```
Acesse `http://localhost:3000`.

---

## 🚀 Como Configurar o Deploy na Render

No painel da Render, crie um **Web Service** com:
1. **Root Directory:** `API_IA`
2. **Build Command:** `npm run build`
3. **Start Command:** `npm start`
4. **Environment Variables:** `GEMINI_API_KEY`, `TMDB_API_KEY` e `FRONTEND_URL`.

---
Desenvolvido por **Daniel** (com assistência de IA) — Foco em Integração de LLMs, Segurança de APIs e Comunicação Real-time. 🎬🍿
