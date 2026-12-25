import { Link } from "react-router-dom";
import "./Landing.css";
import productsShot from "../assets/products.png";
import { CATEGORIES } from "../utils/format";

const icons = {
  "Rice & Grains": "🌾", Pulses: "🫘", "Oil & Ghee": "🛢️", Spices: "🌶️",
  Vegetables: "🥦", Fruits: "🥭", Dairy: "🥛", Snacks: "🍪",
};

const how = [
  ["Pick a store", "Search by store name or village and see which are open."],
  ["Fill your cart", "Add items from one store and adjust quantities."],
  ["Pay on delivery", "Enter your village and address, then pay in cash when it arrives."],
];

const faqs = [
  ["How do I pay?", "Cash on delivery. You pay when your groceries arrive."],
  ["Can I cancel an order?", "Yes, as long as the store has not accepted it yet."],
  ["Can I order from two stores at once?", "Each order is from one store. Place a separate order for the second."],
  ["How do I sell here?", "Sign up as a store owner, add your store details and list your products."],
];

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
            <Link className="btn btn-primary" to="/register?role=store">Register your store</Link>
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
      <section>
      <div className="hiall" >hi all</div>
      </section>

      <section className="container lp-sec">
        <h2>What you can order</h2>
        <div className="lp-cats">
          {CATEGORIES.filter((c) => icons[c]).map((c) => (
            <Link key={c} to="/stores">
              <span aria-hidden="true">{icons[c]}</span>
              {c}
            </Link>
          ))}
        </div>
      </section>
      <div className="hiall">hia ll</div>

      <section className="container lp-sec">
        <h2>Ordering takes three steps</h2>
        <ol className="lp-how">
          {how.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <div className="hiall">hi all</div>

      <section className="container lp-sec">
        <h2>See prices and stock before you order</h2>
        <img className="lp-shot" src={productsShot} alt="A store's product list with prices and Add to cart buttons" />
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
      <div className="hiall">hi all</div>

      <section className="container lp-sec lp-faq">
        <h2>Common questions</h2>
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <section className="container lp-sec lp-cta">
        <h2>Your village store is a few taps away</h2>
        <Link className="btn btn-primary" to="/stores">Browse stores</Link>
      </section>

      <footer className="container lp-foot">
        <span>మన పల్లె మార్ట్ (Mana Palle Mart)</span>
        <Link to="/login">Login</Link>
      </footer>
    </main>
  );
}
