import { Link } from "@tanstack/react-router";
import "./NotFoundPage.css";

export default function NotFoundPage() {
  return (
    <main className="not-found">
      <p className="not-found__code">404</p>
      <h1 className="not-found__title">Page not found</h1>
      <p className="not-found__message">
        The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="not-found__link">
        Go to Dashboard
      </Link>
    </main>
  );
}
