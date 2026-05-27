const MESSAGES = [
  "🔥 Ventes Flash jusqu'à -40% aujourd'hui",
  "💵 Payez cash quand le livreur arrive",
  "🚚 Livraison express Abidjan en 24h",
  "⭐ +10 000 clients satisfaits en Côte d'Ivoire",
];

export default function TickerBanner() {
  const repeated = [...MESSAGES, ...MESSAGES];

  return (
    <div className="bg-brand-orange text-white overflow-hidden h-8 flex items-center">
      <div className="flex animate-marquee whitespace-nowrap">
        {repeated.map((msg, i) => (
          <span key={i} className="text-sm font-semibold px-8">
            {msg}
          </span>
        ))}
      </div>
    </div>
  );
}
