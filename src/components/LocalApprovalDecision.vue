<script lang="ts">
import {Options, Vue} from "vue-class-component";
import {PropType, watch} from "vue";
import {
  Action,
  Bridgehead,
  LocalApprovalState,
  Module,
  PmRequestParameter,
  ProjectManagerBackendService,
  ProjectManagerContext
} from "@/services/projectManagerBackendService";
import {localApprovalStateLabel} from "@/services/uiTexts";

/** The decision of a site in its local approval, with its document (approval or rejection letter). */
@Options({
  name: "LocalApprovalDecision",
  props: {
    callRefreshContext: {type: Function as unknown as () => () => void, required: true},
    context: {type: Object as PropType<ProjectManagerContext>, required: true},
    projectManagerBackendService: {type: Object as PropType<ProjectManagerBackendService>, required: true},
    // The sites the user may decide for
    bridgeheads: {type: Array as PropType<Bridgehead[]>, required: true},
    // The sites where the user needs no document (site admin, project manager admin); the backend checks it too
    bridgeheadsWithOptionalDocument: {type: Array as PropType<Bridgehead[]>, required: true}
  }
})
export default class LocalApprovalDecision extends Vue {

  readonly callRefreshContext!: () => void;
  readonly context!: ProjectManagerContext;
  readonly projectManagerBackendService!: ProjectManagerBackendService;
  readonly bridgeheads!: Bridgehead[];
  readonly bridgeheadsWithOptionalDocument!: Bridgehead[];

  readonly decisions = [LocalApprovalState.ACCEPTED, LocalApprovalState.REJECTED];
  readonly localApprovalStateLabel = localApprovalStateLabel;
  readonly uniqueId = Math.random().toString(36).slice(2);

  selectedBridgehead = '';
  decision: LocalApprovalState | null = null;
  file: File | null = null;
  label = '';
  isActive = false;
  isSaving = false;
  errorMessage = '';

  mounted() {
    // The first site, unless the current one is still offered
    watch(() => this.bridgeheads.map(bridgehead => bridgehead.bridgehead), ids => {
      if (!ids.includes(this.selectedBridgehead)) this.selectedBridgehead = ids[0] ?? '';
    }, {immediate: true});
    // A decision and its document belong to one site
    watch(() => this.selectedBridgehead, () => this.reset());
    watch([() => this.selectedBridgehead, () => this.projectManagerBackendService], () => this.updateIsActive(),
        {immediate: true});
  }

  get bridgehead(): Bridgehead | undefined {
    return this.bridgeheads.find(bridgehead => bridgehead.bridgehead === this.selectedBridgehead);
  }

  get isDocumentRequired(): boolean {
    return !this.bridgeheadsWithOptionalDocument.some(bridgehead => bridgehead.bridgehead === this.selectedBridgehead);
  }

  // The site already has this decision: only a document can be added
  get isSameDecision(): boolean {
    return this.decision === this.bridgehead?.localApprovalState;
  }

  get canSave(): boolean {
    return !this.isSaving && !!this.decision && (!!this.file || (!this.isDocumentRequired && !this.isSameDecision));
  }

  updateIsActive() {
    const bridgehead = this.bridgehead;
    if (!bridgehead) {
      this.isActive = false;
      return;
    }
    this.projectManagerBackendService.isModuleActionActive(Module.PROJECT_DOCUMENTS_MODULE,
        Action.ACCEPT_LOCAL_APPROVAL_ACTION, this.bridgeheadContext(bridgehead)).then(result => {
      if (bridgehead === this.bridgehead) this.isActive = result;
    });
  }

  bridgeheadContext(bridgehead: Bridgehead): ProjectManagerContext {
    return new ProjectManagerContext(this.context.projectCode, bridgehead);
  }

  bridgeheadLabel(bridgehead: Bridgehead): string {
    return bridgehead.humanReadable ?? bridgehead.bridgehead;
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.file = input.files?.[0] ?? null;
    input.value = ''; // the same file can be chosen again after a reset
  }

