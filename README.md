# Gold — Movie Review App

Gold is a React and Spring Boot app for browsing movies, watching trailers, and posting reviews. You can browse without an account; sign in to post a review.

## Run locally

1. Install Java 25 and Node.js (tested with Node 24), and start or provision MongoDB. For a populated homepage, import movie documents into the `movies` collection with fields such as `imdbId`, `title`, `genres`, `poster`, `backdrops`, and `trailerLink`. The app does not fetch or seed a catalog automatically.
2. From the project root, run `cd backend && SPRING_MONGODB_URI='mongodb://localhost:27017/movie-review' ./mvnw spring-boot:run`. Replace the URI for your setup. Alternatively, use an untracked root `.env` with `MONGO_USER`, `MONGO_PASSWORD`, `MONGO_CLUSTER`, and `MONGO_DB_NAME` for Atlas. URI credentials with special characters must be percent-encoded.
3. In a second terminal at the project root, run `cd frontend && npm ci && npm start`, then open `http://localhost:3000`. The development server proxies `/api` requests to `http://localhost:8080`.

Build the backend with `./mvnw package` in `backend`, and the frontend with `npm run build` in `frontend`.

For deployment, serve the frontend and `/api` on the same HTTPS origin. Forward `/api/*` to Spring Boot and serve `index.html` for other frontend routes so that direct links and refreshes work. YouTube may block in-app playback for particular videos; the trailer page also links directly to YouTube.
