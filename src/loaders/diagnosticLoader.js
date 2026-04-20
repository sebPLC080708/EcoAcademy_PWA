import { getDiagnosticQuestions } from "../api/diagnostic";
import { redirect } from "react-router";
import { randomArray } from "../utils/randomArray.js";
import { getTokenPayload } from "../utils/getTokenPayload.js";
import { checkUserDiagnostic } from "../api/user.js";

export async function diagnosticLoader() {
  try {
    const payload = getTokenPayload();
    if (!payload) return;

    const result = await checkUserDiagnostic();

    if (result.has_taken_diagnostic) return redirect("/dashboard");

    const unshuffledQuestions = await getDiagnosticQuestions();
    if (unshuffledQuestions.length === 0) return redirect("/catalog");
    return randomArray(unshuffledQuestions, 15);
  } catch (err) {
    return redirect("/catalog");
  }
}
