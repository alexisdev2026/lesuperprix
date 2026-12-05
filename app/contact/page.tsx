import Link from "next/link";
import { Mail, MessageCircle, Clock, Phone, MapPin, ArrowRight } from "@/lib/icons";
import ContactForm from "@/app/aide/ContactForm";

export const metadata = {
  title: "Contact — Le Super Prix",
  description: "Contactez Le Super Prix. Réponse personnelle sous 48h.",
};

const CHANNELS = [
  {
    icon: Mail,
    label: "Email",
    value: "contact@lesuperprix.ci",
    note: "Réponse garantie sous 48h",
    href: "mailto:contact@lesuperprix.ci",
    accent: "bg-blue-50 border-blue-100 text-blue-600",
    dot: "bg-blue-500",
  },
  {
    icon: Phone,
    label: "WhatsApp",
    value: "+225 07 00 00 00 00",
    note: "Disponible 7j/7 · 8h – 20h",
    href: "https://wa.me/2250700000000",
    accent: "bg-green-50 border-green-100 text-green-600",
    dot: "bg-green-500",
  },
  {
    icon: MessageCircle,
    label: "Chat en direct",
    value: "Assistante IA — Line",
    note: "Réponse immédiate 24h/24",
    href: null,
    accent: "bg-brand-orange/8 border-brand-orange/20 text-brand-orange",
    dot: "bg-brand-orange",
  },
];

const TOPICS = [
  { icon: "📦", label: "Suivi de commande" },
  { icon: "🚚", label: "Livraison & délais" },
  { icon: "💵", label: "Paiement cash" },
  { icon: "↩️", label: "Retours & remboursements" },
  { icon: "🏪", label: "Devenir vendeur" },
  { icon: "🔧", label: "Problème technique" },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      {/* Header banner */}
      <div className="bg-brand-navy text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white/80 text-xs font-bold px-3 py-1 rounded-full mb-4 font-sans">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Support disponible
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-3">
            Comment pouvons-nous vous aider ?
          </h1>
          <p className="text-white/60 text-sm md:text-base max-w-xl mx-auto font-sans leading-relaxed">
            Une question sur une commande, une livraison ou un retour ?
            Notre équipe répond personnellement à chaque message.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10 -mt-6">
        {/* Sujets fréquents */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-8">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 font-sans">
            Sujets fréquents
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {TOPICS.map((t) => (
              <Link
                key={t.label}
                href={`/aide?q=${encodeURIComponent(t.label)}`}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-gray-50 hover:bg-brand-orange/5 hover:border-brand-orange/20 border border-transparent transition-all group"
              >
                <span className="text-lg">{t.icon}</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-brand-orange transition-colors font-sans">
                  {t.label}
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <Link
              href="/aide"
              className="inline-flex items-center gap-1 text-xs text-brand-orange font-semibold hover:underline font-sans"
            >
              Voir toute la FAQ
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Canaux de contact */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="font-display font-bold text-base text-gray-900 mb-1">Nous contacter</h2>

            {CHANNELS.map((ch) => (
              <div
                key={ch.label}
                className={`flex items-start gap-3 border rounded-xl p-4 ${ch.accent}`}
              >
                <div className="w-9 h-9 rounded-lg bg-white/70 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <ch.icon size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${ch.dot}`} />
                    <p className="text-[11px] font-bold uppercase tracking-wider opacity-70 font-sans">{ch.label}</p>
                  </div>
                  {ch.href ? (
                    <a
                      href={ch.href}
                      target={ch.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="text-sm font-bold hover:underline underline-offset-2 font-sans block"
                    >
                      {ch.value}
                    </a>
                  ) : (
                    <p className="text-sm font-bold font-sans">{ch.value}</p>
                  )}
                  <p className="text-xs opacity-60 mt-0.5 font-sans">{ch.note}</p>
                </div>
              </div>
            ))}

            {/* Adresse / zone */}
            <div className="flex items-start gap-3 bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                <MapPin size={17} className="text-gray-500" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5 font-sans">
                  Zone de livraison
                </p>
                <p className="text-sm font-bold text-gray-900 font-sans">Abidjan & grande Côte d'Ivoire</p>
                <p className="text-xs text-gray-400 mt-0.5 font-sans">Livraison 24–48h · Paiement cash</p>
              </div>
            </div>

            {/* Horaires */}
            <div className="bg-brand-navy/5 border border-brand-navy/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={14} className="text-brand-navy" />
                <p className="text-xs font-bold text-brand-navy uppercase tracking-wide font-sans">Horaires support</p>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-sans">
                  <span className="text-gray-600">Lun – Sam</span>
                  <span className="font-semibold text-gray-900">8h00 – 20h00</span>
                </div>
                <div className="flex justify-between text-xs font-sans">
                  <span className="text-gray-600">Dimanche</span>
                  <span className="font-semibold text-gray-900">9h00 – 17h00</span>
                </div>
              </div>
            </div>
          </div>

          {/* Formulaire */}
          <div className="lg:col-span-3 bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                <Mail size={17} className="text-brand-orange" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-gray-900">Envoyer un message</h2>
                <p className="text-xs text-gray-400 font-sans">Réponse sous 48h garantie</p>
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
