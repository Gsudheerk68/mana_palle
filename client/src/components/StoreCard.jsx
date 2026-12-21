import { Link } from "react-router-dom";

export default function StoreCard({ store }) {
  return (
    <Link to={`/stores/${store._id}`} className="card store-card">
      <div className="store-card-top">
        <h3>{store.name}</h3>
        <span className={`badge ${store.isOpen ? "badge-green" : "badge-grey"}`}>
          {store.isOpen ? "Open" : "Closed"}
        </span>
      </div>
      {store.description && <p className="muted store-desc">{store.description}</p>}
      <p className="store-meta">📍 {store.village}</p>
      <p className="muted store-meta">{store.address}</p>
      {store.phone && <p className="muted store-meta">📞 {store.phone}</p>}
    </Link>
  );
}
