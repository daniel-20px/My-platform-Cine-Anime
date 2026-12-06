import React from 'react';

export default function PlayerTrailer({ urlVideo, onFechar }) {
  if (!urlVideo) return null;

  // Converte links comuns do YouTube 
  const formatarUrlEmbed = (url) => {
    try {
      if (url.includes('/embed/')) return url;

      const parsed = new URL(url);
      let videoId = '';

      if (parsed.hostname.includes('youtu.be')) {
        videoId = parsed.pathname.slice(1);
      } else if (parsed.searchParams.get('v')) {
        videoId = parsed.searchParams.get('v');
      }

      return videoId ? `https://youtube.com${videoId}?autoplay=1` : url;
    } catch {
      return url;
    }
  };

  const srcFinal = formatarUrlEmbed(urlVideo);

  return (
    <div className="container-player-principal">
      <div className="player-header">
        <h3>Reproduzindo Trailer do Anime</h3>
        <button onClick={onFechar} className="btn-fechar-video">
          Fechar Player ✕
        </button>
      </div>

      <div className="video-wrapper">
        <iframe
          src={srcFinal}
          title="Trailer do Anime"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        ></iframe>
      </div>
    </div>
  );
}
