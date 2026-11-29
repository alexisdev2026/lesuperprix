const MESSAGES = [
  "Contact : contact@superprix.com — Réponse sous 48h",
  "Ventes Flash jusqu'à -50% aujourd'hui",
  "Commandez maintenant, payez quand le livreur arrive",
  "Livraison express Abidjan en 24–48h",
  "+10 000 clients satisfaits en Côte d'Ivoire",
];

export default function TickerBanner() {
  const repeated = [...MESSAGES, ...MESSAGES];

  return (
    <div className="bg-brand-navy text-white overflow-hidden h-9 flex items-center">
      <div className="flex animate-marquee whitespace-nowrap">
        {repeated.map((msg, i) => (
          <span key={i} className="text-xs font-medium px-12 tracking-wide opacity-90">
            {msg}
          </span>
        ))}
      </div>
    </div>
  );
}
