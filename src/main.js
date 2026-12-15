
const services = [
  { name: "ऑनलाइन बेसिक जन्म कुंडली", price: "निःशुल्क" },
  { name: "विस्तृत जन्म कुंडली रिपोर्ट", price: "₹199" },
  { name: "कुंडली मिलान", price: "₹151" },
  { name: "विवाह संबंधी परामर्श", price: "₹301" },
  { name: "करियर एवं व्यवसाय परामर्श", price: "₹301" },
  { name: "व्यक्तिगत ज्योतिष परामर्श (15 मिनट)", price: "₹501" },
  { name: "विस्तृत ज्योतिष परामर्श (30 मिनट)", price: "₹901" }
];

const serviceCardsHTML = services.map(service => {
  const message = encodeURIComponent(
    `नमस्ते, मुझे ${service.name} बुक करनी है। शुल्क: ${service.price}। कृपया बुकिंग की जानकारी दें।`
  );

  return `
    <article class="service-card">
      <h3>${service.name}</h3>
      <p class="service-price">${service.price}</p>
      <a class="booking-btn"
         href="https://wa.me/918986034443?text=${message}"
         target="_blank" rel="noopener">
        बुकिंग करें
      </a>
    </article>
  `;
}).join("");

const extraSections = `
  <section class="card service-section" id="services">
    <h2>हमारी ज्योतिष सेवाएँ एवं शुल्क</h2>
    <div class="service-grid">
      ${serviceCardsHTML}
    </div>
  </section>

  <section class="card" id="contact">
    <h2>संपर्क एवं ऑनलाइन बुकिंग</h2>
    <p><strong>ASTRO SUMAN PANDIT</strong></p>
    <p>मोबाइल: <a href="tel:8986034443">8986034443</a></p>
    <p>ईमेल: <a href="mailto:panditastrosuman@gmail.com">panditastrosuman@gmail.com</a></p>
    <p>भुगतान: UPI उपलब्ध है। भुगतान विवरण बुकिंग के समय प्राप्त करें।</p>
  </section>
`;

const siteFooter = document.querySelector('.site-footer');
if (siteFooter) {
  siteFooter.insertAdjacentHTML('beforebegin', extraSections);
}
