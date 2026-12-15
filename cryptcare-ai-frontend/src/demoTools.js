export const tamilTopics = [
  {
    question: "இதயம் எப்படி வேலை செய்கிறது?",
    aliases: ["Explain how the human heart works in simple Tamil", "இதயம் எப்படி செயல்படுகிறது", "heart"],
    answer: "இதயம் நான்கு அறைகள் கொண்ட ஒரு தசை உறுப்பு. அதன் வலது பக்கம் இரத்தத்தை நுரையீரலுக்கு அனுப்புகிறது. அங்கே ஆக்சிஜனைப் பெற்ற இரத்தம் இதயத்தின் இடது பக்கத்துக்குத் திரும்புகிறது. அங்கிருந்து அது உடல் முழுவதும் செல்கிறது."
  },
  {
    question: "நீர்ச்சத்து என்றால் என்ன?",
    aliases: ["What does hydration mean in Tamil", "hydration", "உடலில் நீர்ச்சத்து என்றால் என்ன"],
    answer: "உடலின் செயல்பாடுகளுக்குத் தேவையான அளவு நீர் இருப்பதைப் போதுமான நீர்ச்சத்து என்கிறோம். உடல் வெப்பநிலையைக் கட்டுப்படுத்தவும் கழிவுகளை வெளியேற்றவும் நீர் உதவுகிறது."
  },
  {
    question: "நுரையீரல் என்ன செய்கிறது?",
    aliases: ["lungs", "நுரையீரல் எப்படி வேலை செய்கிறது", "Explain lungs in Tamil"],
    answer: "நாம் மூச்சை உள்ளிழுக்கும்போது காற்றில் உள்ள ஆக்சிஜன் நுரையீரல் வழியாக இரத்தத்தில் சேர்கிறது. இரத்தத்திலிருந்து கார்பன் டை ஆக்சைடு நுரையீரலுக்குச் சென்று மூச்சை வெளியே விடும்போது வெளியேறுகிறது."
  }
];

function normalize(text) {
  return text.normalize("NFC").trim().toLowerCase().replace(/[?.!]+$/, "").replace(/\s+/g, " ");
}

export function tamilReference(input) {
  const query = normalize(input);
  const topic = tamilTopics.find(item =>
    [item.question, ...item.aliases].some(alias => normalize(alias) === query &&
      /[\u0b80-\u0bff]|tamil/.test(query))
  );
  return topic?.answer;
}

// Ephemeral teaching exercise. Only a fixed sample is encrypted here.
export async function runRotationExercise() {
  const algorithm = { name: "AES-GCM", length: 256 };
  const generate = () => crypto.subtle.generateKey(algorithm, false, ["encrypt", "decrypt"]);
  const oldKey = await generate();
  const newKey = await generate();
  const encrypt = async (key, text) => {
    const params = { name: "AES-GCM", iv: crypto.getRandomValues(new Uint8Array(12)) };
    const bytes = new TextEncoder().encode(text);
    const ciphertext = await crypto.subtle.encrypt(params, key, bytes);
    return { params, ciphertext };
  };
  const decrypt = async (key, record) => new TextDecoder().decode(
    await crypto.subtle.decrypt(record.params, key, record.ciphertext)
  );
  const original = await encrypt(oldKey, "Synthetic record");
  const migrated = await encrypt(newKey, await decrypt(oldKey, original));
  const fresh = await encrypt(newKey, "New sample");
  if (await decrypt(newKey, migrated) !== "Synthetic record" ||
      await decrypt(newKey, fresh) !== "New sample") {
    throw new Error("Sample verification failed");
  }
}
