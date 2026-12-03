import {EmailRecipientType, ProjectState} from "@/services/projectManagerBackendService";
import {DEFAULT_CENTRAL_APPROVAL_COMMITTEE_NAME} from "@/services/configLoader";
import {projectStateInSentence} from "@/services/uiTexts";

// How each backend recipient type is named in "An email is sent to …"; the committee by its configured name and the
// approval contacts by the deployment's name of the phase (both only known after start-up, see recipientText).
const RECIPIENT_TEXTS: Record<Exclude<EmailRecipientType,
    EmailRecipientType.CENTRAL_APPROVAL_COMMITTEE | EmailRecipientType.BRIDGEHEAD_APPROVAL_CONTACTS>, string> = {
    [EmailRecipientType.EMAIL_ANNOTATION]: "the invited user",
    [EmailRecipientType.CREATOR]: "the applicant",
    [EmailRecipientType.PROJECT_MANAGER_ADMIN]: "the project managers",
    [EmailRecipientType.ALL_DEVELOPERS]: "the developers of this request",
    [EmailRecipientType.ALL_PILOTS]: "the pilot users of this request",
    [EmailRecipientType.ALL_FINALS]: "the final users of this request",
    [EmailRecipientType.ALL_BRIDGEHEAD_ADMINS]: "the admins of all sites",
    [EmailRecipientType.BRIDGEHEAD_ADMIN]: "the admin of this site",
    [EmailRecipientType.BRIDGEHEAD_ADMINS_WHO_HAVE_NOT_ACCEPTED_NOR_REJECTED_THE_PROJECT]:
        "the site admins who have not decided yet",
    [EmailRecipientType.PROJECT_ALL]: "everyone involved in this request",
};

/** "the applicant and the admins of all sites"; empty when nobody gets an email. */
export function describeEmailRecipients(recipients: EmailRecipientType[],
                                        committeeName = DEFAULT_CENTRAL_APPROVAL_COMMITTEE_NAME): string {
    // PROJECT_ALL already covers everyone else.
    const types = recipients.includes(EmailRecipientType.PROJECT_ALL) ? [EmailRecipientType.PROJECT_ALL] : recipients;
    const texts = [...new Set(types.map(type => recipientText(type, committeeName)).filter(Boolean))];
    if (texts.length <= 1) return texts[0] ?? '';
    return `${texts.slice(0, -1).join(', ')} and ${texts[texts.length - 1]}`;
}

function recipientText(type: EmailRecipientType, committeeName: string): string {
    switch (type) {
        case EmailRecipientType.CENTRAL_APPROVAL_COMMITTEE:
            return `the ${committeeName}`;
        case EmailRecipientType.BRIDGEHEAD_APPROVAL_CONTACTS:
            return `the ${projectStateInSentence(ProjectState.LOCAL_APPROVAL)} contacts of the sites`;
        default:
            return RECIPIENT_TEXTS[type];
    }
}
