import { Mail, Clock, MessageCircle } from "@/lib/icons";
import ContactForm from "@/app/aide/ContactForm";

export const metadata = {
  title: "Contact — Le Super Prix",
  description: "Contactez Le Super Prix. Nous répondons sous 48h par email.",
};

const INFOS = [
  {
    icon:  Mail,
    label: "Email",
    value: "contact@superprix.com",
    note:  "Réponse sous 48h",
    color: "bg-blue-50 text-blue-600",
    href:  "mailto:contact@superprix.com",
  },
  {
    icon:  MessageCircle,
    label: "Chat IA",
    value: "Disponible sur le site",
    note:  "Réponse immédiate — 24h/24",
    color: "bg-brand-orange/10 text-brand-orange",
    href:  null,
  },
  {
    icon:  Clock,
    label: "Délai de réponse email",
    value: "48h maximum",
    note:  "Projet personnel — un seul développeur",
    color: "bg-purple-50 text-purple-600",
    href:  null,
  },
];

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* En-tête */}
      <div className="text-center mb-10">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-2">Contactez-nous</h1>
        <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
          Une question sur une commande, une livraison ou un retour ?
          Écrivez-moi — je réponds personnellement à chaque message.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Infos */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-display font-bold text-lg text-gray-900 mb-4">Nous joindre</h2>

          {INFOS.map((info) => (
            <div
              key={info.label}
              className="flex items-start gap-3 bg-white border border-gray-100 rounded-xl p-4 shadow-sm"
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${info.color}`}>
                <info.icon size={18} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">{info.label}</p>
                {info.href ? (
                  <a href={info.href} className="text-sm font-semibold text-brand-orange underline">
                    {info.value}
                  </a>
                ) : (
                  <p className="text-sm font-semibold text-gray-900">{info.value}</p>
                )}
                <p className="text-xs text-gray-400">{info.note}</p>
              </div>
            </div>
          ))}

          {/* Note projet */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">À propos</p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Le Super Prix est une plateforme développée en Côte d'Ivoire.
              Je fais de mon mieux pour répondre rapidement, merci de votre patience.
            </p>
          </div>
        </div>

        {/* Formulaire */}
        <div className="lg:col-span-3 bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
          <h2 className="font-display font-bold text-lg text-gray-900 mb-5">Envoyer un message</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
