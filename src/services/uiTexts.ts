// Texts of the UI that a deployment can rename (frontend variables, ops plan P69). Each text has today's wording as
// default, so a deployment without the variable looks as before. Set once at start-up (main.ts, before the app is
// mounted), so the getters below are synchronous.
import type {FrontendConfig} from "@/services/configLoader";
import {LocalApprovalState, ProjectState} from "@/services/projectManagerBackendService";

/** The frontend variables of the renamable texts (without the prefix FRONTEND_VARIABLES_). */
export enum UiText {
    /** Title of the request's summary card in the Status tab */
    GLANCE_PANEL_TITLE = "GLANCE_PANEL_TITLE",
    /** Title of the card with the progress of the sites in the Status tab (the tab itself stays "Status") */
    SITES_PANEL_TITLE = "SITES_PANEL_TITLE",
    /** Label of the request's phase in the summary card */
    PHASE_LABEL = "PHASE_LABEL",
    /** Button that ends the central approval and starts the local (site) approval */
    START_LOCAL_APPROVAL_BUTTON_TEXT = "START_LOCAL_APPROVAL_BUTTON_TEXT",
    /** Title of the card with the generated PDF of the request (Documents tab) */
    REQUEST_PDF_PANEL_TITLE = "REQUEST_PDF_PANEL_TITLE",
    /** Title of the card for further documents of any kind (Documents tab); also the label of its list */
    OTHER_DOCUMENTS_PANEL_TITLE = "OTHER_DOCUMENTS_PANEL_TITLE",
    /** Prefix of the name of a phase: PROJECT_STATE_LABEL_<STATE>, e.g. PROJECT_STATE_LABEL_LOCAL_APPROVAL */
    PROJECT_STATE_LABEL_PREFIX = "PROJECT_STATE_LABEL_",
}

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
export const projectStateLabel = (state: ProjectState): string =>
    text(UiText.PROJECT_STATE_LABEL_PREFIX + state,
        state.charAt(0) + state.slice(1).toLowerCase().replaceAll("_", " "));

// The phase name inside a sentence: "the request moves to the site approval". Only the first letter is lowered, so
// a name with an acronym keeps it.
export const projectStateInSentence = (state: ProjectState): string => {
    const label = projectStateLabel(state);
    return label.charAt(0).toLowerCase() + label.slice(1);
};

const LOCAL_APPROVAL_STATE_LABELS: Record<LocalApprovalState, string> = {
    [LocalApprovalState.CREATED]: 'Pending',
    [LocalApprovalState.ACCEPTED]: 'Accepted',
    [LocalApprovalState.REJECTED]: 'Rejected'
};

export const localApprovalStateLabel = (state: LocalApprovalState): string => LOCAL_APPROVAL_STATE_LABELS[state];

export const glancePanelTitle = (): string => text(UiText.GLANCE_PANEL_TITLE, 'At a Glance');

export const sitesPanelTitle = (): string => text(UiText.SITES_PANEL_TITLE, 'Status');

export const phaseLabel = (): string => text(UiText.PHASE_LABEL, 'Phase');

export const requestPdfPanelTitle = (): string => text(UiText.REQUEST_PDF_PANEL_TITLE, 'Request PDF');

export const otherDocumentsPanelTitle = (): string => text(UiText.OTHER_DOCUMENTS_PANEL_TITLE, 'Documents');

export const startLocalApprovalButtonText = (): string =>
    text(UiText.START_LOCAL_APPROVAL_BUTTON_TEXT, `Start ${projectStateInSentence(ProjectState.LOCAL_APPROVAL)}`);
