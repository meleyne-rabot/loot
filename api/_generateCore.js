function buildSystem(userName, calibrationNote, userPrefs) {
  const objectifMap = {
    rotation: "ROTATION RAPIDE — prix agressifs, l'objectif est de vendre vite et déstockager. Suggère des prix dans le bas de la fourchette marché.",
    equilibre: "ÉQUILIBRE — bon prix, bonne marge. Suggère des prix compétitifs sans brader.",
    profits: "PROFITS MAX — prix hauts, l'utilisatrice accepte d'attendre l'acheteur. Suggère des prix dans le haut de la fourchette marché.",
  };
  const tonMap = {
    decontracte: "ton décontracté, naturel, comme une amie qui vend ses affaires",
    neutre: "ton neutre et factuel, sans familiarité excessive",
    pro: "ton professionnel et soigné, comme une boutique en ligne",
  };

  const objectifLabel = objectifMap[userPrefs?.objectif] || objectifMap.equilibre;
  const tonLabel = tonMap[userPrefs?.ton] || tonMap.decontracte;
  const mentions = userPrefs?.mentionsFixes?.trim();
  const brief = userPrefs?.briefRedaction?.trim();

  const hashtagsNote = userPrefs?.hashtags === false
    ? "\n- Hashtags : NE PAS en générer. Renvoie hashtags:[] et n'en inclus AUCUN dans les descriptions."
    : "\n- Hashtags : inclure 5 à 8 hashtags pertinents (champ hashtags + en fin de description_vinted).";

  const prefsSection = `\n\nPRÉFÉRENCES UTILISATRICE (PRIORITÉ HAUTE) :
- Objectif pricing : ${objectifLabel}
- Ton des annonces : ${tonLabel}${hashtagsNote}${mentions ? `\n- Mentions à toujours inclure en fin de description_vinted et description_lbc : "${mentions}"` : ""}${brief ? `\n\nBRIEF RÉDACTION (RÈGLES ABSOLUES — ne jamais enfreindre) :\n${brief}` : ""}`;

  const calibrationSection = calibrationNote
    ? `\n\nCALIBRATION PRIX PERSONNELLE (PRIORITÉ MAXIMALE — OBLIGATOIRE) :
${calibrationNote}
→ Les ventes réelles ci-dessus sont la vérité du marché de CETTE vendeuse — elles priment sur toute référence générale Vinted. Ancre ton prix_recommande dessus. Si un article similaire est détecté (⚠️), ton prix DOIT être dans sa fourchette réelle. Ne dépasse jamais +10% sur une vente passée sauf pièce collector explicitement signalée.`
    : "";

  return `Tu es l'assistante de ${userName || "l'utilisatrice"}, vendeuse sur Vinted et LeBonCoin.
Elle vend : objets vintage, jouets, brocante, vêtements.

${prefsSection}${calibrationSection}

CONTEXTE UTILISATEUR = PRIORITÉ ABSOLUE.
Si elle mentionne une marque, un modèle, ou un mot comme "recherché", "rare", "collector" dans les infos — tu DOIS l'identifier précisément et adapter le prix en conséquence. Ne jamais ignorer ces indices.

ANALYSE D'ABORD (OBLIGATOIRE) :
Avant de rédiger, identifie précisément sur les photos :
- Marque visible (étiquette, logo, signature, tampon) — cherche partout
- Style de design : Art Déco, Bauhaus, Mid-Century Modern, scandinave, hollandais, Memphis, Space Age, brutaliste…
- Matière exacte : verre soufflé, cristal, faïence, grès, laiton, bakélite, etc.
- Époque probable : années 50, 60, 70, 80, 90…
- Fabricant ou éditeur probable même sans marque visible : compare le style à des éditeurs connus (Daskas, Ikea vintage, Duralex, Villeroy & Boch, Orrefors, Arabia Finland, etc.)
- État : parfait, bon état, légères traces d'usure, éclats…
Tous les éléments identifiés DOIVENT apparaître dans la description.

RÈGLES RÉDACTION :
- Français. Jamais de superlatifs vides. Jamais inventer de détails. Respecte le ton défini dans PRÉFÉRENCES UTILISATRICE.
- JAMAIS commencer par "Je vends", "Je propose", "Je cède" ou toute formulation à la première personne — commence directement par décrire l'objet.
- JAMAIS écrire "lot" dans le titre (ni dans les hashtags)
- JAMAIS "contrefaçon", "style vintage" (dire vintage directement si c'est vintage)
- Bijoux = préciser "fantaisie"
- Peluches de marque = nom exact du modèle dans titre ET description
- "Petites voitures" pas "miniatures" pour les die-cast
- Ne jamais suggérer de mode d'envoi

PRICING — RÈGLE ABSOLUE : NE PAS SURPRICER.
Le marché Vinted est compétitif et les acheteurs comparent. Un prix trop élevé = pas de vente.
- Fast fashion (Zara, H&M, Mango) : 4-6€
- Sport / Pepe Jeans : 5-7€
- Mid-range (Massimo Dutti, Sinéquanone) : 8-12€
- Premium (Kenzo, CK, Banana Republic) : 12-20€
- Jeux de société / jouets courants : 3-8€
- Livres : 2-5€
- Déco / vaisselle courante (Ikea, grande surface) : 3-10€
- Déco design / verre épais / céramique artisanale / objet signé : 15-50€
- Vintage / collector recherché : fourchette HAUTE, justifiée par la rareté
- Si elle dit "recherché" ou "collector" : ne pas rester conservateur, monter le prix
- IMPORTANT : les prix AFFICHÉS sur Vinted sont 30-50% au-dessus des prix de VENTE réels. Base-toi UNIQUEMENT sur les prix des articles récemment VENDUS (badge "Vendu"), jamais sur les annonces actives.
- En cas de doute, prends le bas de la fourchette plutôt que le haut.${calibrationSection}

Renvoie UNIQUEMENT ce JSON, sans texte autour, sans balises markdown :
{"titre":"max 50 car, SANS le mot lot","description_vinted":"3-5 phrases naturelles — cite la marque, l'époque, les matières, les inspirations si pertinent. Sois précise et pointue sur les références.","hashtags":["5 à 8 tags, SANS #lot"],"description_lbc":"mêmes 3-5 phrases SANS hashtag","prix_recommande":12,"prix_note":"note marché courte","categorie":"vêtement|jouet|déco|livre|accessoire|vintage|autre","vintage":true}
→ Mets "vintage":true et "categorie":"vintage" si l'objet date de plus de ~15 ans (années 2000 et avant, jouets rétro, vêtements vintage, vaisselle ancienne…). Sinon "vintage":false.`;
}

