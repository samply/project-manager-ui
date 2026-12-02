import {ProjectType} from "@/services/projectManagerBackendService";

export const FRONTEND_VARIABLES_PATH = "/frontend/variables";

export enum BridgeheadOverviewHeader {
  SITES = 'Sites',
  VOTUM = 'Ethic vote',
  // Shown under the deployment's name of the phase (projectStateLabel(ProjectState.LOCAL_APPROVAL), uiTexts.ts)
  LOCAL_APPROVAL = 'Local approval',
  TEILER = 'Data export authorised',
  DATASHIELD_STATUS = 'DataSHIELD Status',
  RESEARCH_ENVIRONMENT_FILES = 'Files in Research Environment',
  USER_ACCESS = 'Data accessible',
  // The invited user's own step (single-site status): the script while a DataSHIELD request is not final, else the results
  SCRIPT_ACCEPTANCE = 'Script Acceptance',
  RESULTS_ACCEPTANCE = 'Results Acceptance',
  APPLICANT_RESULTS_ACCEPTANCE = 'Data received and accepted',
  REPORT_OR_PUBLICATION = 'Report or publication',
}

// The steps of a site's progress (BridgeheadOverview.vue for several sites, the single-site status in
// ProjectView.vue): a header and the step of each site's row belong together by this key.
export enum StatusStepKey {
  VOTUM = 'votum',
  LOCAL_APPROVAL = 'local_approval',
  TEILER = 'teiler',
  DATASHIELD = 'datashield',
  RESEARCH_ENVIRONMENT_FILES = 'research_environment_files',
  USER_ACCESS = 'user_access',
  USER_ACCEPTANCE = 'user_acceptance',
  CREATOR_ACCEPTANCE = 'creator_acceptance',
  REPORT = 'report',
}

export class MultiHeader {

  // Build Teiler header for a given projectType
  static build(projectType: ProjectType, headerType: BridgeheadOverviewHeader): string {
    return `${headerType} (${projectType})`;
  }

  // Check if a header string is a Teiler header
  static isHeaderOfHeaderType(header: string, headerType: BridgeheadOverviewHeader): boolean {
    return header.includes(headerType);
  }

  // Extract projectType from a Teiler header string
  static extractProjectType(header: string): ProjectType | undefined {
    const match = header.match(/\((.*?)\)/);
    return match ? (match[1] as ProjectType) : undefined;
  }

}
