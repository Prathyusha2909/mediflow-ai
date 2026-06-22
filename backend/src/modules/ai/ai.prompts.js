const DOCUMENTATION_DISCLAIMER =
  'AI output is for documentation support only and does not replace doctor judgment.';
const PRESCRIPTION_DISCLAIMER =
  'This explanation supports understanding of the doctor-entered prescription and is not independent medical advice.';

const clinicalNotePrompt = (rawNote) => `You are a medical documentation assistant.
Convert the doctor's rough note into a structured clinical documentation format.

Do not diagnose.
Do not recommend medication.
Do not replace doctor judgment.
Do not invent facts not present in the note.

Return valid JSON only with:
{
  "summary": "string",
  "symptoms": ["string"],
  "doctor_observations": ["string"],
  "follow_up_questions": ["string"],
  "patient_friendly_explanation": "string",
  "disclaimer": "${DOCUMENTATION_DISCLAIMER}"
}

Doctor's rough note:
${rawNote}`;

const prescriptionPrompt = ({ medicine, dosage, instructions }) => `You are a patient communication assistant.
Explain the doctor-entered prescription in simple language.

Do not change the dosage.
Do not add new medicines.
Do not give independent medical advice.
Do not invent precautions specific to a medicine.

Return valid JSON only with:
{
  "simple_explanation": "string",
  "how_to_take": ["string"],
  "precautions": ["string"],
  "when_to_contact_doctor": ["string"],
  "disclaimer": "${PRESCRIPTION_DISCLAIMER}"
}

Medicine: ${medicine}
Dosage: ${dosage}
Doctor instructions: ${instructions}`;

module.exports = {
  clinicalNotePrompt,
  prescriptionPrompt,
  DOCUMENTATION_DISCLAIMER,
  PRESCRIPTION_DISCLAIMER
};