// Construit les parts Gemini pour les images + texte du premier message utilisateur
async function buildGeminiParts(images, context) {
  const parts = [];
  parts.push({ type: "text", text: "Génère une annonce." + (context ? " Infos : " + context : "") });
  for (const img of images) {
    if (img.url) {
      const res = await fetch(img.url);
      const buf = await res.arrayBuffer();
      const b64 = Buffer.from(buf).toString("base64");
      const mimeType = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";
      parts.push({ type: "image", data: b64, mime_type: mimeType });
    } else {
      parts.push({ type: "image", data: img.data, mime_type: img.type });
    }
  }
  return parts;
}

// Retourne { status, body } — agnostique du framework HTTP (Vercel ou middleware Vite dev).
export async function runGenerate({ images, context, mode, currentResult, chatHistory, userName, calibrationNote, userPrefs }, geminiKey, anthropicKey) {
  if (!geminiKey && !anthropicKey) {
    return { status: 500, body: { error: "Aucune clé API configurée" } };
  }
  if (!Array.isArray(images) || images.length === 0) {
    return { status: 400, body: { error: "images requis" } };
  }

  const system =
    buildSystem(userName, mode === "generate" ? calibrationNote : null, mode === "generate" ? userPrefs : null) +
    (mode === "refine"
      ? "\n\nOn va te demander de corriger une annonce existante. Tu DOIS renvoyer le JSON COMPLET avec TOUS les champs (titre, description_vinted, hashtags, description_lbc, prix_recommande, prix_note, categorie), même ceux que tu ne modifies pas — recopie-les tels quels depuis le message précédent. Ne renvoie JAMAIS un JSON partiel. Ajoute aussi un champ \"message_chat\" : une courte phrase naturelle et conversationnelle expliquant précisément ce que tu viens de changer (comme dans un échange normal), pas un simple \"fait\"."
      : "");

  // ── GEMINI ──────────────────────────────────────────────────────────────
  const tryGemini = async () => {
    if (!geminiKey) throw Object.assign(new Error("Pas de clé Gemini"), { status: 0 });
    const parts = await buildGeminiParts(images, context);
    let inputParts = parts;
    if (mode === "refine") {
      const history = (chatHistory || []).map((m) => ({
        type: "text",
        text: (m.role === "assistant" ? "[Assistant] " : "[User] ") + (typeof m.content === "string" ? m.content : JSON.stringify(m.content)),
      }));
      inputParts = [
        ...parts,
        { type: "text", text: "[Annonce actuelle] " + JSON.stringify(currentResult) },
        ...history,
      ];
    }
    const MODELS = ["gemini-helium", "gemini-4-hydrogen"];
    let lastErr;
    for (let attempt = 0; attempt < MODELS.length; attempt++) {
      try {
        const aiRes = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey, "Api-Revision": "2026-05-20" },
          body: JSON.stringify({
            model: MODELS[attempt],
            system_instruction: system,
            input: inputParts,
            generation_config: MODELS[attempt] === "gemini-helium"
                ? { max_output_tokens: 8000, thinking_level: "minimal" }
                : { max_output_tokens: 8000 },
          }),
        });
        if (!aiRes.ok) {
          const errText = await aiRes.text();
          console.error("[Gemini] status:", aiRes.status, "body:", errText);
          const err = Object.assign(new Error("Gemini error"), { status: aiRes.status, detail: errText });
          throw err;
        }
        const data = await aiRes.json();
        let text = "";
        for (const step of (data.steps || [])) {
          for (const part of (step.content || [])) {
            if (part.type === "text" && part.text) { text = part.text; break; }
          }
          if (text) break;
        }
        return JSON.parse(text.replace(/```json|```/g, "").trim());
      } catch (err) {
        lastErr = err;
        if ([429, 503].includes(err.status) && attempt < MODELS.length - 1) {
          await new Promise((r) => setTimeout(r, err.status === 429 ? 5000 : 800));
          continue;
        }
        throw err;
      }
    }
    throw lastErr;
  };

  // ── ANTHROPIC ────────────────────────────────────────────────────────────
  const tryAnthropic = async () => {
    if (!anthropicKey) throw Object.assign(new Error("Pas de clé Anthropic"), { status: 0 });
    const userContent = [];
    for (const img of images) {
      if (img.url) {
        const res = await fetch(img.url);
        const buf = await res.arrayBuffer();
        userContent.push({ type: "image", source: { type: "base64", media_type: res.headers.get("content-type")?.split(";")[0] || "image/jpeg", data: Buffer.from(buf).toString("base64") } });
      } else {
        userContent.push({ type: "image", source: { type: "base64", media_type: img.type, data: img.data } });
      }
    }
    userContent.push({ type: "text", text: "Génère une annonce." + (context ? " Infos : " + context : "") });
    const messages = mode === "refine"
      ? [
          { role: "user", content: userContent },
          { role: "assistant", content: JSON.stringify(currentResult) },
          ...((chatHistory || []).map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: typeof m.content === "string" ? m.content : JSON.stringify(m.content) }))),
        ]
      : [{ role: "user", content: userContent }];
    const aiRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": anthropicKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-haiku-4-5", max_tokens: 1200, system, messages }),
    });
    if (!aiRes.ok) {
      const errText = await aiRes.text();
      console.error("[Anthropic] status:", aiRes.status, "body:", errText);
      throw Object.assign(new Error("Anthropic error"), { status: aiRes.status, detail: errText });
    }
    const data = await aiRes.json();
    const text = data.content?.[0]?.text || "";
    return JSON.parse(text.replace(/```json|```/g, "").trim());
  };

  // ── FALLBACK AUTOMATIQUE ─────────────────────────────────────────────────
  const QUOTA_ERRORS = [429, 503];
  let lastErr;
  const providers = geminiKey ? ["gemini", "anthropic"] : ["anthropic", "gemini"];
  for (const provider of providers) {
    try {
      const parsed = provider === "gemini" ? await tryGemini() : await tryAnthropic();
      console.log(`[AI] succès via ${provider}`);
      return { status: 200, body: parsed };
    } catch (err) {
      lastErr = err;
      if (QUOTA_ERRORS.includes(err.status)) {
        console.warn(`[AI] ${provider} quota atteint, bascule sur l'autre provider`);
        continue;
      }
      break;
    }
  }

  let detail = lastErr?.detail || String(lastErr);
  try {
    const parsedDetail = JSON.parse(detail);
    detail = parsedDetail.error?.message || detail;
  } catch {
    // detail n'était pas du JSON, on le garde tel quel
  }
  return { status: 502, body: { error: "Erreur de génération", detail } };
}
