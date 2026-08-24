import type { BusinessProfile, Scheme, SchemeMatch } from "@/lib/types";

/**
 * Plain-language explanation layer.
 *
 * Per the architecture, an LLM should only ever *explain* a decision that a
 * deterministic model already made — never decide eligibility itself. This
 * module is that explanation layer. It currently returns template-generated
 * text so the whole app runs with zero API keys. To swap in a real model,
 * replace the body of `explainMatch` with a call to the Claude API — the
 * function signature (deterministic match in, bilingual text out) does not
 * need to change, and callers never see the difference.
 */
export function explainMatch(
  match: Omit<SchemeMatch, "explanation" | "simpleExplanation">,
  profile: BusinessProfile,
): { en: string; hi: string } {
  const { scheme, eligible, unmatchedCriteria, staleData } = match;

  if (eligible) {
    const en = [
      `Based on what you told us, ${profile.businessName || "your business"} looks eligible for ${scheme.name}.`,
      scheme.benefits,
      staleData
        ? `This scheme's data was last checked on ${scheme.lastVerified}, which is a while ago — confirm the current rules before applying.`
        : `We last verified this scheme's rules on ${scheme.lastVerified}.`,
    ].join(" ");

    const hi = [
      `आपके द्वारा दी गई जानकारी के अनुसार, ${profile.businessName || "आपका व्यवसाय"} ${scheme.name} के लिए पात्र लग रहा है।`,
      scheme.benefits,
      staleData
        ? `इस योजना की जानकारी आखिरी बार ${scheme.lastVerified} को जांची गई थी, जो काफी समय पहले है — आवेदन से पहले मौजूदा नियम जरूर जांच लें।`
        : `हमने इस योजना के नियम आखिरी बार ${scheme.lastVerified} को सत्यापित किए थे।`,
    ].join(" ");

    return { en, hi };
  }

  const reasonsEn = unmatchedCriteria.join("; ");
  const reasonsHi = unmatchedCriteria.join("; ");

  const en = `${scheme.name} isn't a match right now because: ${reasonsEn || "your profile doesn't meet one or more criteria"}. ${scheme.description}`;
  const hi = `${scheme.name} अभी आपके लिए उपयुक्त नहीं है क्योंकि: ${reasonsHi || "आपकी प्रोफ़ाइल एक या अधिक शर्तें पूरी नहीं करती"}। ${scheme.description}`;

  return { en, hi };
}

/**
 * An even simpler tier for the "explain like I'm new to this" toggle —
 * shorter sentences, no jargon, no numbers beyond a yes/no. Same
 * mocked-template approach as `explainMatch`; a real model would just
 * receive a different prompt.
 */
export function explainMatchSimple(
  match: Omit<SchemeMatch, "explanation" | "simpleExplanation">,
): { en: string; hi: string } {
  const { scheme, eligible } = match;

  if (eligible) {
    return {
      en: `Good news — you can get ${scheme.name}. It gives you: ${scheme.benefits}`,
      hi: `अच्छी खबर — आप ${scheme.name} पा सकते हैं। इससे मिलता है: ${scheme.benefits}`,
    };
  }

  return {
    en: `Not yet — ${scheme.name} needs a few things your business doesn't have right now. Check the list below to see what's missing.`,
    hi: `अभी नहीं — ${scheme.name} के लिए कुछ चीज़ें चाहिए जो अभी आपके व्यवसाय में नहीं हैं। नीचे सूची में देखें कि क्या कमी है।`,
  };
}

export function explainCaDeferral(scheme: Scheme, language: "en" | "hi"): string {
  if (language === "hi") {
    return `यह अनुमान अनिश्चित है — आवेदन करने से पहले किसी CA या ${scheme.authority} के आधिकारिक स्रोत से पुष्टि करें।`;
  }
  return `This is a lower-confidence estimate — verify with a CA or the official ${scheme.authority} source before applying.`;
}
