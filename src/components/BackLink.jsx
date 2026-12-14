import { Link } from "react-router-dom";

function BackLink({ to, children }) {
  return (
    <Link
      to={to}
      className="btn border-mist-dark bg-mist text-ink hover:bg-mist-hover"
    >
      {children}
    </Link>
  );
}

export default BackLink;
