import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import MovieCard from "../components/MovieCard";
import tmdbApi from "../services/tmdbApi";

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 2000px;
  margin: 0 auto;
  padding: 20px;
`;

const AnimeTopSection = styled.div`
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  justify-content: center;
  font-family: "Geist";
`;

const Poster = styled.img`
  width: 100%;
  max-width: 300px;
  border-radius: 8px;
`;

const Info = styled.div`
  flex: 1;
  min-width: 300px;
`;

const SectionTitle = styled.h3`
  margin-top: 10px;
`;

const GridWrap = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;

  @media (min-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
`;

const TrailerFrame = styled.iframe`
  width: 100%;
  height: 400px;
  border-radius: 10px;
  border: none;
`;

const CharacterCard = styled.div`
  background: #151515;
  padding: 10px;
  border-radius: 8px;
`;

const CharacterImg = styled.img`
  width: 100%;
  border-radius: 6px;
`;

const WatchLink = styled.a`
  display: inline-block;
  background: #e50914;
  padding: 10px 14px;
  border-radius: 6px;
  color: white;
  text-decoration: none;
  margin-top: 10px;
`;

function AnimeDetails() {
  const { malId } = useParams();

  const [anime, setAnime] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [recommend, setRecommend] = useState([]);
  const [youtubeId, setYoutubeId] = useState(null);
  const [tmdbWatch, setTmdbWatch] = useState(null);

  // Fetch Anime Basic Info
  useEffect(() => {
    fetch(`https://api.jikan.moe/v4/anime/${malId}`)
      .then((res) => res.json())
      .then((data) => {
        setAnime(data.data);

        if (data.data?.trailer?.youtube_id) {
          setYoutubeId(data.data.trailer.youtube_id);
        }
      });
  }, [malId]);

  // Characters
  useEffect(() => {
    fetch(`https://api.jikan.moe/v4/anime/${malId}/characters`)
      .then((res) => res.json())
      .then((data) => setCharacters(data.data || []));
  }, [malId]);

  // Recommended Anime
  useEffect(() => {
    fetch(`https://api.jikan.moe/v4/anime/${malId}/recommendations`)
      .then((res) => res.json())
      .then((data) => {
        setRecommend(data.data?.slice(0, 20) || []);
      });
  }, [malId]);

  // TMDB Watch Providers
  useEffect(() => {
    if (!anime?.title) return;

    tmdbApi
      .get(`/search/tv?query=${anime.title}`)
      .then((res) => {
        if (res.data.results[0]) {
          const tmdbId = res.data.results[0].id;

          tmdbApi.get(`/tv/${tmdbId}/watch/providers`).then((w) => {
            const IN = w.data.results?.IN?.link;
            setTmdbWatch(IN || null);
          });
        }
      })
      .catch(() => {});
  }, [anime]);

  if (!anime) return <div>Loading...</div>;

  return (
    <PageContainer>
      {/* ------------------ TOP SECTION ------------------ */}
      <AnimeTopSection>
        <Poster
          src={anime.images.jpg.large_image_url}
          alt={anime.title}
        />

        <Info>
          <h2>{anime.title}</h2>
          <p><strong>Rated:</strong> {anime.score || "N/A"}</p>
          <p><strong>Status:</strong> {anime.status}</p>
          <p><strong>Episodes:</strong> {anime.episodes}</p>
          <p><strong>Duration:</strong> {anime.duration}</p>

          <p style={{ marginTop: 10 }}>{anime.synopsis}</p>

          {tmdbWatch && (
            <WatchLink href={tmdbWatch} target="_blank">
              ▶ Watch Now
            </WatchLink>
          )}
        </Info>
      </AnimeTopSection>

      {/* ------------------ TRAILER ------------------ */}
      {youtubeId && (
        <>
          <SectionTitle>Trailer</SectionTitle>
          <TrailerFrame
            src={`https://www.youtube.com/embed/${youtubeId}`}
            allowFullScreen
          />
        </>
      )}

      {/* ------------------ CHARACTERS ------------------ */}
      <SectionTitle>Characters</SectionTitle>
      <GridWrap>
        {characters.map((ch) => (
          <CharacterCard key={ch.character.mal_id}>
            <CharacterImg
              src={ch.character.images.jpg.image_url}
              alt={ch.character.name}
            />
            <p>{ch.character.name}</p>
          </CharacterCard>
        ))}
      </GridWrap>

      {/* ------------------ RECOMMENDATIONS ------------------ */}
      <SectionTitle>Recommended Anime</SectionTitle>
      <GridWrap>
        {recommend.map((rec) => (
          <MovieCard
            key={rec.entry.mal_id}
            movie={{
              id: rec.entry.mal_id,
              title: rec.entry.title,
              poster_path: rec.entry.images.jpg.image_url,
            }}
          />
        ))}
      </GridWrap>
    </PageContainer>
  );
}

export default AnimeDetails;
