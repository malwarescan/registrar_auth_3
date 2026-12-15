import type { Locale } from "./config";

/**
 * Search titles (≤ 60 characters before " | NameMog") and meta descriptions (≤ 155 characters) for the
 * localized pages, written in the editorial review pass. The English <title> and description are the
 * post or guide title and its answer-first lead, which run 70–250 characters; the localized head uses
 * these shorter versions instead, and the H1 and lead on the page stay the full translations.
 * scripts/qa-i18n.tsx enforces the lengths.
 */
type Seo = { title: string; description: string };

export const SEO: Record<Locale, Record<string, Seo>> = {
  es: {
    "/": {
      title: "Puntuación y comparación de nombres de dominio | NameMog",
      description: "Puntúa y compara nombres de dominio por marca, SEO y claridad para la IA, y comprueba la disponibilidad y el precio antes de comprar.",
    },
    "/blog/premium-domain-brokers-compared": {
      title: "Brókeres de dominios premium: tarifas, mínimos y custodia",
      description: "Comisiones, mínimos, anticipos, confidencialidad y custodia de dieciséis brókeres de dominios premium, según la página de cada uno y con fecha.",
    },
    "/blog/where-to-sell-a-domain-commissions-and-payouts": {
      title: "Dónde vender un dominio: comisiones y lo que te queda",
      description: "Comisiones para el vendedor, métodos y plazos de cobro en los marketplaces de dominios, con lo que te queda a tres precios de venta.",
    },
    "/blog/domain-broker-fees-buyer-and-seller": {
      title: "Tarifas de brókeres de dominios: comprador y vendedor",
      description: "Lo que cobran los brókeres de dominios al comprador y al vendedor: pago inicial, comisión, mínimo y total para tres importes, según cada bróker.",
    },
    "/guides/alternatives-when-the-domain-name-you-want-is-taken": {
      title: "Dominio registrado: ¿en venta, vendedor o alternativa?",
      description: "Si el dominio ya está registrado: comprueba si está en venta, contacta al vendedor o a un bróker, haz backorder o elige otra opción, con costos y plazos.",
    },
    "/guides/how-to-find-out-who-owns-a-domain": {
      title: "Cómo saber quién es el dueño de un dominio (guía 2026)",
      description: "Busca el dominio en ICANN Lookup (RDAP) para ver registrador, fechas y estado. Si el titular es privado: reenvío de contacto o solicitud de divulgación.",
    },
  },
  "pt-br": {
    "/": {
      title: "Pontuação e comparação de nomes de domínio | NameMog",
      description: "Pontue e compare nomes de domínio por marca, SEO e clareza para IA, e confira disponibilidade e preço antes de comprar.",
    },
    "/blog/premium-domain-brokers-compared": {
      title: "Corretores de domínios premium: taxas, mínimos e custódia",
      description: "Comissões, mínimos, adiantamentos, sigilo e custódia de dezesseis corretores de domínios premium, tirados da página de cada um, com data.",
    },
    "/blog/where-to-sell-a-domain-commissions-and-payouts": {
      title: "Onde vender um domínio: comissões e quanto sobra",
      description: "Comissões para o vendedor, formas e prazos de pagamento nos marketplaces de domínios, com quanto sobra em três preços de venda.",
    },
    "/blog/domain-broker-fees-buyer-and-seller": {
      title: "Taxas de corretores de domínios: comprador e vendedor",
      description: "Quanto os corretores de domínios cobram do comprador e do vendedor: pagamento inicial, comissão, mínimo e total em três valores de negócio.",
    },
    "/guides/alternatives-when-the-domain-name-you-want-is-taken": {
      title: "Domínio registrado: à venda, vendedor ou alternativa",
      description: "Se o domínio já foi registrado: veja se está à venda, fale com o vendedor ou um corretor, faça backorder ou escolha outra opção, com custos e prazos.",
    },
    "/guides/how-to-find-out-who-owns-a-domain": {
      title: "Como descobrir quem é o dono de um domínio (guia 2026)",
      description: "Pesquise o domínio no ICANN Lookup (RDAP) para ver registrador, datas e status. Se o titular for privado: encaminhamento ou pedido de divulgação.",
    },
  },
  de: {
    "/blog/what-a-domain-is-worth-2026-reported-sales": {
      title: "Wie viel ist meine Domain wert? Verkaufspreise 2026",
      description: "Mediane und Quartile aus 5.358 gemeldeten Domainverkäufen 2026 nach Endung, Länge, Worttyp und Verkaufsplatz, mit Bewertungstools im Vergleich.",
    },
    "/": {
      title: "Domainnamen bewerten und vergleichen | NameMog",
      description: "Domainnamen nach Marke, SEO und KI-Klarheit bewerten und vergleichen und vor dem Kauf Verfügbarkeit und Preis prüfen.",
    },
    "/blog/premium-domain-brokers-compared": {
      title: "Premium-Domain-Broker im Vergleich: Gebühren und Treuhand",
      description: "Provision, Mindestbetrag, Vorschuss, Vertraulichkeit und Treuhand bei sechzehn Premium-Domain-Brokern, von der Seite jedes Brokers, mit Datum.",
    },
    "/blog/where-to-sell-a-domain-commissions-and-payouts": {
      title: "Domain verkaufen: Marktplatz-Provisionen im Vergleich",
      description: "Verkäuferprovisionen, Auszahlungswege und -zeiten der Domain-Marktplätze, mit dem Betrag, der Ihnen bei drei Verkaufspreisen bleibt.",
    },
    "/blog/domain-broker-fees-buyer-and-seller": {
      title: "Domain-Broker-Gebühren für Käufer und Verkäufer",
      description: "Was Domain-Broker Käufern und Verkäufern berechnen: Vorabgebühr, Provision, Mindestbetrag und Gesamtkosten bei drei Geschäftsgrößen.",
    },
    "/guides/alternatives-when-the-domain-name-you-want-is-taken": {
      title: "Domain vergeben? Angebot, Verkäufer oder Alternative",
      description: "Wunschdomain vergeben? Verkaufsangebot prüfen, Verkäufer oder Broker erreichen, Backorder oder Alternative: Kosten und Fristen jedes Wegs.",
    },
    "/guides/how-to-find-out-who-owns-a-domain": {
      title: "Wem gehört eine Domain? So finden Sie es heraus (2026)",
      description: "Domain in ICANN Lookup (RDAP) nachschlagen: Registrar, Daten und Status. Bei privatem Inhaber: Kontakt-Weiterleitung oder Offenlegungsanfrage.",
    },
  },
};
