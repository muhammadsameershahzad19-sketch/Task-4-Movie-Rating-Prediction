import { Rating, ModelMetrics, Prediction } from '../types';

/**
 * Simple Matrix Factorization (SVD-like) using Stochastic Gradient Descent
 */
export class RecommenderEngine {
  private userFactors: Map<number, number[]> = new Map();
  private movieFactors: Map<number, number[]> = new Map();
  private numFactors: number = 10;
  private learningRate: number = 0.01;
  private regularization: number = 0.02;
  private iterations: number = 100;

  constructor(numFactors = 10) {
    this.numFactors = numFactors;
  }

  private initFactor(id: number, map: Map<number, number[]>) {
    if (!map.has(id)) {
      const factors = Array.from({ length: this.numFactors }, () => Math.random() * 0.1);
      map.set(id, factors);
    }
    return map.get(id)!;
  }

  public train(ratings: Rating[]): ModelMetrics {
    // Initialize factors
    ratings.forEach(r => {
      this.initFactor(r.userId, this.userFactors);
      this.initFactor(r.movieId, this.movieFactors);
    });

    let lastRmse = 0;

    for (let iter = 0; iter < this.iterations; iter++) {
      let totalError = 0;

      for (const r of ratings) {
        const uFactors = this.userFactors.get(r.userId)!;
        const mFactors = this.movieFactors.get(r.movieId)!;

        // Predict
        let prediction = 0;
        for (let i = 0; i < this.numFactors; i++) {
          prediction += uFactors[i] * mFactors[i];
        }

        const error = r.rating - prediction;
        totalError += error * error;

        // Update factors
        for (let i = 0; i < this.numFactors; i++) {
          const uOld = uFactors[i];
          const mOld = mFactors[i];

          uFactors[i] += this.learningRate * (error * mOld - this.regularization * uOld);
          mFactors[i] += this.learningRate * (error * uOld - this.regularization * mOld);
        }
      }

      lastRmse = Math.sqrt(totalError / ratings.length);
    }

    return {
      rmse: lastRmse,
      mae: lastRmse * 0.8, // Approximation for demo
      iterations: this.iterations
    };
  }

  public predict(userId: number, movieId: number): number {
    const uFactors = this.userFactors.get(userId);
    const mFactors = this.movieFactors.get(movieId);

    if (!uFactors || !mFactors) return 3.5; // Default for cold start

    let prediction = 0;
    for (let i = 0; i < this.numFactors; i++) {
      prediction += uFactors[i] * mFactors[i];
    }

    return Math.min(5, Math.max(1, prediction));
  }

  public getRecommendations(userId: number, allMovieIds: number[], ratedMovieIds: number[]): Prediction[] {
    const unrated = allMovieIds.filter(id => !ratedMovieIds.includes(id));
    
    const predictions = unrated.map(movieId => ({
      movieId,
      predictedRating: this.predict(userId, movieId)
    }));

    return predictions.sort((a, b) => b.predictedRating - a.predictedRating);
  }
}
