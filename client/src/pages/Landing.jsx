import { Link } from "react-router-dom";
import "./Landing.css";

const steps = [
  ["Placed", "You send your order to one store."],
  ["Accepted", "The store confirms it can fill it."],
  ["Shipped", "Your groceries are on the way."],
  ["Delivered", "Pay in cash at your door."],
];

export default function Landing() {
  return (
    <main className="lp">
      <section className="container lp-hero">
        <div>
          <p className="lp-telugu" lang="te">మన పల్లె, మన దుకాణం</p>
          <h1>Order groceries from stores near your village</h1>
          <p className="lp-lead">
            Choose a nearby store, fill your cart and pay cash when it arrives.
          </p>
          <div className="lp-actions">
            <Link className="btn btn-primary" to="/stores">Browse stores</Link>
            <Link className="btn btn-outline" to="/register?role=store">Register your store</Link>
          </div>
        </div>

        <div className="lp-slip">
          <h2>How your order travels</h2>
          <ol>
            {steps.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="lp-band">
        <div className="container lp-two">
          <div>
            <h2>For villagers</h2>
            <ul>
              <li>Find stores by name, village or town, and see which are open.</li>
              <li>Check prices, units and stock before you order.</li>
              <li>Follow your order, or cancel it before the store accepts.</li>
            </ul>
            <Link className="btn btn-primary" to="/register">Create your account</Link>
          </div>
          <div>
            <h2>For store owners</h2>
            <ul>
              <li>List your products and keep stock up to date.</li>
              <li>Accept, reject, ship and deliver orders from one screen.</li>
              <li>See today's orders, revenue and low-stock items.</li>
            </ul>
            <Link className="btn btn-outline" to="/register?role=store">Start selling</Link>
          </div>
        </div>
      </section>

      <footer className="container lp-foot">
        <span>మన పల్లె మార్ట్ (Mana Palle Mart)</span>
        <Link to="/login">Login</Link>
      </footer>
    </main>
  );
}
