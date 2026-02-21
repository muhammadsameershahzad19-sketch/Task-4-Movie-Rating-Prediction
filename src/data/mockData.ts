import { Movie, Rating } from '../types';

export const MOVIES: Movie[] = [
  { id: 1, title: "The Shawshank Redemption", genres: ["Drama"], year: 1994 },
  { id: 2, title: "The Godfather", genres: ["Crime", "Drama"], year: 1972 },
  { id: 3, title: "The Dark Knight", genres: ["Action", "Crime", "Drama"], year: 2008 },
  { id: 4, title: "Pulp Fiction", genres: ["Crime", "Drama"], year: 1994 },
  { id: 5, title: "Inception", genres: ["Action", "Adventure", "Sci-Fi"], year: 2010 },
  { id: 6, title: "The Matrix", genres: ["Action", "Sci-Fi"], year: 1999 },
  { id: 7, title: "Goodfellas", genres: ["Crime", "Drama"], year: 1990 },
  { id: 8, title: "Seven Samurai", genres: ["Action", "Drama"], year: 1954 },
  { id: 9, title: "Interstellar", genres: ["Adventure", "Drama", "Sci-Fi"], year: 2014 },
  { id: 10, title: "Parasite", genres: ["Comedy", "Drama", "Thriller"], year: 2019 },
  { id: 11, title: "Spirited Away", genres: ["Animation", "Adventure", "Family"], year: 2001 },
  { id: 12, title: "The Lion King", genres: ["Animation", "Adventure", "Drama"], year: 1994 },
  { id: 13, title: "Back to the Future", genres: ["Adventure", "Comedy", "Sci-Fi"], year: 1985 },
  { id: 14, title: "Gladiator", genres: ["Action", "Adventure", "Drama"], year: 2000 },
  { id: 15, title: "The Prestige", genres: ["Drama", "Mystery", "Sci-Fi"], year: 2006 },
  { id: 16, title: "Whiplash", genres: ["Drama", "Music"], year: 2014 },
  { id: 17, title: "The Departed", genres: ["Crime", "Drama", "Thriller"], year: 2006 },
  { id: 18, title: "The Green Mile", genres: ["Crime", "Drama", "Fantasy"], year: 1999 },
  { id: 19, title: "Memento", genres: ["Mystery", "Thriller"], year: 2000 },
  { id: 20, title: "The Intouchables", genres: ["Biography", "Comedy", "Drama"], year: 2011 },
];

// Generate some semi-realistic ratings
export const INITIAL_RATINGS: Rating[] = [];

const users = [1, 2, 3, 4, 5];
users.forEach(userId => {
  MOVIES.forEach(movie => {
    // Each user rates about 60% of movies
    if (Math.random() > 0.4) {
      // Users have "tastes"
      let baseRating = 3 + Math.random() * 2;
      if (movie.genres.includes("Sci-Fi") && userId % 2 === 0) baseRating += 1;
      if (movie.genres.includes("Drama") && userId % 2 !== 0) baseRating += 1;
      
      INITIAL_RATINGS.push({
        userId,
        movieId: movie.id,
        rating: Math.min(5, Math.max(1, Math.round(baseRating * 2) / 2)),
        timestamp: Date.now()
      });
    }
  });
});
