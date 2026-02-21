export interface Movie {
  id: number;
  title: string;
  genres: string[];
  year: number;
  poster?: string;
}

export interface Rating {
  userId: number;
  movieId: number;
  rating: number;
  timestamp: number;
}

export interface Prediction {
  movieId: number;
  predictedRating: number;
}

export interface ModelMetrics {
  rmse: number;
  mae: number;
  iterations: number;
}
