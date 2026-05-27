const TRUST_ITEMS = [
  { icon: "💵", label: "Cash à la livraison", sub: "Payez quand le livreur arrive" },
  { icon: "🚚", label: "Livraison 24-48h", sub: "Partout à Abidjan" },
  { icon: "🔄", label: "Retours faciles", sub: "Sous 7 jours" },
  { icon: "⭐", label: "+10 000 clients", sub: "Satisfaits en Côte d'Ivoire" },
];

export default function TrustBar() {
  return (
    <div className="bg-gray-50 border border-gray-100 rounded-xl">
      <div className="grid grid-cols-2 md:grid-cols-4 divide-x-0 md:divide-x divide-y md:divide-y-0 divide-gray-100">
        {TRUST_ITEMS.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-3 px-4 py-4 md:py-5"
          >
            <span className="text-2xl flex-shrink-0" aria-hidden="true">
              {item.icon}
            </span>
            <div>
              <p className="font-display font-bold text-sm text-gray-800">
                {item.label}
              </p>
              <p className="text-xs text-gray-500 font-sans">{item.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
