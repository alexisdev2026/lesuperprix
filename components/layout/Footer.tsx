import Link from "next/link";

const NAV_LINKS = [
  { label: "Accueil", href: "/" },
  { label: "Catégories", href: "/categories" },
  { label: "Ventes Flash", href: "/ventes-flash" },
  { label: "Aide", href: "/aide" },
];

const ACCOUNT_LINKS = [
  { label: "Connexion", href: "/connexion" },
  { label: "Inscription", href: "/inscription" },
  { label: "Mes commandes", href: "/compte/commandes" },
  { label: "Mes favoris", href: "/compte/favoris" },
];

const ABOUT_LINKS = [
  { label: "À propos", href: "/aide" },
  { label: "Vendeurs", href: "/vendeur/inscription" },
  { label: "Contact", href: "/aide" },
  { label: "FAQ", href: "/aide" },
];

export default function Footer() {
  return (
    <footer className="bg-brand-navy text-white">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1 — Brand */}
          <div>
            <p className="font-display text-2xl font-extrabold text-brand-orange mb-2">
              Ofonanci
            </p>
            <p className="text-sm text-gray-300 font-sans mb-3">
              Shopping simplifié en Côte d'Ivoire
            </p>
            <p className="text-sm font-semibold text-green-400">
              💵 Paiement cash à la livraison uniquement
            </p>
          </div>

          {/* Col 2 — Navigation */}
          <div>
            <h3 className="font-display font-bold text-sm uppercase tracking-wide mb-3 text-gray-200">
              Navigation
            </h3>
            <ul className="space-y-2">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-300 hover:text-white transition-colors font-sans"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3 — Mon compte */}
          <div>
            <h3 className="font-display font-bold text-sm uppercase tracking-wide mb-3 text-gray-200">
              Mon compte
            </h3>
            <ul className="space-y-2">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-300 hover:text-white transition-colors font-sans"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4 — A propos */}
          <div>
            <h3 className="font-display font-bold text-sm uppercase tracking-wide mb-3 text-gray-200">
              A propos
            </h3>
            <ul className="space-y-2">
              {ABOUT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-300 hover:text-white transition-colors font-sans"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400 font-sans">
          <p>&copy; {new Date().getFullYear()} Ofonanci CI. Tous droits reservés.</p>
          <p>Fait avec ❤️ en Côte d'Ivoire</p>
        </div>
      </div>
    </footer>
  );
}
