import { useState } from "react";
import PageHero, { Breadcrumbs } from "../components/PageHero";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <PageHero
        eyebrow="Support"
        title="Contact Us"
        text="Questions about sizing, shipping, or your order? Send a message."
      />
      <section className="section page-section contact-page">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
        <div className="contact-grid">
          <div>
            <h2>Store support</h2>
            <p>Email: hello@steavkicks.shop</p>
            <p>Hours: Mon–Sat, 9:00–18:00</p>
            <p>Address: 120 Mercer Street, New York</p>
          </div>
          <form className="contact-form" onSubmit={handleSubmit}>
            <label>
              Name
              <input type="text" name="name" required />
            </label>
            <label>
              Email
              <input type="email" name="email" required />
            </label>
            <label>
              Message
              <textarea name="message" rows="5" required />
            </label>
            <button type="submit" className="solid-cta">Send Message</button>
            {submitted && <p className="form-success">Thanks — we will reply within one business day.</p>}
          </form>
        </div>
      </section>
    </>
  );
}
