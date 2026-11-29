export const metadata = {
  title: "Politique de confidentialité — Le Super Prix",
  description: "Politique de confidentialité et de protection des données personnelles de Le Super Prix.",
};

export default function ConfidentialitePage() {
  const lastUpdate = "11 juillet 2026";

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">
          Politique de confidentialité
        </h1>
        <p className="text-sm text-gray-400 font-sans">Dernière mise à jour : {lastUpdate}</p>
      </div>

      <div className="prose prose-gray max-w-none space-y-8 font-sans text-gray-700 text-[15px] leading-relaxed">

        <section>
          <h2 className="font-display font-bold text-xl text-gray-900 mb-3">1. Qui gère ce site ?</h2>
          <p>
            <strong>Le Super Prix</strong> est une plateforme de commerce en ligne opérant en Côte d'Ivoire,
            accessible à l'adresse <strong>www.lesuperprix.com</strong>.
            Nous proposons la vente de produits avec paiement exclusivement en cash à la livraison.
          </p>
          <p className="mt-2">
            Contact :{" "}
            <a href="mailto:contact@ofonanci.ci" className="text-brand-orange underline">
              contact@ofonanci.ci
            </a>
          </p>
        </section>

        <section>
          <h2 className="font-display font-bold text-xl text-gray-900 mb-3">2. Données collectées</h2>
          <p>Les données suivantes peuvent être collectées :</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li><strong>Données d'identification</strong> : nom, prénom, adresse email, numéro de téléphone.</li>
            <li><strong>Données de livraison</strong> : adresse, commune, ville.</li>
            <li><strong>Données de navigation</strong> : adresse IP, pages visitées, durée de session, type d'appareil.</li>
            <li><strong>Données de commande</strong> : historique d'achats, produits consultés, montants.</li>
            <li><strong>Données de newsletter</strong> : adresse email fournie lors de l'inscription.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display font-bold text-xl text-gray-900 mb-3">3. Finalités du traitement</h2>
          <p>Vos données sont utilisées pour :</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Gérer votre compte et vos commandes.</li>
            <li>Organiser la livraison et le paiement cash à réception.</li>
            <li>Vous envoyer des notifications SMS et email liées à vos commandes.</li>
            <li>Vous envoyer la newsletter (avec votre consentement).</li>
            <li>Améliorer la plateforme et personnaliser votre expérience.</li>
            <li>Prévenir la fraude et assurer la sécurité du site.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display font-bold text-xl text-gray-900 mb-3">4. Durée de conservation</h2>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li><strong>Données de compte</strong> : durée de l'inscription + 3 ans après la dernière activité.</li>
            <li><strong>Données de commande</strong> : 10 ans (obligations comptables).</li>
            <li><strong>Données de newsletter</strong> : jusqu'à désinscription.</li>
            <li><strong>Données de navigation</strong> : 13 mois maximum.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display font-bold text-xl text-gray-900 mb-3">5. Partage des données</h2>
          <p>Vos données peuvent être partagées avec :</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li><strong>Vendeurs partenaires</strong> : uniquement les données nécessaires à l'exécution de votre commande.</li>
            <li><strong>Prestataires logistiques</strong> : nom, adresse et téléphone pour la livraison.</li>
            <li><strong>Africa's Talking</strong> : envoi de SMS de notification.</li>
            <li><strong>SendGrid</strong> : envoi d'emails transactionnels.</li>
            <li><strong>Cloudflare</strong> : hébergement des fichiers et sécurité.</li>
          </ul>
          <p className="mt-2">Vos données ne sont jamais vendues à des tiers.</p>
        </section>

        <section>
          <h2 className="font-display font-bold text-xl text-gray-900 mb-3">6. Cookies</h2>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li><strong>Cookies essentiels</strong> : session, panier, authentification.</li>
            <li><strong>Cookies analytiques</strong> : mesure d'audience anonyme.</li>
            <li><strong>Cookies de préférences</strong> : mémorisation de vos choix.</li>
          </ul>
          <p className="mt-2">
            Vous pouvez gérer vos préférences via les paramètres de votre navigateur.
          </p>
        </section>

        <section>
          <h2 className="font-display font-bold text-xl text-gray-900 mb-3">7. Vos droits</h2>
          <p>Vous disposez des droits suivants sur vos données :</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li><strong>Accès</strong> : obtenir une copie de vos données.</li>
            <li><strong>Rectification</strong> : corriger des informations inexactes.</li>
            <li><strong>Effacement</strong> : demander la suppression de vos données.</li>
            <li><strong>Opposition</strong> : vous opposer au traitement à des fins marketing.</li>
            <li><strong>Désinscription newsletter</strong> : via le lien dans chaque email ou depuis votre compte.</li>
          </ul>
          <p className="mt-2">
            Pour exercer vos droits :{" "}
            <a href="mailto:contact@ofonanci.ci" className="text-brand-orange underline">
              contact@ofonanci.ci
            </a>
          </p>
        </section>

        <section>
          <h2 className="font-display font-bold text-xl text-gray-900 mb-3">8. Sécurité</h2>
          <p>
            Des mesures techniques adaptées sont mises en œuvre pour protéger vos données :
            chiffrement HTTPS, authentification JWT, accès restreint aux données sensibles.
          </p>
        </section>

        <section>
          <h2 className="font-display font-bold text-xl text-gray-900 mb-3">9. Modifications</h2>
          <p>
            Cette politique peut être mise à jour à tout moment. La date de dernière modification
            figure en haut de cette page. Les changements importants vous seront signalés par email.
          </p>
        </section>

        <div className="bg-brand-navy/5 border border-brand-navy/20 rounded-2xl p-6 mt-10">
          <h3 className="font-display font-bold text-gray-900 mb-2">Une question ?</h3>
          <p className="text-sm text-gray-600">
            Écrivez directement à{" "}
            <a href="mailto:contact@ofonanci.ci" className="text-brand-orange font-semibold underline">
              contact@ofonanci.ci
            </a>{" "}
            — je réponds sous 48h.
          </p>
        </div>

      </div>
    </div>
  );
}
