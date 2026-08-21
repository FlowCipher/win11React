import { LazyComponent, ToolBar } from "../../utils/general";
import { useAppSelector } from "../../app/hooks";

import "./spotify.scss";

const defaultSpotifyUri = "spotify:playlist:37i9dQZF1DXcBWIGoYBM5M";
const spotifyUriPattern =
  /^spotify:(playlist|album|artist|show|episode|track):[A-Za-z0-9]+$/;

const getEmbedUrl = () => {
  const configuredUri = import.meta.env.VITE_SPOTIFY_EMBED_URI?.trim();
  const spotifyUri =
    configuredUri && spotifyUriPattern.test(configuredUri)
      ? configuredUri
      : defaultSpotifyUri;
  const [, type, id] = spotifyUri.split(":");

  return `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`;
};

export const Spotify = () => {
  const spotify = useAppSelector((state) => state.apps.spotify);

  return (
    <section
      aria-label="Spotify Music"
      className="spotify floatTab dpShad"
      data-size={spotify.size}
      data-max={spotify.max}
      style={{
        ...(spotify.size === "cstm" ? spotify.dim : undefined),
        zIndex: spotify.z,
      }}
      data-hide={spotify.hide}
      id={`${spotify.icon}App`}
    >
      <ToolBar
        app={spotify.action}
        icon={spotify.icon}
        size={spotify.size}
        name="Spotify Music"
        invert
      />
      <div className="windowScreen spotifyScreen">
        <LazyComponent show={!spotify.hide}>
          <iframe
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            className="spotifyEmbed"
            loading="lazy"
            src={getEmbedUrl()}
            title="Spotify playlist player"
          />
          <noscript>
            <a href="https://open.spotify.com/" rel="noreferrer">
              Open Spotify
            </a>
          </noscript>
        </LazyComponent>
      </div>
    </section>
  );
};
