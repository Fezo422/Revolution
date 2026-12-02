export async function generateStudyMaterial(payload, { signal } = {}) {
  let response;
  try {
    response = await fetch("/api/study", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    throw new Error(`Couldn't reach the local study backend: ${error.message}`);
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error("The study backend returned an unreadable response.");
  }
  if (!response.ok) throw new Error(body.error || "Study generation failed.");
  return body;
}

export async function getStudyBackendStatus() {
  const response = await fetch("/api/study");
  if (!response.ok) throw new Error("Couldn't check the study backend.");
  return response.json();
}
