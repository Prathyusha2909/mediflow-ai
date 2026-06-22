const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const {
  clinicalNotePrompt,
  prescriptionPrompt,
  DOCUMENTATION_DISCLAIMER,
  PRESCRIPTION_DISCLAIMER
} = require('./ai.prompts');

function extractJson(content) {
  const cleaned = content.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) throw new ApiError(502, 'AI provider returned an invalid response.');
    return JSON.parse(match[0]);
  }
}

async function callGemini(prompt) {
  if (!env.geminiApiKey) throw new ApiError(503, 'Gemini API key is not configured.');
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
      })
    }
  );
  if (!response.ok) throw new ApiError(502, 'Gemini request failed.');
  const body = await response.json();
  return extractJson(body.candidates?.[0]?.content?.parts?.[0]?.text || '');
}

async function callOpenAI(prompt) {
  if (!env.openaiApiKey) throw new ApiError(503, 'OpenAI API key is not configured.');
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.openaiApiKey}`
    },
    body: JSON.stringify({
      model: env.openaiModel,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [{ role: 'user', content: prompt }]
    })
  });
  if (!response.ok) throw new ApiError(502, 'OpenAI request failed.');
  const body = await response.json();
  return extractJson(body.choices?.[0]?.message?.content || '');
}

async function callProvider(prompt) {
  return env.aiProvider === 'openai' ? callOpenAI(prompt) : callGemini(prompt);
}

function mockClinicalSummary(rawNote) {
  const phrases = rawNote.split(/[,.]/).map((item) => item.trim()).filter(Boolean);
  return {
    summary: rawNote.trim(),
    symptoms: phrases.slice(0, 4),
    doctor_observations: ['No additional observations were inferred beyond the doctor-entered note.'],
    follow_up_questions: [
      'Have the symptoms changed since they began?',
      'Are there any new or worsening symptoms?'
    ],
    patient_friendly_explanation: `Your clinician documented: ${rawNote.trim()}`,
    disclaimer: DOCUMENTATION_DISCLAIMER
  };
}

function mockPrescriptionExplanation(prescription) {
  return {
    simple_explanation: `This prescription is for ${prescription.medicine} at ${prescription.dosage}.`,
    how_to_take: [prescription.instructions],
    precautions: ['Follow the prescribed dose exactly.', 'Do not share prescription medicines.'],
    when_to_contact_doctor: ['Contact your doctor if symptoms worsen or you have concerns about the prescription.'],
    disclaimer: PRESCRIPTION_DISCLAIMER
  };
}

async function summarizeClinicalNote(rawNote) {
  const output = env.aiMockMode ? mockClinicalSummary(rawNote) : await callProvider(clinicalNotePrompt(rawNote));
  return { ...output, disclaimer: DOCUMENTATION_DISCLAIMER };
}

async function explainPrescription(prescription) {
  const output = env.aiMockMode
    ? mockPrescriptionExplanation(prescription)
    : await callProvider(prescriptionPrompt(prescription));
  return { ...output, disclaimer: PRESCRIPTION_DISCLAIMER };
}

function providerMetadata() {
  return env.aiMockMode
    ? { provider: 'mock', model: 'deterministic-demo' }
    : env.aiProvider === 'openai'
      ? { provider: 'openai', model: env.openaiModel }
      : { provider: 'gemini', model: env.geminiModel };
}

module.exports = { summarizeClinicalNote, explainPrescription, providerMetadata };

