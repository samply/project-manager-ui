// Texts of the UI that a deployment can rename (frontend variables, ops plan P69). Each text has today's wording as
// default, so a deployment without the variable looks as before. Set once at start-up (main.ts, before the app is
// mounted), so the getters below are synchronous.
// No runtime imports: the node tests load this module on its own.
import type {FrontendConfig} from "@/services/configLoader";

let texts: Record<string, string> = {};

export const configureUiTexts = (config: FrontendConfig): void => {
    texts = Object.fromEntries(Object.entries(config)
        .filter(([, value]) => typeof value === 'string' && value.trim() !== '')
        .map(([key, value]) => [key, (value as string).trim()]));
};

const text = (key: string, defaultText: string): string => texts[key] ?? defaultText;

// "DRAFT" -> "Draft", "CENTRAL_APPROVAL" -> "Central approval"; a deployment renames a phase with the frontend
// variable PROJECT_STATE_LABEL_<STATE> (e.g. PROJECT_STATE_LABEL_LOCAL_APPROVAL="Site approval"). Shared by the
// stepper, the phase pill, the dashboard and the notifications, so they cannot drift apart on the wording.
export const projectStateLabel = (state: string): string =>
    text(`PROJECT_STATE_LABEL_${state}`, state.charAt(0) + state.slice(1).toLowerCase().replaceAll("_", " "));

// The phase name inside a sentence: "the request moves to the site approval". Only the first letter is lowered, so
// a name with an acronym keeps it.
export const projectStateInSentence = (state: string): string => {
    const label = projectStateLabel(state);
    return label.charAt(0).toLowerCase() + label.slice(1);
};

/** Title of the request's summary card in the Status tab. */
export const glancePanelTitle = (): string => text('GLANCE_PANEL_TITLE', 'At a Glance');

/** Title of the card with the progress of the sites in the Status tab (the tab itself stays "Status"). */
export const sitesPanelTitle = (): string => text('SITES_PANEL_TITLE', 'Status');

/** Label of the request's phase in the summary card. */
export const phaseLabel = (): string => text('PHASE_LABEL', 'Phase');

/** Button that ends the central approval and starts the local (site) approval. */
export const startLocalApprovalButtonText = (): string =>
    text('START_LOCAL_APPROVAL_BUTTON_TEXT', `Start ${projectStateInSentence('LOCAL_APPROVAL')}`);