  reset() {
    this.decision = null;
    this.file = null;
    this.label = '';
    this.errorMessage = '';
  }

  fetchAction(): Action {
    if (this.isSameDecision) return Action.UPLOAD_LOCAL_APPROVAL_ACTION;
    return this.decision === LocalApprovalState.ACCEPTED
        ? Action.ACCEPT_LOCAL_APPROVAL_ACTION : Action.REJECT_LOCAL_APPROVAL_ACTION;
  }

  async save() {
    if (!this.canSave || !this.bridgehead) return;
    const params = new Map<string, unknown>();
    if (this.file) {
      params.set(PmRequestParameter.DOCUMENT, this.file);
      params.set(PmRequestParameter.LABEL, this.label);
    }
    this.isSaving = true;
    this.errorMessage = '';
    try {
      await this.projectManagerBackendService.fetchHttpResponse(Module.PROJECT_DOCUMENTS_MODULE, this.fetchAction(),
          this.bridgeheadContext(this.bridgehead), params);
      this.reset();
      this.callRefreshContext();
    } catch (error) {
      console.error('The decision could not be saved', error);
      this.errorMessage = 'The decision could not be saved. Please try again.';
    } finally {
      this.isSaving = false;
    }
  }

}
</script>

<template>
  <div v-if="isActive && bridgehead" class="local-approval-decision">
    <div class="decision-row">
      <label :for="'site-' + uniqueId">For:</label>
      <select v-if="bridgeheads.length > 1" :id="'site-' + uniqueId" v-model="selectedBridgehead" :disabled="isSaving"
              class="form-select form-select-sm site-select">
        <option v-for="site in bridgeheads" :key="site.bridgehead" :value="site.bridgehead">{{ bridgeheadLabel(site) }}</option>
      </select>
      <span v-else>{{ bridgeheadLabel(bridgehead) }}</span>
      <span v-if="bridgehead.localApprovalState">Current decision: <b>{{ localApprovalStateLabel(bridgehead.localApprovalState) }}</b></span>
    </div>
    <div class="decision-row" role="radiogroup" aria-label="Decision">
      <div v-for="option in decisions" :key="option" class="form-check decision-option">
        <input :id="`${option}-${uniqueId}`" v-model="decision" class="form-check-input" type="radio" :value="option"
               :name="'decision-' + uniqueId" :disabled="isSaving">
        <label class="form-check-label" :for="`${option}-${uniqueId}`">{{ localApprovalStateLabel(option) }}</label>
      </div>
    </div>
    <div class="decision-row">
      <label :for="'file-' + uniqueId" class="btn btn-outline-primary btn-sm file-chooser">Choose file</label>
      <input :id="'file-' + uniqueId" type="file" class="visually-hidden" :disabled="isSaving" @change="onFileSelected">
      <span class="file-name" :title="file?.name">{{ file?.name ?? (isDocumentRequired ? 'Document required' : 'Document (optional)') }}</span>
      <input v-if="file" v-model="label" type="text" class="form-control form-control-sm label-input"
             placeholder="Enter label (optional)" aria-label="Label of the document" :disabled="isSaving">
    </div>
    <div class="decision-row">
      <button type="button" class="btn btn-primary btn-sm" :disabled="!canSave" @click="save">
        {{ decision && isSameDecision ? 'Add document' : 'Save decision' }}
      </button>
      <span v-if="errorMessage" class="text-danger" role="alert">{{ errorMessage }}</span>
    </div>
  </div>
</template>

<style scoped>
.local-approval-decision {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  font-size: small;
}

.decision-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.decision-option {
  margin: 0;
}

.site-select {
  width: fit-content;
}

.file-chooser {
  margin: 0;
}

.file-name {
  max-width: 30ch;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.label-input {
  flex: 1;
  min-width: 12rem;
}
</style>
