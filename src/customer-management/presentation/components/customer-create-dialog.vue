<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { DOCUMENT_LENGTH, DocumentType } from "../../domain/model/document-type.js";

const props = defineProps({
  visible: { type: Boolean, default: false },
  saving: { type: Boolean, default: false },
  errorMessage: { type: String, default: "" }
});

const emit = defineEmits(["update:visible", "save"]);

const { t } = useI18n({
  useScope: "local",
  messages: {
    es: {
      customerFields: {
        firstName: "Nombres",
        lastName: "Apellidos",
        street: "Calle o avenida",
        number: "Número de dirección",
        city: "Ciudad",
        postalCode: "Código postal",
        country: "País",
        required: "Este campo es obligatorio."
      }
    },
    en: {
      customerFields: {
        firstName: "First name",
        lastName: "Last name",
        street: "Street",
        number: "Street number",
        city: "City",
        postalCode: "Postal code",
        country: "Country",
        required: "This field is required."
      }
    }
  }
});

const nameFields = ["firstName", "lastName"];
const addressFields = ["street", "number", "city", "postalCode", "country"];
const requiredTextFields = [...nameFields, ...addressFields];

const documentTypeOptions = Object.values(DocumentType).map((value) => ({
  label: value,
  value
}));

function emptyForm() {
  return {
    firstName: "",
    lastName: "",
    documentType: DocumentType.DNI,
    documentNumber: "",
    phoneNumber: "",
    street: "",
    number: "",
    city: "",
    postalCode: "",
    country: ""
  };
}

const form = reactive(emptyForm());
const submitted = ref(false);

const documentLength = computed(() => DOCUMENT_LENGTH[form.documentType]);
const normalizedPhone = computed(() => form.phoneNumber.replace(/\s/g, ""));

const phoneInvalid = computed(() => !/^\d{9}$/.test(normalizedPhone.value));

const documentInvalid = computed(() => {
  const value = form.documentNumber.trim();
  return !/^\d+$/.test(value) || value.length !== documentLength.value;
});

watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        Object.assign(form, emptyForm());
        submitted.value = false;
      }
    }
);

function isBlank(field) {
  return form[field].trim() === "";
}

function close() {
  emit("update:visible", false);
}

function save() {
  if (props.saving) return;

  submitted.value = true;

  if (
      requiredTextFields.some(isBlank) ||
      phoneInvalid.value ||
      documentInvalid.value
  ) {
    return;
  }

  emit("save", {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    phoneNumber: normalizedPhone.value,
    documentType: form.documentType,
    documentNumber: form.documentNumber.trim(),
    street: form.street.trim(),
    number: form.number.trim(),
    city: form.city.trim(),
    postalCode: form.postalCode.trim(),
    country: form.country.trim()
  });
}
</script>

<template>
  <pv-dialog
      :visible="visible"
      modal
      :closable="false"
      :draggable="false"
      class="customer-dialog wt-dialog"
      :style="{ width: '40rem' }"
      :breakpoints="{ '960px': '90vw' }"
      @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div class="dialog-header">
        <h2>{{ t("customers.form.title") }}</h2>

        <button
            type="button"
            class="close-button"
            :aria-label="t('customers.form.cancel')"
            @click="close"
        >
          <i class="pi pi-times" aria-hidden="true"></i>
        </button>
      </div>
    </template>

    <form id="customer-create-form" class="customer-form" @submit.prevent="save">
      <div v-for="field in nameFields" :key="field" class="field">
        <label :for="`customer-${field}`">
          {{ t(`customerFields.${field}`) }}
        </label>

        <pv-input-text
            :id="`customer-${field}`"
            v-model="form[field]"
            :invalid="submitted && isBlank(field)"
            fluid
        />

        <small v-if="submitted && isBlank(field)" class="field-error">
          {{ t("customerFields.required") }}
        </small>
      </div>

      <div class="field">
        <label for="customer-document-type">
          {{ t("customers.form.document-type") }}
        </label>

        <pv-select
            v-model="form.documentType"
            input-id="customer-document-type"
            :options="documentTypeOptions"
            option-label="label"
            option-value="value"
            fluid
        />
      </div>

      <div class="field">
        <label for="customer-document">
          {{ t("customers.form.document") }}
        </label>

        <pv-input-text
            id="customer-document"
            v-model="form.documentNumber"
            inputmode="numeric"
            :maxlength="documentLength"
            :invalid="submitted && documentInvalid"
            fluid
        />

        <small v-if="submitted && documentInvalid" class="field-error">
          {{
            t("customers.form.document-invalid", {
              type: form.documentType,
              length: documentLength
            })
          }}
        </small>
      </div>

      <div class="field full">
        <label for="customer-phone">{{ t("customers.form.phone") }}</label>

        <pv-input-text
            id="customer-phone"
            v-model="form.phoneNumber"
            inputmode="tel"
            placeholder="987 654 321"
            :invalid="submitted && phoneInvalid"
            fluid
        />

        <small v-if="submitted && phoneInvalid" class="field-error">
          {{ t("customers.form.phone-invalid") }}
        </small>
      </div>

      <div v-for="field in addressFields" :key="field" class="field">
        <label :for="`customer-${field}`">
          {{ t(`customerFields.${field}`) }}
        </label>

        <pv-input-text
            :id="`customer-${field}`"
            v-model="form[field]"
            :invalid="submitted && isBlank(field)"
            fluid
        />

        <small v-if="submitted && isBlank(field)" class="field-error">
          {{ t("customerFields.required") }}
        </small>
      </div>

      <p v-if="errorMessage" class="form-error full" role="alert">
        {{ errorMessage }}
      </p>
    </form>

    <template #footer>
      <div class="wt-dialog-actions">
        <pv-button
            type="button"
            :label="t('customers.form.cancel')"
            class="wt-cancel"
            @click="close"
        />

        <pv-button
            type="submit"
            form="customer-create-form"
            :label="t('customers.form.save')"
            class="wt-save"
            :loading="saving"
            :disabled="saving"
        />
      </div>
    </template>
  </pv-dialog>
</template>

<style scoped>
.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.dialog-header h2 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 700;
  color: #123b7a;
}

.close-button {
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  border: 0;
  border-radius: 50%;
  background: #e8edf3;
  color: #123b7a;
  cursor: pointer;
}

.close-button .pi {
  font-size: 1rem;
  font-weight: 700;
}

.customer-form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem 2rem;
  padding-top: 0.25rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}

.field.full,
.form-error.full {
  grid-column: 1 / -1;
}

.field label {
  font-weight: 600;
  color: #123b7a;
}

.field :deep(.p-inputtext),
.field :deep(.p-select) {
  border-radius: 0.75rem;
  border-color: #1f2937;
  color: #123b7a;
  font-weight: 600;
}

.field-error {
  font-size: 0.75rem;
  color: #b42318;
}

.form-error {
  margin: 0;
  padding: 0.6rem 0.8rem;
  border-radius: 0.5rem;
  background: #fdecec;
  color: #b42318;
  font-size: 0.8rem;
}

@media (max-width: 640px) {
  .customer-form {
    grid-template-columns: 1fr;
  }
}
</style>