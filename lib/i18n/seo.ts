import type { Locale } from "./config";

/**
 * Search titles (≤ 60 characters; " | NameMog" is added only when it still fits) and meta descriptions (135–155 characters) for the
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
      description: "Puntúa y compara nombres de dominio por marca, SEO y claridad para la IA, y comprueba la disponibilidad y el precio de cada uno antes de comprar.",
    },
    "/blog/premium-domain-brokers-compared": {
      title: "Brókeres de nombres de dominio: tarifas, mínimos y custodia",
      description: "Qué cuestan los servicios de corretaje de dominios: comisión, mínimo, anticipo, confidencialidad y custodia de dieciséis brókeres, según su propia página.",
    },
    "/blog/where-to-sell-a-domain-commissions-and-payouts": {
      title: "Dónde vender un dominio: comisiones y lo que te queda",
      description: "Porkbun cobra un 7 % y Afternic hasta un 30 %: comisiones para el vendedor, métodos y plazos de cobro, y lo que te queda a tres precios de venta.",
    },
    "/blog/domain-broker-fees-buyer-and-seller": {
      title: "Tarifas de brókeres de dominios: comprador y vendedor",
      description: "Lo que cobran los brókeres de dominios al comprador y al vendedor: pago inicial, comisión, mínimo y total para tres importes, según cada bróker.",
    },
    "/guides/alternatives-when-the-domain-name-you-want-is-taken": {
      title: "Cómo comprar un dominio ya registrado: vías y costos",
      description: "Compra un dominio registrado: comprueba si está en venta, usa el marketplace o un bróker, contacta al dueño por WHOIS/RDAP o haz backorder. Costo y plazo.",
    },
    "/guides/how-to-find-out-who-owns-a-domain": {
      title: "Quién es el dueño de un dominio: WHOIS, RDAP y .de",
      description: "Averigua el dueño de un dominio con ICANN Lookup (RDAP) o la consulta .de de DENIC: qué muestra cada una y cómo contactar o pedir los datos del titular.",
    },
  },
  "pt-br": {
    "/": {
      title: "Pontuação e comparação de nomes de domínio | NameMog",
      description: "Pontue e compare nomes de domínio por marca, SEO e clareza para IA, e confira a disponibilidade e o preço de cada um antes de comprar o seu domínio.",
    },
    "/blog/premium-domain-brokers-compared": {
      title: "Corretores de nomes de domínio: taxas, mínimos e custódia",
      description: "Quanto custam os serviços de corretagem de domínios: comissão, mínimo, adiantamento, sigilo e custódia de dezesseis corretores, da página de cada um.",
    },
    "/blog/where-to-sell-a-domain-commissions-and-payouts": {
      title: "Onde vender um domínio: comissões e quanto sobra",
      description: "A Porkbun cobra 7% e a Afternic até 30%: comissões para o vendedor, formas e prazos de pagamento nos marketplaces e quanto sobra em três preços de venda.",
    },
    "/blog/domain-broker-fees-buyer-and-seller": {
      title: "Taxas de corretores de domínios: comprador e vendedor",
      description: "Quanto os corretores de domínios cobram do comprador e do vendedor: pagamento inicial, comissão, mínimo e total em três valores de negócio.",
    },
    "/guides/alternatives-when-the-domain-name-you-want-is-taken": {
      title: "Como comprar um domínio já registrado: vias e custos",
      description: "Compre um domínio registrado: veja se está à venda, use o marketplace ou um corretor, contate o dono via WHOIS/RDAP ou faça backorder. Custos e prazos.",
    },
    "/guides/how-to-find-out-who-owns-a-domain": {
      title: "Quem é o dono de um domínio: WHOIS, RDAP e .de",
      description: "Descubra o dono de um domínio com o ICANN Lookup (RDAP) ou a consulta .de da DENIC: o que cada uma mostra e como contatar o titular ou pedir os dados.",
    },
  },
  de: {
    "/blog/what-a-domain-is-worth-2026-reported-sales": {
      title: "Wie viel ist meine Domain wert? Verkaufspreise 2026",
      description: "Mediane und Quartile aus 5.358 gemeldeten Domainverkäufen 2026 nach Endung, Länge, Worttyp und Verkaufsplatz, mit Bewertungstools im Vergleich.",
    },
    "/": {
      title: "Domainnamen bewerten und vergleichen | NameMog",
      description: "Domainnamen nach Marke, SEO und KI-Klarheit bewerten und nebeneinander vergleichen, dann vor dem Kauf die Verfügbarkeit und den Preis jedes Namens prüfen.",
    },
    "/blog/premium-domain-brokers-compared": {
      title: "Domain-Broker im Vergleich: Gebühren, Minimum, Treuhand",
      description: "Was Domain-Brokerage kostet: Provision, Mindestbetrag, Vorschuss, Vertraulichkeit und Treuhand bei sechzehn Domain-Brokern, von der Seite jedes Brokers.",
    },
    "/blog/where-to-sell-a-domain-commissions-and-payouts": {
      title: "Domain verkaufen: Marktplatz-Provisionen im Vergleich",
      description: "Porkbun nimmt 7 %, Afternic bis zu 30 %: Verkäuferprovisionen, Auszahlungswege und -zeiten der Domain-Marktplätze und was bei drei Preisen bleibt.",
    },
    "/blog/domain-broker-fees-buyer-and-seller": {
      title: "Domain-Broker-Gebühren für Käufer und Verkäufer",
      description: "Was Domain-Broker Käufern und Verkäufern berechnen: Vorabgebühr, Provision, Mindestbetrag und Gesamtkosten bei drei Geschäftsgrößen, je Broker.",
    },
    "/guides/alternatives-when-the-domain-name-you-want-is-taken": {
      title: "Vergebene Domain kaufen: Wege, Kosten und Dauer",
      description: "Vergebene Domain kaufen: Angebot prüfen, Marktplatz oder Broker nutzen, Inhaber per WHOIS/RDAP kontaktieren oder Backorder. Kosten und Dauer je Weg.",
    },
    "/guides/how-to-find-out-who-owns-a-domain": {
      title: "Domain-Inhaber herausfinden: Whois, RDAP und DENIC (.de)",
      description: "Domain-Inhaber herausfinden: ICANN Lookup (RDAP) oder DENIC-Domainabfrage für .de. Was sie zeigen, warum Privatpersonen verborgen sind, wie Sie anfragen.",
    },
  },
};
